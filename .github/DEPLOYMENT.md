# Vinyl Wine cPanel deployment

The GitHub Actions workflow deploys the `main` branch only, using SSH/SCP. Vite builds the public and admin React apps into `dist/`; the workflow verifies these directories before upload. Its cPanel document roots must match the domains shown in the hosting control panel:

| Application | Build output | cPanel destination | Domain |
|---|---|---|---|
| Public website | `web/dist/` | `/home/chamaines/dev/` | `dev.sipspinsavor.com` |
| Admin panel | `admin/dist/` | `/home/chamaines/admin/` | `admin.sipspinsavor.com` |
| Express API | Backend files (excluding `.env`, `uploads/`, and `node_modules/`) | `/home/chamaines/api/` | `api.sipspinsavor.com` |

The workflow deploys these folders under the cPanel account home directory. It does not deploy to another branch or domain.

## GitHub Actions configuration

The SSH host and cPanel account home are configured directly in the workflow:

| Setting | Value |
|---|---|
| SSH host | `67.43.13.116` |
| cPanel home | `/home/chamaines` |

Only these two repository secrets are required. Add them under **Repository Settings > Secrets and variables > Actions > Secrets**:

| Secret | Value |
|---|---|
| `SSH_USERNAME` | The cPanel SSH account username |
| `SSH_PRIVATE_KEY` | Full private key whose public key is authorized for this cPanel account |

Use Created a main-only GitHub Actions workflow for the screenshot’s cPanel mapping:

admin.sipspinsavor.com → /admin
api.sipspinsavor.com → /api
dev.sipspinsavor.com → /dev
It deploys only changed projects on pushes to main; manual runs deploy all three and are gated to main. Setup instructions are in DEPLOYMENT.md, with the production notes updated in README.md.

the Wine site's own authorized key and server details; do not copy credentials from another project. The SSH service must be reachable on port 22. Never put a private key, database password, JWT secret, or `.env` file in the repository.

Pushes to `main` deploy only projects with changed files. Changes under `.github/workflows/` trigger the backend deployment so deployment configuration changes are validated without redeploying the website. **Actions > Deploy Vinyl Wine to cPanel (main only) > Run workflow** deploys all three projects; confirm the selected branch is `main`.

## cPanel setup

1. Create the three domains/subdomains and set their document roots to `/admin`, `/api`, and `/dev` respectively.
2. Enable HTTPS for all three domains.
3. In **Setup Node.js App**, create and save the API application with application root `api`, Node.js 20, and startup file `index.js`. The workflow looks for the environment activation script under `~/nodevenv/api` (including versioned paths) and falls back to cPanel's Node 20 binary directory.
4. Configure the server-side `/home/chamaines/api/.env` with the database credentials and a unique `JWT_SECRET`. Set:

   ```text
   FRONTEND_ORIGINS=https://admin.sipspinsavor.com,https://dev.sipspinsavor.com
   ```

   Keep this file on the server. The workflow excludes it, the API's `uploads/` directory, and `node_modules` from backend deployment. Ensure `uploads/` remains writable and backed up.
5. Ensure the API application can initialize the database and that cPanel's Node environment has the required dependencies. The deployment installs production dependencies and touches `tmp/restart.txt` after uploading.

The admin and website builds use:

```text
VITE_API_URL=https://api.sipspinsavor.com/api
```

The workflow adds an Apache `.htaccess` history fallback to each React build so direct navigation to client-side routes continues to work. The website build is packaged, uploaded to the account home directory, extracted into `/home/chamaines/dev`, and checked for `index.html` and `assets/` before the web deployment succeeds.
