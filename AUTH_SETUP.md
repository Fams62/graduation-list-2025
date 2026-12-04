# Email one-time-code setup

React is not required. The public page remains plain HTML, CSS, and JavaScript. Eligibility checks now go through a Vercel Node function and a private Upstash Redis database. The student roster and gown QR data are no longer loaded by the browser.

## Before the OTP flow can work

1. Create an Upstash Redis database and a Resend account. Verify the sender domain/address you will use for graduation emails.
2. Copy `private-data/student-emails.example.json` to `private-data/student-emails.json`. Fill it with each registration number mapped to that student's verified school email. Keep this file private; it is excluded from Git and Vercel deployment.
3. Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in the local environment, then run `node private-data/import-students.mjs` from the project root. The importer reads the private roster and QR files and loads student records and email addresses into Redis. It requires a valid school email for every registration number.
4. Add these variables in the Vercel project's Environment Variables for Preview and Production, then redeploy:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
   - `RESEND_API_KEY`
   - `AUTH_FROM_EMAIL` (a verified sender, for example `Graduation Desk <auth@your-domain.example>`)
   - `OTP_HASH_SECRET` (a random secret with at least 32 characters)
5. Remove the old root-level `data.js` and `qr.js` from the Vercel project and from Git if they were tracked. The `.vercelignore` also excludes them from deployment.

The email code expires after 10 minutes, is single-use, and has request and attempt limits. The API gives a generic response when requesting a code so it does not reveal whether a registration number exists.

## Local development

Serve the project through Vercel's local development server so `/api/student-auth` is available. Opening `index.html` directly with `file://` will not run the server function.

Do not put provider keys or the student email mapping in browser JavaScript, a public JSON file, or a committed `.env` file.
