# GitHub App Setup on Vercel

Cool Readme Badges runs as a zero-database GitHub App on Vercel Functions + Vercel Schedules.

## 1. Create the GitHub App

Open [github.com/settings/apps/new](https://github.com/settings/apps/new) and configure:

- **GitHub App name:** `Cool Readme Badges` (or your preferred unique name)
- **Homepage URL:** `https://<your-vercel-domain>`
- **Callback URL:** `https://<your-vercel-domain>/api/github/callback`
- **Expire user authorization tokens:** Unchecked (optional)
- **Request user authorization (OAuth) during installation:** **Checked** (required so the app verifies installation ownership and immediately writes badges on install)
- **Setup URL:** Leave blank (GitHub redirects to Callback URL when OAuth during installation is checked)
- **Webhook:**
  - **Active:** Checked
  - **Webhook URL:** `https://<your-vercel-domain>/api/github/webhook`
  - **Webhook secret:** Generate a random 32-byte hex string
- **Repository permissions:**
  - **Contents:** `Read and write`
  - **Metadata:** `Read-only` (required automatically)
- **Subscribe to events:**
  - `Installation`
- **Where can this GitHub App be installed?**
  - `Any account`

Click **Create GitHub App**, then:
1. Note the **App ID**, **Client ID**, and **slug** (from `https://github.com/apps/<slug>`).
2. Click **Generate a new client secret** and copy it.
3. Scroll down to **Private keys** -> click **Generate a private key** (downloads a `.pem` file).

## 2. Add Environment Variables in Vercel

Add these 6 Production (and Preview if desired) environment variables to your Vercel project:

| Variable | Value |
| --- | --- |
| `GITHUB_APP_ID` | Numeric App ID from GitHub App settings |
| `GITHUB_APP_SLUG` | URL slug from `github.com/apps/<slug>` |
| `GITHUB_APP_CLIENT_ID` | Client ID (`Iv1...` or `Iv23...`) |
| `GITHUB_APP_CLIENT_SECRET` | Generated Client Secret |
| `GITHUB_APP_PRIVATE_KEY` | Full contents of the downloaded `.pem` file (or single-line base64 of the `.pem`) |
| `GITHUB_APP_WEBHOOK_SECRET` | The random webhook secret you configured |
| `SESSION_SECRET` | Optional random 32+ char secret for signing session cookies (defaults to `GITHUB_APP_CLIENT_SECRET`) |

## 3. Redeploy

Trigger a redeploy in Vercel (`vercel --prod` or Redeploy in the dashboard). Once the env vars are set:
- The Web Studio automatically detects `/api/github/config` and shows the **GitHub App (2 clicks)** installer.
- Users can pick a theme, choose README position (**Top**, **After heading**, or **Bottom**), install in 2 clicks, restyle in 1 click, or remove badges in 1 click.
- The private Vercel Schedule (`daily-badge-refresh`, `0 0 * * *` UTC) refreshes all active installations automatically every day.
