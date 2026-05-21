# Fastify Template

A production-oriented starter for building Node.js HTTP APIs with [Fastify](https://fastify.dev/), TypeScript, observability, and database tooling already wired in. Use it as a base repo: clone, rename, and extend rather than assembling the same stack from scratch each time.

## What's included

| Area | Stack |
| --- | --- |
| HTTP server | Fastify 5, TypeScript (strict), ESM via `nodenext` |
| Runtime | Node 24+, [pnpm](https://pnpm.io/) |
| Observability | OpenTelemetry (traces, metrics, logs), `@fastify/otel`, Winston with OTLP export |
| Database (ready to add) | Drizzle ORM, Drizzle Kit scripts, `drizzle-seed` |
| Quality | ESLint (typescript-eslint strict), Prettier |
| Container | Multi-stage `Dockerfile.local` with pnpm cache mounts |
| Editor | VS Code settings, optional [Context7](https://context7.com/) MCP for Cursor |

The template ships with a minimal `/ping` health route, structured logging, and graceful shutdown on uncaught exceptions. Database schema and migrations are left for you to define—the npm scripts and dependencies are already in place.

## Project layout

```
.
├── src/
│   ├── index.ts           # Fastify app entry, routes, server listen
│   ├── instrumentation.ts # OpenTelemetry Node SDK
│   ├── logger.ts          # Winston + OTLP log pipeline
│   └── lib/
│       └── utils.ts       # Shared helpers
├── Dockerfile.local       # Production image build
├── .env.example           # Required environment variables
├── eslint.config.js
├── tsconfig.json
└── package.json           # Scripts for dev, build, lint, and db workflows
```

After you add Drizzle, the usual layout is `src/db/` (schema, client, migrations) plus a root `drizzle.config.ts` and optional `seed.ts`.

## Prerequisites

- Node.js 24+
- pnpm (`corepack enable` or install globally)
- PostgreSQL (when you enable the database layer)
- Optional: an OTLP collector or backend (Jaeger, Grafana Cloud, etc.) for traces, metrics, and logs

## Getting started

1. **Use the template** — Create a repo from this template, or clone and remove the existing git history if you are starting fresh.

2. **Install dependencies**

   ```bash
   pnpm install
   ```

3. **Configure environment**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` for your local setup:

   | Variable | Description |
   | --- | --- |
   | `PORT` | HTTP port (default `4000`) |
   | `HOST` | Bind address (default `0.0.0.0` in Docker) |
   | `DATABASE_URL` | PostgreSQL connection string (for Drizzle) |
   | `CONTEXT7_API_KEY` | Optional; powers Context7 MCP in Cursor |

4. **Run in development**

   ```bash
   pnpm dev
   ```

   The dev script runs `tsx` with watch mode and loads `.env`. Set `EXPOSE_OPENAPI_DOC=true` in the script when you add OpenAPI documentation.

5. **Verify**

   ```bash
   curl http://localhost:4000/ping
   # pong
   ```

## Scripts

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start with hot reload (`tsx --watch`) |
| `pnpm build` | Compile TypeScript to `dist/` |
| `pnpm start` | Run compiled `dist/index.js` |
| `pnpm test` | Placeholder test script |
| `pnpm lint` / `pnpm lint:fix` | ESLint check and fix |
| `pnpm format` / `pnpm format:check` | Prettier write and check |
| `pnpm db:generate` | Generate Drizzle migrations |
| `pnpm db:migrate` | Apply migrations |
| `pnpm db:push` / `pnpm db:pull` | Push or pull schema to the database |
| `pnpm db:studio` | Open Drizzle Studio |
| `pnpm db:seed` | Run `seed.ts` (add when you have seed data) |
| `pnpm db:reset` | Reset database via `src/db/reset-db.ts` (add with your db module) |

## OpenTelemetry

Observability is opt-in at runtime: the SDK starts when `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` is set.

| Variable | Default | Role |
| --- | --- | --- |
| `OTEL_SERVICE_NAME` | `npm_package_name` | Service name on spans and logs |
| `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` | — | If set, starts the SDK on boot |
| `OTEL_EXPORTER_OTLP_METRICS_ENDPOINT` | `http://localhost:4317` | Metrics export URL |
| `OTEL_EXPORTER_OTLP_LOGS_ENDPOINT` | `http://localhost:4317` | Log export URL |

`src/instrumentation.ts` registers HTTP and Fastify instrumentations. `src/logger.ts` bridges `console.*` and Winston to OTLP. Uncomment `PgInstrumentation` in `instrumentation.ts` when PostgreSQL tracing is needed.

## Database (Drizzle)

Dependencies and scripts are configured; you still add:

1. `drizzle.config.ts` pointing at your schema and `DATABASE_URL`
2. Schema under `src/db/`
3. Migrations via `pnpm db:generate` and `pnpm db:migrate`

`src/db/migrations` is gitignored until you generate them. Use `pnpm db:reset:migrations` only when you intentionally want to drop generated migration files.

## Docker

Build and run the production image locally:

```bash
docker build -f Dockerfile.local -t fastify-template .
docker run --rm -p 4000:4000 --env-file .env fastify-template
```

The image uses a pnpm multi-stage build: install prod deps, compile TypeScript, and run `pnpm start` on port 4000.

## Cursor / MCP

`.cursor/mcp.json` registers the Context7 MCP server using `CONTEXT7_API_KEY` from your environment. This is optional and only affects AI-assisted development in Cursor, not the running API.

## Customizing the template

Typical steps when turning this into your own service:

1. Rename `package.json` `name` and update `OTEL_SERVICE_NAME` if needed.
2. Replace or extend routes in `src/index.ts`; split routes into plugins or modules as the API grows.
3. Add Drizzle schema, config, and migrations under `src/db/`.
4. Tune ESLint rules in `eslint.config.js` to match team preferences.
5. Replace the placeholder `pnpm test` script with your test runner (Vitest, Node test runner, etc.).
6. Add CI, deployment manifests, and API docs as your project requires.

## License

ISC (see `package.json`).
