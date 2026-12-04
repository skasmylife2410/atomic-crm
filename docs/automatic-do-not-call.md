# Automatic Do Not Call check

The CRM keeps three things straight about every business number:

- **Your own lists**: *Do not call* and *Do not email*, set on the business page when someone asks you to stop. Keep them for five years.
- **The National Do Not Call Registry**: whether the number is on it, and when it was last checked. The rules ask for a re-check every 31 days.
- **The call button**: it is disabled wherever a number must not be dialed, on the business page, in Prospects, in the Pipeline and on the dashboard's *Call next* list.

There are two ways to check numbers against the registry.

## 1. Registry files, by hand (works today)

Settings → Do Not Call → *Check a registry file*. Download the flat text full list for your area codes from telemarketing.donotcall.gov (the first five area codes are free each year; Chicago is 312, 773 and 708) and choose the files. They are read on your device, never uploaded. Repeat every 31 days.

## 2. Automatic, through a lookup service

The `dnc_lookup` function checks, one number at a time, every number that was never checked or was checked more than 31 days ago, and writes the answer on the business. A nightly job keeps it current. It is built for RealPhoneValidation's **DNC Lookup** (per-number price, no subscription): the request is `phone`, `token` and `output=json`; the answer's `national_dnc` is `Y` or `N`. A known `litigator` also sets *Do not call* on the business. Any other answer leaves the number unchecked and is reported, so a wrong token shows up instead of clearing numbers.

### What to connect

1. Open an account at RealPhoneValidation and copy your API token.
2. Set the function secrets (Supabase dashboard → Edge Functions → Secrets, or the CLI):

   ```sh
   npx supabase secrets set DNC_API_TOKEN=<your token> DNC_CRON_SECRET=<a long random string>
   ```

   `DNC_CRON_SECRET` is what the nightly job sends in the `x-dnc-secret` header; the function also accepts a signed-in user, which is how *Check now* works.

   If the vendor's base URL differs from `https://api.realvalidation.com/rpvWebService/DNCLookup.php`, set `DNC_API_URL` too.

3. Deploy the function and store the same secret in the database vault, then schedule the job. Run this once in the SQL editor, replacing the two placeholders:

   ```sql
   create extension if not exists pg_cron;
   grant usage on schema cron to postgres;

   select vault.create_secret('<the same long random string>', 'dnc_cron_secret');

   select cron.schedule(
     'dnc-nightly',
     '0 7 * * *', -- 07:00 UTC, 1 or 2 am in Chicago
     $$
     select net.http_post(
       url := 'https://<project-ref>.supabase.co/functions/v1/dnc_lookup',
       headers := jsonb_build_object(
         'Content-Type', 'application/json',
         'x-dnc-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'dnc_cron_secret')
       ),
       body := '{"limit": 200}'::jsonb
     );
     $$
   );
   ```

   200 numbers a night keeps a list of up to 6,000 numbers inside the 31-day window. Raise `limit` (up to 1,000) for a bigger list.

4. Settings → Do Not Call → *Automatic check* turns from *Not connected* to *Connected* and shows how many numbers are waiting. *Check now* runs one batch on the spot.

### Checking it works

- `cron.job_run_details` lists each night's run and its status.
- The function's logs name any number the vendor did not answer for.
- The *Automatic check* panel's waiting count should fall to zero within a few nights.
