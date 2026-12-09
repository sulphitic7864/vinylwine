# Vinyl Wine staging deployment

The public website and admin panel deploy automatically from GitHub to their separate Vercel projects. Set each Vercel project's root directory to `web/` or `admin/`; both are Vite apps and build to `dist/`.

GitHub Actions deploys only the Express API when `backend/` changes on `main` (or when the workflow is manually run on `main`):

| Application | Source | cPanel destination | Staging URL |
|---|---|---|---|
| Public website | `web/` | Vercel project | Vercel project URL |
| Admin panel | `admin/` | Vercel project | Vercel project URL |
| Express API | `backend/` (excluding `.env`, `uploads/`, and `node_modules/`) | `/home/wwwwebdevelopment/dev-backend/` | `https://stg-api.wwwebdevelopment.com/` |

The API cPanel application should use application root `dev-backend`, Node.js 20.20.2, and the existing `loader.cjs` startup file, which must launch the deployed `index.js`.

## GitHub Actions configuration

The SSH host and API account home are configured directly in the workflow:

| Setting | Value |
|---|---|
| SSH host | `67.43.13.116` |
| cPanel home | `/home/wwwwebdevelopment` |

Only these two repository secrets are required. Add them under **Repository Settings > Secrets and variables > Actions > Secrets**:

| Secret | Value |
|---|---|
| `SSH_USERNAME` | `wwwwebdevelopment`, the cPanel account username |
| `SSH_PRIVATE_KEY` | Full private key whose public key is authorized for this account |

Use Created a main-only GitHub Actions workflow for the screenshot’s cPanel mapping:

admin.sipspinsavor.com → /admin
api.sipspinsavor.com → /api
dev.sipspinsavor.com → /dev
It deploys only changed projects on pushes to main; manual runs deploy all three and are gated to main. Setup instructions are in DEPLOYMENT.md, with the production notes updated in README.md.

the Wine site's own authorized key and server details; do not copy credentials from another project. The SSH service must be reachable on port 22. Never put a private key, database password, JWT secret, or `.env` file in the repository.

The older mapping note above is retained for reference; the current setup uses Vercel for the web and admin apps and deploys only the API to `/home/wwwwebdevelopment/dev-backend/`. Pushes to `main` deploy the API when `backend/` or `.github/workflows/` changes. **Actions > Deploy Vinyl Wine API to staging cPanel (main only) > Run workflow** deploys the API only; select `main`.

## cPanel setup

1. In **Setup Node.js App**, use the existing API application with application root `dev-backend`, Node.js 20.20.2, and startup file `loader.cjs`. Ensure the loader starts `index.js` from the application root.
2. Enable SSH access for the `wwwwebdevelopment` cPanel account and authorize the private key used by GitHub Actions. The workflow uses port 22 and expects the Node environment under `~/nodevenv/dev-backend`.
3. Configure the server-side `/home/wwwwebdevelopment/dev-backend/.env` with database credentials and a unique `JWT_SECRET`. Set:

   ```text
   FRONTEND_ORIGINS=https://<admin-vercel-domain>,https://<web-vercel-domain>
   ```

   Keep this file on the server. The workflow excludes it, the API's `uploads/` directory, and `node_modules` from backend deployment. Ensure `uploads/` remains writable and backed up.
4. Ensure the API application can initialize the database. The deployment installs production dependencies and touches `tmp/restart.txt` after uploading.

Set `VITE_API_URL` in both Vercel projects to:

```text
https://stg-api.wwwebdevelopment.com/api
```

Vercel handles the public website and admin deployments. The cPanel workflow packages the complete backend source, uploads it to the account home directory, extracts it into `/home/wwwwebdevelopment/dev-backend/`, installs production dependencies, and restarts the Node application.
