# Monorepo Guide

Jarvis OS is a **pnpm workspace** orchestrated by **Turborepo**. TypeScript is the default language across all packages and applications.

---

## Prerequisites

| Tool                                          | Version                                        |
| --------------------------------------------- | ---------------------------------------------- |
| [Node.js](https://nodejs.org/)                | ≥ 20 (22 recommended)                          |
| [pnpm](https://pnpm.io/)                      | ≥ 10 (pinned in root `packageManager`)         |
| [TypeScript](https://www.typescriptlang.org/) | ~5.9 (compatible with ESLint type-aware rules) |

Enable pnpm via Corepack (recommended):

```bash
corepack enable
corepack prepare pnpm@10.33.3 --activate
```

---

## Workspace Layout

```
jarvis-os/
├── apps/
│   ├── dashboard/           # React Mission Control UI (@jarvis/dashboard)
│   └── api/                 # Fastify API server (@jarvis/api)
├── packages/
│   ├── config/              # Shared TypeScript configs (@jarvis/config)
│   ├── ui/                  # Design system — shadcn/ui (@jarvis/ui)
│   ├── shared/              # Types, constants (@jarvis/shared)
│   └── events/              # Domain events (@jarvis/events)
├── package.json             # Root scripts & dev tooling
├── pnpm-workspace.yaml      # Workspace definition
├── turbo.json               # Turborepo task pipeline
├── tsconfig.json            # Root project references
├── eslint.config.js         # ESLint flat config (monorepo-wide)
├── prettier.config.js       # Prettier config (monorepo-wide)
└── .github/workflows/ci.yml # CI pipeline
```

---

## Root Scripts

| Script              | Description                                                  |
| ------------------- | ------------------------------------------------------------ |
| `pnpm dev`          | Start development watchers across packages (`turbo run dev`) |
| `pnpm build`        | Build all packages (`turbo run build`)                       |
| `pnpm lint`         | Lint all packages (`turbo run lint`)                         |
| `pnpm typecheck`    | Type-check all packages (`turbo run typecheck`)              |
| `pnpm format`       | Check formatting with Prettier                               |
| `pnpm format:write` | Apply Prettier formatting                                    |
| `pnpm clean`        | Remove build artifacts and Turbo cache                       |

Turbo caches task outputs locally and can share remote cache when configured.

---

## Shared TypeScript Configuration

The `@jarvis/config` package publishes JSON configs consumed by apps and libraries:

| Export                                 | Use case                         |
| -------------------------------------- | -------------------------------- |
| `@jarvis/config/tsconfig/base.json`    | Strict baseline for all packages |
| `@jarvis/config/tsconfig/node.json`    | Node.js services and CLI tools   |
| `@jarvis/config/tsconfig/library.json` | Shared libraries and packages    |

**Example — new package `tsconfig.json`:**

```json
{
  "extends": "@jarvis/config/tsconfig/library.json",
  "compilerOptions": {
    "rootDir": "src",
    "outDir": "dist"
  },
  "include": ["src/**/*.ts"]
}
```

**Example — new Node app `tsconfig.json`:**

```json
{
  "extends": "@jarvis/config/tsconfig/node.json",
  "compilerOptions": {
    "rootDir": "src",
    "outDir": "dist"
  },
  "include": ["src/**/*.ts"]
}
```

Add the package to the root `tsconfig.json` `references` array when using project references.

---

## Linting & Formatting

- **ESLint 9+** uses the [flat config](https://eslint.org/docs/latest/use/configure/configuration-files) at `eslint.config.js`.
- Type-aware rules are enabled via `typescript-eslint` with `projectService: true`.
- **Prettier** handles formatting; ESLint does not enforce style rules that conflict with Prettier (`eslint-config-prettier`).

Run from the repository root:

```bash
pnpm lint
pnpm format        # check
pnpm format:write  # fix
```

---

## Editor Setup

Open the repository root in VS Code. Recommended extensions are listed in `.vscode/extensions.json`:

- ESLint
- Prettier
- EditorConfig

Workspace settings in `.vscode/settings.json` enable format-on-save, ESLint flat config, and the workspace TypeScript SDK.

---

## CI/CD

GitHub Actions workflow **CI** (`.github/workflows/ci.yml`) runs on pushes and pull requests to `main` and `dev`:

1. Install dependencies (`pnpm install --frozen-lockfile`)
2. Lint (`pnpm lint`)
3. Typecheck (`pnpm typecheck`)
4. Build (`pnpm build`)

---

## Adding a New Package

1. Create a directory under `packages/` or `apps/`.
2. Add a `package.json` with `name`, `scripts` (`build`, `lint`, `typecheck`, `dev`, `clean`), and workspace dependencies.
3. Extend `@jarvis/config` TypeScript configs.
4. Register a project reference in the root `tsconfig.json` if using composite builds.
5. Run `pnpm install` from the root to link the workspace.

Turbo automatically discovers packages via `pnpm-workspace.yaml`.

---

## Environment Variables

Copy `.env.example` to `.env` at the repository root when applications are added. Never commit secrets.

---

## What Is Not Included Yet

This foundation intentionally excludes applications, Docker images, and runtime services. See the root `README.md` roadmap for upcoming phases.
