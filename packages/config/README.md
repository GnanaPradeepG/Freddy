# @jarvis/config

Shared TypeScript configuration for the Jarvis OS monorepo.

## Exports

| Path                    | Description                      |
| ----------------------- | -------------------------------- |
| `tsconfig/base.json`    | Strict baseline compiler options |
| `tsconfig/node.json`    | Node.js runtime targets          |
| `tsconfig/library.json` | Publishable/shared libraries     |

## Usage

In a workspace package `tsconfig.json`:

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

See [`docs/MONOREPO.md`](../../docs/MONOREPO.md) for the full monorepo guide.
