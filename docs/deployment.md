# Deployment — Cloudflare Pages (Dashboard)

This guide covers deploying the **Jarvis OS dashboard** (`@jarvis/dashboard`) to [Cloudflare Pages](https://pages.cloudflare.com/). The API backend (`@jarvis/api`) is **not** deployed by this configuration.

---

## Prerequisites

| Requirement | Value |
| ----------- | ----- |
| Node.js | ≥ 20 (22 recommended — see `.node-version`) |
| Package manager | pnpm ≥ 10 (lockfile: `pnpm-lock.yaml`) |
| Cloudflare account | Workers & Pages enabled |
| Build system | Cloudflare Pages **V2** or later (required for monorepos) |

---

## Repository configuration

The following files are committed for zero-touch Cloudflare Pages setup:

| File | Purpose |
| ---- | ------- |
| `wrangler.toml` | Declares the Pages project name and build output directory (`apps/dashboard/dist`) |
| `.node-version` | Pins Node.js 22 for Cloudflare's build environment |
| `apps/dashboard/public/_redirects` | SPA fallback so client-side routes (React Router) resolve correctly |
| `apps/dashboard/vite.config.ts` | Vite production build output (`dist/`) |

### Build scripts

| Command | Scope |
| ------- | ----- |
| `pnpm build` | Builds the entire monorepo (dashboard, API, and shared packages) |
| `pnpm build:pages` | Builds only the dashboard and its workspace dependencies |

Use `pnpm build:pages` for Cloudflare Pages deployments. It is faster because it skips the API and unrelated packages.

---

## Connect to Cloudflare Pages

### 1. Create a new Pages project

1. Open the [Cloudflare dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select this repository and the branch to deploy (e.g. `main` or `dev`).

### 2. Configure build settings

Use these values when prompted. The output directory is read automatically from `wrangler.toml` once the project is linked.

| Setting | Value |
| ------- | ----- |
| **Framework preset** | None |
| **Build command** | `pnpm build:pages` |
| **Build output directory** | `apps/dashboard/dist` *(auto-detected from `wrangler.toml`)* |
| **Root directory** | `/` *(repository root — leave blank)* |

Cloudflare detects pnpm from `pnpm-lock.yaml` and runs `pnpm install` automatically before the build command.

### 3. Environment variables

The dashboard does not require build-time environment variables today. When `VITE_*` variables are added in the future, configure them under **Settings → Environment variables** in the Cloudflare Pages project (separate values for **Production** and **Preview** as needed).

> Do not commit secrets. Use the Cloudflare dashboard or Wrangler secrets for sensitive values.

### 4. Deploy

Save the project settings. Cloudflare will run the first build and deploy the static assets from `apps/dashboard/dist`.

---

## Monorepo build watch paths (recommended)

By default, any push to the connected branch triggers a build. To avoid unnecessary rebuilds when only the API changes, configure **Build watch paths** under **Settings → Builds**:

**Include paths:**

```
apps/dashboard/**
packages/**
pnpm-lock.yaml
package.json
pnpm-workspace.yaml
turbo.json
wrangler.toml
```

**Exclude paths:**

```
apps/api/**
```

---

## Verify locally

Before pushing, confirm the production build succeeds:

```bash
# Install dependencies
pnpm install

# Full monorepo build (CI uses this)
pnpm build

# Dashboard-only build (Cloudflare Pages uses this)
pnpm build:pages

# Preview the production bundle locally
pnpm --filter @jarvis/dashboard preview
```

The build output is written to `apps/dashboard/dist/`.

---

## Custom domains

1. In the Pages project, go to **Custom domains**.
2. Add your domain and follow Cloudflare's DNS instructions.
3. No code changes are required — the Vite `base` path defaults to `/`.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
| ------- | ------------ | --- |
| Build fails on `pnpm install` | Node version too old | Ensure `.node-version` is present; set **Environment variable** `NODE_VERSION=22` if needed |
| 404 on page refresh | Missing SPA fallback | Confirm `apps/dashboard/public/_redirects` exists and is included in the build output |
| Wrong output directory | Dashboard config mismatch | Verify `wrangler.toml` has `pages_build_output_dir = "apps/dashboard/dist"` |
| Workspace package not found | Build ran from wrong directory | Keep **Root directory** at the repository root (`/`) |
| Full monorepo build is slow | API is being built unnecessarily | Use `pnpm build:pages` as the Cloudflare build command |

---

## What is not deployed

| Component | Deployment target |
| --------- | ----------------- |
| `@jarvis/dashboard` | Cloudflare Pages (this guide) |
| `@jarvis/api` | Separate host (not covered here) |
| Docker / containers | Not used for the dashboard |

---

## Related documentation

- [MONOREPO.md](./MONOREPO.md) — workspace layout, scripts, and CI
- [architecture.md](./architecture.md) — system design and runtime split
