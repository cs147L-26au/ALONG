-- Current app data only: profile, session settings, and the independent journal.
create table public.along_documents (
  user_id uuid not null references auth.users(id) on delete cascade,
  scope text not null check (scope in ('profile', 'settings', 'journal')),
  value jsonb not null check (jsonb_typeof(value) = 'object'),
  revision bigint not null check (revision > 0),
  last_operation_id text not null check (length(last_operation_id) between 1 and 128),
  updated_at timestamptz not null default now(),
  primary key (user_id, scope)
);

alter table public.along_documents enable row level security;
revoke all on public.along_documents from public, anon, authenticated;
grant select, insert, update on public.along_documents to authenticated;

create policy "Owners read their documents" on public.along_documents
for select to authenticated using ((select auth.uid()) = user_id);
create policy "Owners insert their documents" on public.along_documents
for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Owners update their documents" on public.along_documents
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- SECURITY INVOKER retains the caller's RLS protections. No privileged owner input.
create function public.along_put_document(
  p_scope text, p_value jsonb, p_expected_revision bigint, p_operation_id text
) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare
  owner_id uuid := auth.uid();
  saved public.along_documents;
begin
  if owner_id is null then raise insufficient_privilege using message = 'Authentication required'; end if;
  if p_scope is null or p_scope not in ('profile','settings','journal')
     or p_value is null or jsonb_typeof(p_value) <> 'object'
     or p_expected_revision is null or p_expected_revision < 0
     or p_operation_id is null or length(p_operation_id) not between 1 and 128 then
    raise invalid_parameter_value using message = 'Invalid document operation';
  end if;
  if p_scope in ('profile','journal') and (p_value->'version') is distinct from '1'::jsonb then
    raise invalid_parameter_value using message = 'Unsupported document version';
  end if;
  if p_scope = 'profile' and (
    coalesce(p_value->>'companion','') not in ('sleepy','rabbit','tabby')
    or jsonb_typeof(p_value->'savedIds') is distinct from 'array'
    or jsonb_typeof(p_value->'completed') is distinct from 'array'
    or jsonb_typeof(p_value->'familiarity') is distinct from 'number'
  ) then raise invalid_parameter_value using message = 'Invalid profile document'; end if;
  if p_scope = 'journal' and jsonb_typeof(p_value->'entries') is distinct from 'array' then
    raise invalid_parameter_value using message = 'Invalid journal document';
  end if;
  if p_scope = 'settings' and (
    coalesce(p_value->>'timerDisplay','') not in ('remaining','elapsed','hidden')
    or coalesce(p_value->>'promptFrequency','') not in ('occasional','request')
    or jsonb_typeof(p_value->'muted') is distinct from 'boolean'
    or jsonb_typeof(p_value->'showCaptions') is distinct from 'boolean'
  ) then raise invalid_parameter_value using message = 'Invalid settings document'; end if;

  -- A concurrent first insert is resolved under the same primary key before locking.
  if p_expected_revision = 0 then
    insert into public.along_documents(user_id,scope,value,revision,last_operation_id)
    values (owner_id,p_scope,p_value,1,p_operation_id)
    on conflict (user_id,scope) do nothing;
  end if;
  select * into saved from public.along_documents
    where user_id = owner_id and scope = p_scope for update;
  if not found then raise serialization_failure using message = 'Document revision conflict'; end if;
  if saved.last_operation_id = p_operation_id then
    if saved.value <> p_value then
      raise invalid_parameter_value using message = 'Operation ID reused for different content';
    end if;
  else
    if saved.revision <> p_expected_revision then
      raise serialization_failure using message = 'Document revision conflict';
    end if;
    update public.along_documents set value = p_value, revision = revision + 1,
      last_operation_id = p_operation_id, updated_at = now()
      where user_id = owner_id and scope = p_scope returning * into saved;
  end if;
  return jsonb_build_object('scope',saved.scope,'value',saved.value,
    'revision',saved.revision,'last_operation_id',saved.last_operation_id);
end;
$$;
revoke all on function public.along_put_document(text,jsonb,bigint,text) from public, anon;
grant execute on function public.along_put_document(text,jsonb,bigint,text) to authenticated;
