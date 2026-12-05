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

1. Create a MySQL database and application user. Copy `backend/.env.example` to `backend/.env` and set the database credentials, a unique `JWT_SECRET` (at least 32 random characters), `ADMIN_EMAIL`, and a bcrypt `ADMIN_PASSWORD_HASH`.
2. From `backend/`, install dependencies and generate a password hash (enter the chosen password when prompted):

   ```sh
   npm install
   node scripts/hash-password.js
   ```

   Paste the printed hash into `ADMIN_PASSWORD_HASH`. Do not commit `.env` or use the password hash as a user password.
3. Install dependencies and start each project in its own terminal. On Windows PowerShell, use `Set-Location D:\Projects\vinylwine\backend` (or the corresponding project folder) before running each `npm` command:

   ```sh
   npm run dev
   ```

   From the `web/` and `admin/` folders, install dependencies once with `npm install`, then start each app in its own terminal with:

   ```sh
   npm run dev
   ```

4. Open the public site at `http://localhost:5173` and the admin panel at `http://localhost:5174`. The API creates its tables and first-run page/event content when it starts.

Set `VITE_API_URL` in `web/.env` and `admin/.env` when the API is hosted elsewhere. Set `FRONTEND_ORIGINS` in the API to the exact public and admin origins before deployment. Production uses the existing Google Analytics property (`G-MEP4CVKY7J`); set `VITE_GA_ID` to override it.

## Admin capabilities

- Sign in with the server-configured administrator account.
- Edit page titles, search descriptions, content, and images; add or remove custom pages.
- Upload JPG, PNG, or WebP content images (5 MB maximum).
- Create, edit, publish, and remove events.
- Review, classify, and archive contact, private-event, selector, Wine Club, wine-tour, and reservation inquiries.
- View newsletter signups and their consent records.

## Production and security

- Configure database, JWT, administrator credentials, allowed origins, and `TRUST_PROXY` as hosting secrets; never expose them in Vite environment variables. Set `TRUST_PROXY` to the number of trusted reverse proxies in front of the API.
- Use a unique random JWT secret, HTTPS, a least-privilege MySQL account, regular database backups, and a persistent upload volume (or replace local uploads with managed object storage).
- Serve `web/dist` and `admin/dist` from separate origins and configure history-API fallback to each `index.html`. The admin app should be hosted on a restricted admin origin.
- Point `VITE_API_URL` at the production API and set the API's `FRONTEND_ORIGINS` allowlist to both exact site origins.
- The API rate-limits sign-in and public forms, validates inputs, stores passwords as a bcrypt hash, uses expiring signed admin tokens, and only accepts image uploads in supported formats.

The live site uses a Flodesk signup form. This rebuild records newsletter signups in MySQL but does not yet sync them to Flodesk or send campaigns; connect and verify the client's Flodesk account before launch. Membership, tour, and reservation forms collect requests for administrator follow-up and do not process payments or confirm bookings. No booking-vendor credentials or unpublished WordPress pages were available, so confirm those with the client before launch. The API-backed inquiry inbox and editable event/content management are ready for deployment once production services are configured.