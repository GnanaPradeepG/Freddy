# Deployment — Cloudflare Pages (Dashboard)

This guide covers deploying the **Jarvis OS dashboard** (`@jarvis/dashboard`) to [Cloudflare Pages](https://pages.cloudflare.com/). The API backend (`@jarvis/api`) is **not** deployed by this configuration.

---

## Platform choice: Cloudflare Pages

| Option | Use for this project? | Why |
| ------ | --------------------- | --- |
| **Cloudflare Pages** | **Yes** | Pure static Vite + React SPA. Built-in Git integration, SPA routing via `_redirects`, no Worker runtime required. |
| Cloudflare Workers Static Assets | No | Adds Workers deploy complexity and is intended for hybrid static + Worker apps. Not needed here. |

Use **Pages → Connect to Git**, not **Workers → Connect to Git**.

---

## Prerequisites

| Requirement | Value |
| ----------- | ----- |
| Node.js | ≥ 20 (22 recommended — see `.node-version`) |
| Package manager | pnpm ≥ 10 (lockfile: `pnpm-lock.yaml`) |
| Cloudflare account | Workers & Pages enabled |
| Build system | Cloudflare Pages **V2** or later (required for monorepos and `wrangler.toml`) |

---

## Repository configuration

The following files are committed for zero-touch Cloudflare Pages setup:

| File | Purpose |
| ---- | ------- |
| `wrangler.toml` | Pages project name and build output directory (`./apps/dashboard/dist`) |
| `.node-version` | Pins Node.js 22 for Cloudflare's build environment |
| `apps/dashboard/public/_redirects` | SPA fallback so client-side routes (React Router) resolve correctly |
| `apps/dashboard/vite.config.ts` | Vite production build output (`dist/`) |

### `wrangler.toml`

```toml
name = "jarvis-dashboard"
compatibility_date = "2026-08-04"
pages_build_output_dir = "./apps/dashboard/dist"
```

`pages_build_output_dir` is **Pages-only**. It is ignored by Workers deploys. The path must be relative to the repository root and start with `./`.

### Build scripts

| Command | Scope |
| ------- | ----- |
| `pnpm build` | Builds the entire monorepo (dashboard, API, and shared packages) |
| `pnpm build:pages` | Builds only the dashboard and its workspace dependencies |

Use `pnpm build:pages` for Cloudflare Pages deployments. It is faster because it skips the API and unrelated packages.

---

## Connect to Cloudflare Pages

### 1. Create a new Pages project

1. Open the [Cloudflare dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**.
2. Select this repository and the branch to deploy (e.g. `dev` or `main`).

> **Important:** Choose **Pages**, not **Workers**. If you connected this repo as a Worker, deployments will fail with errors like *"Could not detect a directory containing static files"* because Workers expects `assets.directory`, not `pages_build_output_dir`. Delete the Worker project and recreate it as a Pages project.

### 2. Configure build settings

Use these values. Once `wrangler.toml` is linked, the output directory is read from `pages_build_output_dir`.

| Setting | Value |
| ------- | ----- |
| **Project type** | Pages |
| **Framework preset** | None |
| **Build command** | `pnpm build:pages` |
| **Build output directory** | `./apps/dashboard/dist` *(auto-detected from `wrangler.toml`)* |
| **Root directory** | `/` *(repository root — leave blank)* |

Cloudflare detects pnpm from `pnpm-lock.yaml` and `packageManager` in `package.json`, then runs `pnpm install` before the build command.

### 3. Environment variables

The dashboard does not require build-time environment variables today. When `VITE_*` variables are added in the future, configure them under **Settings → Environment variables** in the Cloudflare Pages project (separate values for **Production** and **Preview** as needed).

Recommended build environment variable (optional, if Node version detection fails):

| Variable | Value |
| -------- | ----- |
| `NODE_VERSION` | `22` |

> Do not commit secrets. Use the Cloudflare dashboard or Wrangler secrets for sensitive values.

### 4. Enable V2 build system

Under **Settings → Builds**, confirm the project uses the **V2** build system. V2 is required for monorepo support and `wrangler.toml` configuration.

### 5. Deploy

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

# Dashboard-only build (Cloudflare Pages uses this)
pnpm build:pages

# Confirm output exists
ls apps/dashboard/dist/index.html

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
| *Could not detect a directory containing static files* | Repo connected as a **Worker**, not **Pages** | Recreate the project under **Pages → Connect to Git**. Do not use Workers Builds for this static SPA. |
| Build fails on `pnpm install` | Node version too old | Ensure `.node-version` is present; set `NODE_VERSION=22` in build env vars |
| Build succeeds but deploy finds no files | Wrong root or output directory | Keep **Root directory** at repo root (`/`). Verify `pages_build_output_dir = "./apps/dashboard/dist"` in `wrangler.toml` |
| 404 on page refresh | Missing SPA fallback | Confirm `apps/dashboard/public/_redirects` exists and is included in the build output |
| Workspace package not found | Build ran from wrong directory | Keep **Root directory** at the repository root (`/`) |
| Full monorepo build is slow | API is being built unnecessarily | Use `pnpm build:pages` as the Cloudflare build command |
| `wrangler.toml` ignored in dashboard | V1 build system or Worker project | Switch to Pages V2 build system; ensure project type is Pages |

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
