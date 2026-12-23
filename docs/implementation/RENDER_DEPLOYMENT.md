# Mend on Render

Replaces the Vercel deployment. `render.yaml` at the repository root is the Blueprint.

## Why the move changed the architecture

Vercel ran the app as per-request serverless instances. Two consequences shaped the code:

- Each instance opened its own `pg` pool (`DB_POOL_MAX`, default 4), so scaling compute
  multiplied database connections. A long-lived Render process holds one pool.
- The Hobby plan allowed one cron per day, and nothing else drained `domain_events`.
  Hosted bookings therefore stayed `PENDING` indefinitely. The web service now drains
  in process, so no scheduler and no `CRON_SECRET` are required.

`/api/cron/sweep` and `/api/internal/worker` still exist and still authenticate; they are
no longer the only way the queue moves.

## Services

One free web service, region `singapore`, matching the existing Neon database's region.

| Setting | Value |
|---|---|
| Build | `npm ci --include=dev && npm run build:hosted` |
| Start | `npm run start:hosted` (`next start -H 0.0.0.0`, port from `$PORT`) |
| Health check | `/api/health` |

`build:hosted` sets `CARENEST_BUILD_PHASE=1` so route collection does not read the
database during compilation.

## The database stays on Neon

Do not move to Render Postgres on the free plan: free Render databases expire after
30 days. Neon's free plan does not expire. Copy the existing `DATABASE_URL` into the
Render service unchanged.

Confirm the connection string points at Neon's **pooled** endpoint (hostname containing
`-pooler`). A long-lived host makes this far less urgent than it was on Vercel, but the
pooled endpoint remains correct.

## Required settings

`DATABASE_URL`, `AUTH_SECRET` (≥32 chars) and `DATA_ENCRYPTION_KEY` (exactly 64 hex
chars) are mandatory; the app refuses to boot in production without all three. Every
variable in `render.yaml` is `sync: false`, so Render prompts for values and nothing
secret is committed. Fill them at Blueprint approval, before the first deploy, or the
health check fails the deploy.

`APP_ORIGIN` may be left unset: `siteOrigin()` falls back to `RENDER_EXTERNAL_URL`.
Set it explicitly once a custom domain exists.

## Free plan behaviour

A free web service spins down after 15 minutes without inbound traffic and takes roughly
a minute to wake. Each workspace gets 750 free instance hours per month. The drain only
runs while the service is awake — acceptable here, because no traffic means no new
bookings, and pending events flush on the next visit. A `$7/month` compute plan removes
spin-down; the workspace plan does not.

Render cron jobs are billed per minute of run time, so the in-process drain is the
zero-cost option. Add a `type: cron` service only if the queue must move while the web
service sleeps.

## Migrations

Not run automatically. `preDeployCommand` is deliberately unset, because
`scripts/migrate.ts` verifies `CARENEST_EXPECTED_DB_HOST` before touching a hosted
database. Run migrations deliberately, as documented in
[HOSTED_DATABASE_EXECUTION.md](HOSTED_DATABASE_EXECUTION.md).

## Verify after deploying

```bash
curl -s https://<service>.onrender.com/api/health
```

Expect `status=ready` and `database=ok`; `commit` reports `RENDER_GIT_COMMIT`. Then
confirm `/search` returns 200 with provider cards and fees. A 200 with an empty list
means the seed did not run against this database.
