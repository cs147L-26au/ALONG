# ALONG backend

The Simple task keeps the activity catalog in the app and stores saved activities, the companion choice, and completion history on the device using AsyncStorage. The Supabase portion of the final project is still pending and requires an ALONG Supabase project and team access.

## Reading API

In the setup for **Read a little page**, **Find something to read** requests a fixed public-domain poem, *I Wandered Lonely As a Cloud* by William Wordsworth. The request carries the title and the requested response fields. It requires no API key and sends no ALONG profile, session, or saved-activity data. The app shows a retry option if the request fails and credits PoetryDB and the author. [PoetryDB API documentation](https://github.com/thundercomb/poetrydb#readme) · [Live poem endpoint](https://poetrydb.org/title/I%20wandered%20lonely%20as%20a%20cloud/title,author,lines)

## Supabase integration

1. Create or select the team’s ALONG project. Set up Supabase Auth for the mobile app. Configure Expo with the ALONG project URL and client publishable key. Keep privileged credentials on the server. [Supabase Expo setup](https://supabase.com/docs/guides/getting-started/quickstarts/expo-react-native)
2. Create an SQL migration for these tables. Seed catalog rows with the stable IDs already used by the app. Keep artwork references compatible with the IDs bundled in the client.

   | Table | Columns and constraints |
   | --- | --- |
   | `activity_catalog` | `id text primary key`, `title text not null`, `instructions text not null`, `energy text not null` constrained to `low`, `medium`, or `high`. |
   | `saved_activities` | `user_id uuid` referencing `auth.users(id)` with cascade delete, `activity_id text` referencing the catalog, `saved_at timestamptz not null default now()`. Use `(user_id, activity_id)` as the primary key. |
   | `activity_sessions` | `user_id uuid` referencing `auth.users(id)` with cascade delete, `id text` for the client-generated session ID, `activity_id text` referencing the catalog, nullable `duration_seconds integer` for open-ended sessions, `elapsed_seconds numeric not null`, `status text not null` constrained to `completed` or `stopped`, `finished_at timestamptz not null`, and `reward integer not null`. Use `(user_id, id)` as the primary key. Index `(user_id, finished_at desc)` for history. |

3. Enable row-level security on all three tables and revoke default client privileges before granting only the required actions. Give the catalog read access through a SELECT policy for the client roles that can browse. For `saved_activities`, grant SELECT, INSERT, and DELETE to `authenticated`. Use `using ((select auth.uid()) = user_id)` for SELECT and DELETE and `with check ((select auth.uid()) = user_id)` for INSERT. Apply the same ownership check to session reads. [Supabase row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security)
4. Add an authenticated database function to finalize an activity session. Take the owner from `auth.uid()`, look up the catalog energy, validate the timing fields and completion status, and set the reward to 5, 8, or 10 for a completed low-, medium-, or high-energy activity. Set it to zero for a stopped session. Insert once using the session primary key and return the existing row on retry. Restrict function execution to `authenticated` and direct session writes to the database function. Sum stored rewards for the account’s familiarity and paginate the visible history.
5. Connect the Catalog, Saved, activity completion, and history screens to the signed-in account. Keep the bundled catalog available offline, scope queued mutations and cached history to the owner, and retry unsent events using the original IDs. Import only the available on-device history with the user’s agreement. Older local entries may retain just a credited ID without session details. Preserve that local familiarity separately until a migration for the existing total is defined.
6. Test with two accounts. Confirm both can read the catalog, account A cannot read or modify account B’s saved activities or sessions, repeated completion requests award familiarity once, and save and completion state return after sign-in on a second device.
