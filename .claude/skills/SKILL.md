# SKILL.md

> Skill matrix and expertise required to build, extend, and operate the **Interview Tracker API**.

This document is for engineers (human or AI) joining the project. It describes **what you need to know**, **how each skill is applied here**, and **where in the codebase it shows up**.

Each skill is rated:
- 🟢 **Core** — required to contribute meaningfully.
- 🟡 **Working** — needed for specific modules.
- 🔵 **Awareness** — useful context; not blocking.

---

## 1. Language & Runtime

### 🟢 TypeScript (advanced)
- Strict mode, generics, conditional types, discriminated unions.
- **Applied in:** DTO inheritance, state-machine types for round transitions, repository generics.
- **Watch for:** `any`, unsafe casts, missing return types on public methods.

### 🟢 Node.js (LTS, ≥ 20)
- Event loop awareness, streams (for file uploads), Buffer handling.
- **Applied in:** `uploads/` module, CV download streaming.

---

## 2. Framework

### 🟢 NestJS (advanced)
- Modules, providers, custom decorators, guards, interceptors, pipes, filters.
- Dynamic modules (`forRootAsync`) for config-driven providers (e.g., S3 vs. local storage).
- Lifecycle hooks (`OnModuleInit`) for warmup tasks.
- **Applied in:** every module. Especially `auth`, `interviews`, `uploads`.

### 🟢 Dependency Injection & SOLID
- Constructor injection only. Program to interfaces where a second implementation exists (e.g., `IStorageProvider`).
- **Applied in:** `uploads/` (local vs. S3), `cache/` abstraction.

---

## 3. Data Layer

### 🟢 PostgreSQL
- Indexes (B-tree, partial), constraints, enums, JSONB.
- Transactions and isolation levels — required for multi-row updates on round transitions.
- **Applied in:** `database/migrations/`, `interviews.service.ts` (transaction wrapping round writes).

### 🟢 TypeORM
- Entities, relations (`@OneToMany`, `@ManyToOne`), repositories, query builder.
- Migrations workflow (`migration:generate`, `migration:run`).
- **Applied in:** `entities/`, `repositories/`, `database/data-source.ts`.
- **Pitfalls covered in code review:**
  - Avoid `eager: true` on heavy relations.
  - Avoid `synchronize: true` outside of unit tests.
  - Use `QueryRunner` for multi-statement transactions.

### 🟡 Redis
- Used as cache (`cache-manager`) and refresh-token deny-list.
- **Applied in:** `auth.service.ts` (refresh rotation), interview list caching.

---

## 4. API Design

### 🟢 REST principles
- Proper status codes (201 on create, 204 on delete, 409 on conflict, 422 on validation).
- Idempotency for PUT/DELETE.
- Resource-oriented URIs: `/interviews/:id/rounds/:roundId`.

### 🟢 OpenAPI / Swagger
- `@nestjs/swagger` decorators on every DTO, controller, and response.
- Auth scheme (`bearerAuth`) configured at bootstrap.
- **Applied in:** `main.ts` (SwaggerModule.setup), every controller.

### 🟡 Pagination & filtering
- Offset pagination with `page`, `limit` (max 100), plus filters (`company`, `status`, `dateFrom`, `dateTo`).
- Standard response envelope: `{ data, meta: { total, page, limit, hasNext } }`.

---

## 5. Validation & Transformation

### 🟢 class-validator / class-transformer
- All inputs validated via DTOs at the controller boundary.
- Custom validators for:
  - `@IsPanNumber()` — regex `^[A-Z]{5}[0-9]{4}[A-Z]$`.
  - `@IsIndianMobile()` — regex `^[6-9]\d{9}$`.
  - `@IsMeetingLink()` — domain allow-list: `meet.google.com`, `teams.microsoft.com`, `zoom.us`, plus a generic `OTHER` fallback that requires a valid URL.
- Conditional validation with `@ValidateIf()` — e.g., `address` required only when `mode === OFFLINE`.

---

## 6. Authentication & Authorization

### 🟢 JWT (access + refresh)
- Access token: 15 min, signed with RS256 (preferred) or HS256.
- Refresh token: 7 days, **rotated** on every use, stored as bcrypt hash in DB, jti tracked.
- **Applied in:** `auth/strategies/`, `auth.service.ts`.

### 🟢 Role-Based Access Control
- Roles: `USER`, `ADMIN`. Extensible via DB-backed roles if needed later.
- `@Roles(Role.ADMIN)` + `RolesGuard`. `@Public()` decorator opts out of `JwtAuthGuard`.

### 🟡 Password hashing
- `bcrypt` cost factor 12. Never log or return password fields (`@Exclude()` on entity).

---

## 7. Security Engineering

### 🟢 OWASP Top 10 awareness
- Injection: handled by ORM parameterization; never concatenate SQL.
- Broken auth: enforced via guards on every non-`@Public` route.
- XSS: API returns JSON; still sanitize free-text fields (professional summary) on write using `sanitize-html`.
- SSRF: meeting links are validated but never *fetched* by the server.
- File upload abuse: validate MIME with `file-type` (magic bytes), reject mismatches, randomize storage names, size cap 5 MB.

### 🟢 Rate limiting
- `@nestjs/throttler` global + per-route overrides for `auth/login`, `auth/refresh`, `auth/register`.

### 🟡 Secrets & config
- `@nestjs/config` + Joi schema in `env.validation.ts`. Boot fails on missing/invalid env.

---

## 8. State Machines (Domain Logic)

### 🟢 Round status state machine

This is the trickiest piece of business logic. The skill is modeling it explicitly rather than scattering `if` statements.

```
        ┌───────────┐
        │ SCHEDULED │
        └─────┬─────┘
              │ complete()
              ▼
        ┌───────────┐
        │ COMPLETED │
        └─────┬─────┘
              │ decide()
      ┌───────┴────────┐
      ▼                ▼
 ┌──────────┐    ┌──────────┐
 │ SELECTED │    │ REJECTED │
 └─────┬────┘    └──────────┘
       │ if not final
       ▼
 (create next round in SCHEDULED)
```

- Encapsulated in `interviews/state-machine/round-state-machine.ts`.
- Service calls `stateMachine.transition(round, event, payload)` and never mutates status directly.
- Invalid transitions throw `BadRequestException` with a structured error code (`ROUND_INVALID_TRANSITION`).

---

## 9. File Handling

### 🟡 Multer + storage abstraction
- `IStorageProvider` interface with `LocalStorageProvider` and `S3StorageProvider`.
- Multer memory storage → validate → hand off to provider.
- CV download returns a streamed response with `Content-Disposition: attachment`.
- Per-user quota (configurable, default 1 active CV; old ones soft-deleted).

---

## 10. Caching Strategy

### 🟡 Read-through cache for `GET /interviews?...`
- Key: `interviews:{userId}:{hash(queryParams)}`.
- TTL: 60 seconds.
- Invalidation: any write on a user's interviews flushes `interviews:{userId}:*`.

### 🔵 HTTP caching headers
- `ETag` for single-resource GETs where the entity has `updatedAt`.

---

## 11. Observability

### 🟢 Structured logging (pino)
- Correlation ID middleware adds `x-correlation-id` to every request.
- Log redaction config strips: `password`, `accessToken`, `refreshToken`, `panNumber`, `epfNumber`, `phone`.

### 🟡 Health checks
- `@nestjs/terminus` with DB + Redis indicators.

### 🔵 Metrics (future)
- Hook point ready in `LoggingInterceptor` to emit Prometheus metrics.

---

## 12. Testing

### 🟢 Jest (unit)
- AAA pattern (Arrange/Act/Assert).
- Mock repositories via `getRepositoryToken(Entity)`.
- Use `Test.createTestingModule` for service tests.

### 🟢 Supertest + Testcontainers (e2e)
- Real Postgres in a container, migrations applied per test run.
- Auth helper to mint JWTs for test users.
- Snapshot-test the OpenAPI spec to catch accidental contract changes.

### 🟡 Test data
- Use factories (`@faker-js/faker`) — never real PAN/EPF/phone values, even in fixtures.

---

## 13. DevOps & Tooling

### 🟡 Docker / docker-compose
- Local stack: `api`, `postgres`, `redis`, `mailhog` (optional).
- Multi-stage `Dockerfile`: deps → build → runtime (distroless or `node:20-alpine`).

### 🟡 Migrations workflow
```bash
npm run migration:generate -- src/database/migrations/add-rounds-table
npm run migration:run
npm run migration:revert
```

### 🔵 CI expectations
- Lint → typecheck → unit → e2e → build. Fail fast.

---

## 14. Soft Skills

### 🟢 Reading specs critically
- Spot conditional fields, enum boundaries, ambiguous transitions. Ask before coding.

### 🟢 Writing reviewable PRs
- Small, focused, with tests and a clear description of the contract change.

### 🟡 Documentation discipline
- Update Swagger annotations, this file, and `CLAUDE.md` when behavior changes.

---

## 15. Skill Self-Assessment Checklist

Before claiming a feature is "done", confirm you can answer **yes** to all of:

- [ ] All inputs validated via DTOs; invalid inputs return 422 with a structured error.
- [ ] All routes guarded (or explicitly `@Public()`).
- [ ] All DB changes have a migration; rollback tested locally.
- [ ] All new queries are indexed appropriately; no N+1.
- [ ] Unit tests cover happy + 2+ unhappy paths.
- [ ] E2E test covers the contract.
- [ ] Swagger reflects the new shape.
- [ ] No PII in logs.
- [ ] Cache invalidation handled if the endpoint mutates a cached read.
- [ ] `CLAUDE.md` / `SKILL.md` updated if conventions changed.

---

## 16. Recommended Reading

- NestJS docs: Modules, Guards, Interceptors, Custom Decorators, Throttler.
- TypeORM: Migrations, QueryBuilder, Transactions.
- "Designing Data-Intensive Applications" — ch. on indexes & transactions.
- OWASP API Security Top 10 (2026).
- RFC 7519 (JWT), RFC 6750 (Bearer tokens).

---

*Treat this file as living documentation. If you add a new capability (e.g., GraphQL, message queue, search), add the corresponding skill section here in the same PR.*
