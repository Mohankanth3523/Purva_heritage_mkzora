# Purva Heritage CRM

A sales CRM built into the website, running entirely on Cloudflare:

| Piece | Where |
| --- | --- |
| CRM app (React) | `/crm` (`crm/index.html`, `src/crm/`) |
| API | Pages Functions: `functions/api/[[route]].ts` → `server/` |
| Database | Cloudflare D1 (`migrations/`) |
| Website form | `src/sections/enquire/EnquiryComposer.tsx` → `POST /api/enquiry` |

## What it does

- **Website enquiries become leads automatically.** Name, phone, interest, budget, best time,
  consent time, landing page and the ad campaign that brought the visitor (UTM tags, or Google and Meta click ids).
  A repeat enquiry from a known number is added to that lead's timeline instead of creating a duplicate.
- **Round-robin assignment** to active sales executives who have "Receives new leads" on. Admins can switch it off.
- **Roles**
  - **Owner:** everything, including adding and removing admins.
  - **Admin:** all leads, assigning, deleting, CSV export, managing sales executives.
  - **Sales executive:** only the leads assigned to or created by them.
- **Pipeline:** New → Contacted → Qualified → Visit scheduled → Visit done → Negotiation → Booked / Lost (with a reason).
- **Timeline:** log calls, WhatsApp messages, emails, meetings and site visits, and set the next follow-up.
  Logging the first call moves a lead from New to Contacted.
- **Follow-ups:** overdue, today and upcoming lists, with a badge in the menu.
- **Dashboard:** new leads, overdue follow-ups, pipeline, leads by source, a 30-day trend and team performance.
- **Security:** PBKDF2 password hashing, HttpOnly `__Host-` session cookies stored as hashes, rate-limited sign-in,
  same-origin checks on every write, server-side role checks on every row, and no-index and anti-framing headers on `/crm`.
  Spam on the public form is stopped by a honeypot, a minimum fill time and per-IP and per-phone limits.

## Deploy to Cloudflare (one time)

Run these from `web/`:

```bash
npx wrangler login
npx wrangler d1 create purva-heritage-crm
#   → copy the printed database_id into wrangler.toml
npm run db:migrate:remote
```

Then in the Cloudflare dashboard, open **Workers & Pages → purva-heritage → Settings**:

1. **Bindings → D1 database:** variable name `DB`, database `purva-heritage-crm`. This is read from
   `wrangler.toml` when that file is in the repo; add it here too if the dashboard shows none.
2. **Variables and secrets:** add a **secret** `SETUP_TOKEN` with a long random value.
3. **Build:** command `npm run build`, output directory `dist`, environment variable `SITE_URL` set to the live domain.
4. Deploy: push to the connected Git branch, or run `npm run build && npx wrangler pages deploy dist`.

**First sign-in:** open `https://<your-domain>/crm`, enter the `SETUP_TOKEN`, and create the owner account.
Setup works only while the database has no users. Afterwards you can delete the secret.
The owner then adds admins and sales executives under **Team** and shares their temporary passwords.

## Local development

```bash
echo 'SETUP_TOKEN="local-dev-setup-token"' > .dev.vars
npm run db:migrate:local
npm run build            # or: npm run build:client
npm run cf:dev           # http://localhost:8788  (site + /crm + /api, local D1)
npm run test:crm         # API end-to-end test; needs a fresh local database
```

## Free-tier limits (more than enough for one project)

Pages Functions run only on `/api/*` and `/crm/*`. The public site stays static and unmetered.
The Workers free plan allows 100,000 requests a day. D1's free plan allows 5 GB of storage,
5 million row reads a day and 100,000 row writes a day.

## Not included yet

- Email or SMS alerts to the assignee on a new lead. This needs an email provider, such as Resend
  or Cloudflare Email Routing to verified addresses.
- Cloudflare Turnstile on the website form, if spam gets past the honeypot and rate limits.
- Importing Meta and Google lead-form leads automatically. This needs a webhook per platform; for now, add them as source "Meta ads" or "Google ads".
