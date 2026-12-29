# Vinyl Wine Bar & Shop

React rebuild of the Vinyl Wine Bar & Shop website, organized like the PMF project:

- `web/` — public React + Vite website styled with Tailwind CSS
- `admin/` — password-protected React content-management panel styled with Tailwind CSS
- `backend/` — Express API, MySQL persistence, form handling, and media uploads

The public website retains the observed WordPress paths (`/wine-club/`, `/wine-tours`, `/events-and-reservations/`, `/contact-us`, `/events/`, `/event/:slug/`, and `/selector-registration/`). Content, upcoming events, newsletter consent, contact messages, and event inquiries are managed by the API.

## Requirements

- Node.js 20 or newer
- MySQL 8 or compatible MariaDB database
- HTTPS and a supported hosting provider for production

## Local setup

1. Create a MySQL database and application user. Copy `backend/.env.example` to `backend/.env` and set the database credentials and a unique `JWT_SECRET` (at least 32 random characters).
   Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` in `backend/.env` with the email provider's connection details and verified sender address to enable admin email replies.
2. From `backend/`, install dependencies and start the API once to create the schema, including the empty `admin_users` table:

   ```sh
   npm install
   npm run dev
   ```

3. Generate a bcrypt hash for the admin's chosen password:

   ```sh
   node scripts/hash-password.js
   ```

   Insert the admin account into the database using the entered email and generated hash:

   ```sql
   INSERT INTO admin_users (email, password_hash) VALUES ('owner@example.com', '<bcrypt hash>');
   ```

   Do not commit `.env` or use the hash as a password. Add administrators with additional rows; set `is_active` to `FALSE` to disable an account.
4. From the `web/` and `admin/` folders, install dependencies once with `npm install`, then start each app in its own terminal with `npm run dev`. Open the site at `http://localhost:5173` and the admin panel at `http://localhost:5174`.

Set `VITE_API_URL` in `web/.env` and `admin/.env` when the API is hosted elsewhere. Set `FRONTEND_ORIGINS` in the API to the exact public and admin origins before deployment. Production uses the existing Google Analytics property (`G-MEP4CVKY7J`); set `VITE_GA_ID` to override it.

## Admin capabilities

- Sign in with an active account from the database's `admin_users` table.
- Edit page titles, search descriptions, content, and images; add or remove custom pages.
- Manage wine trips from **Trips**: edit trip details, dates, stops, inclusions, prices, photos, and calls to action; reorder, hide, or remove trips; and set each trip to Reserve Now, Join the Waitlist, or Sold Out. A saved trip is the single source used by the Wine Tours page and both Wine Tours and Wine Club inquiry forms.
- Upload JPG, PNG, or WebP content images (5 MB maximum).
- Create, edit, publish, and remove events.
- Review, classify, and archive contact, private-event, selector, Wine Club, wine-tour, and reservation inquiries.
- Reply to inquiries and opted-in subscribers by email from the admin panel; review reply history and send status for each record.
- View newsletter signups and their consent records; replies are disabled for subscribers who have not opted in.

### Wine trip management handoff

1. Sign in to the admin panel using an active Vinyl account, then open **Trips**.
2. Expand a trip to edit its title, dates, description, itinerary, highlights, inclusions, price, photo and alt text, availability, and button labels and links. Upload a photo or paste an HTTPS image URL.
3. Use the up/down arrows to change trip order. The first visible trip is featured on the Wine Tours page. **Hide** keeps a trip as an editable draft and removes it from the public page and both forms. **Remove** deletes it from the draft; confirm and save to publish that removal.
4. Choose **Reserve Now**, **Join the Waitlist**, or **Sold Out** under Availability. Sold Out trips stay listed, but their reservation button is disabled. Save and publish to update the public page and both inquiry forms together.
5. Edit the Wine Tours hero introduction and its two top buttons under **Pages → Wine Tours**; trip details belong in **Trips**.

Before launch, an authorized administrator must provision Vinyl's account using the chosen email and the process in Local setup, then share the login through an approved secure channel. Have Vinyl sign in on staging, make a temporary change to a published trip's date label, save, confirm the updated text on the Wine Tours page and both forms, and restore the original value. Do not treat the handoff as complete until Vinyl has performed this test edit and the production account has been securely delivered.

## Production and security

- Configure database credentials and the JWT secret in the API's server environment; set the exact allowed frontend origins there. Never expose secrets in Vite environment variables.
- Use a unique random JWT secret, HTTPS, a least-privilege MySQL account, regular database backups, and a persistent upload volume (or replace local uploads with managed object storage).
- Vercel deploys `admin/` and `web/` as separate projects. Configure `VITE_API_URL` in both Vercel projects to `https://stg-api.wwwebdevelopment.com/api`.
- The main-only GitHub Actions workflow deploys `backend/` to `/home/wwwwebdevelopment/dev-backend/` and restarts the cPanel Node.js application. Configure `FRONTEND_ORIGINS` in the API environment to the exact Vercel admin and web origins.
- Configure GitHub Actions and cPanel as described in [`.github/DEPLOYMENT.md`](.github/DEPLOYMENT.md).
- The API rate-limits sign-in and public forms, validates inputs, stores passwords as a bcrypt hash, uses expiring signed admin tokens, and only accepts image uploads in supported formats.

The live site uses a Flodesk signup form. This rebuild records newsletter signups in MySQL but does not yet sync them to Flodesk or send campaigns; connect and verify the client's Flodesk account before launch. Membership, tour, and reservation forms collect requests for administrator follow-up and do not process payments or confirm bookings. No booking-vendor credentials or unpublished WordPress pages were available, so confirm those with the client before launch. The API-backed inquiry inbox and editable event/content management are ready for deployment once production services are configured.