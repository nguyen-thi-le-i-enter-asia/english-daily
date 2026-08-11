# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

This is the NestJS backend (`apps/api`) of the English Daily monorepo. See the root `CLAUDE.md` for overall project context (product, monorepo layout, tech stack decisions).

## Commands

Run from this directory (`apps/api`):

```bash
pnpm run start:dev        # dev server with watch mode
pnpm run build            # nest build
pnpm run lint             # eslint --fix on src/apps/libs/test

pnpm run test             # unit tests (*.spec.ts under src/)
pnpm run test:watch
pnpm run test:cov
pnpm run test:e2e         # e2e tests under test/, separate jest-e2e.json config

pnpm exec jest src/children/children.service.spec.ts   # single unit test file
pnpm exec jest -t "should create a child"               # single test by name
```

Prisma schema and client live in `packages/database` (imported as `@english-daily/database`), not in this app. Run Prisma generate/migrate commands from that package, not from `apps/api`.

## Architecture

### Request flow

`main.ts` bootstraps a single Nest app with a global `ValidationPipe({ whitelist: true, transform: true })` and `cookie-parser`. All request bodies are validated/transformed via `class-validator` DTOs — add a DTO for any new endpoint rather than reading `@Body()` untyped.

`AppModule` wires feature modules (`AuthModule`, `ChildrenModule`). Each feature module currently registers its own `PrismaService` provider rather than sharing a global Prisma module — follow this pattern (import `PrismaService` from `../../prisma/prisma.service` and add it to the module's `providers`) when adding a new feature module.

### Auth: magic-link JWT, not passwords

There is no password field. Login flow (`src/auth/`):

1. `POST /auth/magic-link` — `AuthService.requestMagicLink` upserts a `User` (role defaults to `parent`), generates a random token, stores only its SHA-256 hash (`AUTH_TOKEN_HASH_SALT`-salted) in `MagicLoginToken` with a 15-minute expiry, and "sends" it via `EmailService` (currently a logger-only mock — no real email provider wired up yet).
2. `GET /auth/verify?token=` — `AuthService.verifyMagicLink` looks up the token by hash, checks it's unused and unexpired, issues an access token (15m) + refresh token (30d), sets the refresh token as an `httpOnly` cookie (`refresh_token`), and returns the access token in the response body. The refresh token's hash is persisted on `User.refreshTokenHash` (rotates on every login — old refresh tokens are invalidated).
3. `POST /auth/refresh` — reads `refresh_token` from the cookie, verifies it against the JWT secret and against the stored hash on the user, and issues a new access token only (refresh token is not rotated here).

`JwtAuthGuard` (`src/auth/guards/jwt-auth.guard.ts`) verifies the `Authorization: Bearer` access token and attaches `{ id, email, role }` to `request.user` as `RequestWithUser`. Apply it with `@UseGuards(JwtAuthGuard)` on controllers/routes that require auth (see `ChildrenController` for the pattern) — there is no global auth guard.

Secrets (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `AUTH_TOKEN_HASH_SALT`, `APP_URL`) all have dev-only fallback defaults hardcoded in `auth.service.ts` / `jwt-auth.guard.ts` via `ConfigService.get(key, fallback)` — real deployments must override these via env vars.

### Ownership checks

Resources scoped to a child (e.g. `ChildrenController`'s `:id/home`) are fetched by ID first, then explicitly checked against `request.user.id` (`child.parentId !== parentId` → `ForbiddenException`), rather than filtering by parent in the query. Follow this fetch-then-authorize pattern for new per-resource endpoints so a 403 is distinguishable from a 404.

### Response shape

DTOs returned from services use `snake_case` keys (`streak_days`, `last_active`, `today_completed`) even though Prisma models are `camelCase` — the mapping happens explicitly in the service layer (see `ChildrenService`). Keep new endpoints consistent with this on-the-wire convention.
