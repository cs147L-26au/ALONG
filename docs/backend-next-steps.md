# ALONG backend

Updated 2026-11-29. The app uses persistent anonymous Supabase Auth and one private `along_documents` row per user/scope (`profile`, `settings`, `journal`), with local caches and a durable retry queue. See [the current setup plan](supabase-setup-plan.md) for exact fields and migration guarantees. The previous table-by-table proposal is superseded; current code schemas and current 5/8/10 reward behavior are preserved.

The team project is [along](https://supabase.com/dashboard/project/ihktebzdidjjywpvsxzd), in the [ALONG Free organization](https://supabase.com/dashboard/org/munsuloycxwxsnzzxhsk), region us-west-1. App users do not need email, a login page, or a profile page. The project URL and publishable key are intentionally public client configuration; RLS isolates each authenticated anonymous owner. Secret/service_role credentials never enter the app.

## Existing reading API

Change 001 (2026-11-30) replaces the fixed request with optional random English poetry from PoetryDB. Setup’s **Find something to read** and the session’s **Open the reading** share one in-memory poem and the same reading modal. **Refresh · Another poem** explicitly requests a different poem; reopening does not fetch. Starting, pausing and resuming retain the poem; opening the modal does not pause the timer. Users can start with their own reading without calling the API.

The service prefers `/linecount,random/-20;1` (up to 20 nonempty lines), falls back to `/random/1` if that query fails, shares an eight-second timeout, validates response size/shape, and bounds repeat avoidance to three selections. Failed refreshes retain the last poem; closing cancels in-flight requests and ignores stale results. PoetryDB has no separate language/style parameter. Browser live retrieval and Refresh passed; iPhone verification remains pending. No poetry history or cloud reading table was added. [PoetryDB API](https://github.com/thundercomb/poetrydb#readme)

## Runtime and verification

`src/services/supabase.ts` configures credential persistence, token refresh and network timeouts. `src/storage/CloudStorage.ts` keeps original local keys, backups, pending/in-flight operations and revision checks. Normal screens retain the same layout; cloud failure adds a small local-save/retry notice. P0 currently implements whole-journal Clear within its own scope. The approved 035 follow-up will clear only the selected day, retaining other dates in the same journal document; that behavior is not implemented by this documentation update.

115 tests and type checking pass. Real cloud verification used two synthetic anonymous accounts: session restoration, 5+8+10=23 points with no duplicate completion, journal Clear without touching the profile, cross-owner read/write denial, and unauthenticated access denial all passed. These synthetic QA accounts are separate from any real app user; their cleanup was not executed because the tool’s deletion confirmation expired.

Supabase’s security advisor reports the expected anonymous-access warning because anonymous users intentionally use authenticated owner policies. Two-user isolation was verified. [Advisor explanation](https://supabase.com/docs/guides/database/database-advisors?queryGroups=lint&lint=0012_auth_allow_anonymous_sign_ins)

## Deliberately deferred

029 partial rewards remain paused; current completed activities award 5/8/10 and early exits award zero. New companion unlocks, custom editing/deletion, past-date browsing, individual journal management, onboarding and AR scene persistence are not added to the database. LLM replies are cancelled; My Day keeps the existing prewritten text.
