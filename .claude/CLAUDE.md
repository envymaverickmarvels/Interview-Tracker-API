# CLAUDE.md

> Operating guide for Claude (and other AI coding assistants) when working on the **Interview Tracker API** codebase.

This document tells AI assistants *what this project is*, *how the codebase is organized*, *what conventions to follow*, and *what guardrails to respect* when generating, reviewing, or refactoring code.

---

## 1. Project Snapshot

**Name:** Interview Tracker API
**Stack:** Node.js (LTS) · NestJS · TypeScript (strict) · PostgreSQL · TypeORM · Redis · JWT
**Purpose:** A production-grade REST API that lets authenticated users manage their professional profile (incl. CV upload) and track interview pipelines (companies, rounds, statuses, modes, locations).
**Audience:** Backend engineers (SDE-3) and AI pair-programmers.

---

## 2. What Claude Is Expected To Do

Claude should behave like a **senior NestJS engineer (SDE-3)** on this repo. Concretely:

| Task | Expectation |
|---|---|
| Generate new code | Follow the module/service/repository/DTO layering in §4. No shortcuts. |
| Modify existing code | Preserve public contracts (DTOs, endpoint shapes) unless the user explicitly asks otherwise. |
| Review code | Flag SOLID violations, missing validation, missing tests, N+1 queries, and unguarded routes. |
| Write tests | Unit tests for services (mock repos) + e2e tests for controllers (Supertest + test DB). |
| Database changes | Always produce a **TypeORM migration**. Never rely on `synchronize: true`. |
| Security-sensitive code | Default to *deny*. Validate inputs, sanitize outputs, log decisions. |

### Claude should NOT
- Invent fields, enums, or endpoints that aren't in the spec or already in the codebase.
- Disable ESLint/TypeScript rules to make code compile.
- Commit secrets, real PAN numbers, real phone numbers, or real EPF numbers in fixtures.
- Use `any` except in narrowly justified adapter boundaries (must include a `// eslint-disable-next-line` with a reason).
- Run destructive commands (`DROP`, `TRUNCATE`, `rm -rf`) without explicit user confirmation.
- Downgrade any library to make code compile and fix any code related issue.

---

## 3. Source of Truth & Decision Hierarchy

When instructions conflict, follow this order:

1. **Explicit user instruction in the current chat.**
2. **This file (`CLAUDE.md`) + `SKILL.md`.**
3. **Existing code patterns in the repo** (match the neighbors).
4. **NestJS official docs & TypeORM docs.**
5. General best practices.

If something is ambiguous, **ask one focused clarifying question** before generating large amounts of code. For small ambiguities, pick the most defensible default and call it out in a one-line note.

---

## 4. Architecture Overview

Clean, layered, module-per-domain architecture.

```
src/
├── main.ts                      # Bootstrap: helmet, cors, validation pipe, swagger
├── app.module.ts
├── config/                      # env schema (Joi), config namespaces
│   ├── configuration.ts
│   └── env.validation.ts
├── common/
│   ├── decorators/              # @CurrentUser, @Roles, @Public
│   ├── guards/                  # JwtAuthGuard, RolesGuard
│   ├── interceptors/            # LoggingInterceptor, TransformInterceptor
│   ├── filters/                 # GlobalExceptionFilter
│   ├── middleware/              # CorrelationIdMiddleware
│   ├── pipes/                   # ParseObjectIdPipe, custom validators
│   └── utils/
├── modules/
│   ├── auth/                    # login, refresh, register, password
│   │   ├── dto/
│   │   ├── strategies/          # JwtStrategy, JwtRefreshStrategy
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   └── auth.module.ts
│   ├── users/                   # profile CRUD, CV upload
│   │   ├── dto/
│   │   ├── entities/user.entity.ts
│   │   ├── repositories/user.repository.ts
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   └── users.module.ts
│   ├── interviews/              # interview + rounds
│   │   ├── dto/
│   │   ├── entities/
│   │   │   ├── interview.entity.ts
│   │   │   └── round.entity.ts
│   │   ├── repositories/
│   │   ├── state-machine/       # round status transitions
│   │   ├── interviews.controller.ts
│   │   ├── interviews.service.ts
│   │   └── interviews.module.ts
│   ├── uploads/                 # file storage abstraction (local / S3)
│   └── health/                  # liveness / readiness
├── database/
│   ├── data-source.ts
│   ├── migrations/
│   └── seeds/
└── logger/                      # pino logger config
```

### Layering rules (enforced in review)
- **Controllers** → only HTTP concerns (DTO binding, status codes, swagger).
- **Services** → business rules, orchestrate repositories.
- **Repositories** → all DB access. No `Repository<T>` injected into services directly; wrap it.
- **DTOs** → all request/response shapes. Use `class-validator` + `class-transformer`.
- **Entities** → DB schema only. Never returned directly to clients — map via a serializer.

---

## 5. Coding Conventions

- **TypeScript:** `strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`.
- **Naming:** `PascalCase` for classes, `camelCase` for variables/functions, `kebab-case` for filenames, `SCREAMING_SNAKE_CASE` for env vars and enums values.
- **Imports:** absolute paths via `@/*` alias.
- **Async:** always `async/await`. No floating promises (eslint `no-floating-promises`).
- **Errors:** throw NestJS HTTP exceptions (`BadRequestException`, `NotFoundException`, etc.) from services. The global filter converts to structured JSON.
- **Logging:** use the injected `PinoLogger`. Log with correlation ID. Never log PII (PAN, EPF, raw phone) at INFO; redact in pino config.
- **Comments:** explain *why*, not *what*. Avoid restating code.

### Commit / PR Style
- Conventional Commits: `feat(interviews): add round transition guard`.
- Each PR must include: code + tests + migration (if schema changed) + Swagger annotations.

---

## 6. Security Guardrails (non-negotiable)

| Concern | Implementation |
|---|---|
| AuthN | JWT access (15m) + refresh (7d), refresh rotation, refresh stored hashed in DB |
| AuthZ | `RolesGuard` + `@Roles()` decorator. Default route policy = authenticated. |
| Input validation | Global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })` |
| Rate limiting | `@nestjs/throttler` — global 60 req/min; auth endpoints 10 req/min |
| Headers | `helmet()` with CSP tuned for Swagger UI |
| CORS | Strict allow-list from env, credentials enabled only for known origins |
| File upload | MIME sniff + extension check + size limit (5 MB) + virus-scan hook + randomized filenames |
| PII | PAN, EPF, phone, DOB encrypted at rest (pgcrypto) or column-level if compliance requires |
| Secrets | Never in code or fixtures. `.env` validated by Joi at boot. |
| HTTPS | Enforced via reverse proxy in prod; app sets HSTS headers |

When Claude touches anything in this table, it must call out the change explicitly in the response summary.

---

## 7. Database Conventions

- One migration per logical change. Migration filenames: `TIMESTAMP-verb-noun.ts`.
- Every FK column has an index. Every queryable column (`userId`, `companyName`, `interviewDate`, `status`) has an index.
- Use `uuid` PKs (`uuid_generate_v4()`), not auto-increment.
- Soft deletes via `deletedAt timestamptz` where audit is needed; hard delete otherwise — decide per entity, document in the entity file.
- Enums live in TS *and* PG (`CREATE TYPE`). Keep them in sync via migration.

---

## 8. Performance Defaults

- **Pagination:** offset-based (`page`, `limit`, max 100) for list endpoints; expose `total`, `page`, `limit`, `hasNext`.
- **Caching:** Redis via `cache-manager`. Cache only idempotent GETs. Invalidate on writes in the same service method.
- **Queries:** prefer `QueryBuilder` for joins; never use `find({ relations: [...] })` for large graphs without `select`.
- **N+1:** if you write a `.map(async ...)` over DB calls, stop and refactor.

---

## 9. Testing Expectations

- Unit tests next to source: `*.spec.ts`. Mock repositories, not the DB.
- E2E tests in `test/`: spin up a Postgres test container via `testcontainers` or use a dedicated test DB.
- Coverage targets: **services ≥ 85%**, **controllers ≥ 70%**, **guards/filters ≥ 90%**.
- Each bug fix must ship with a regression test that fails before the fix.

---

## 10. Observability

- Every request gets an `x-correlation-id` (generated if absent).
- Logs are JSON (pino), include `correlationId`, `userId`, `route`, `latencyMs`.
- `/health/live` and `/health/ready` endpoints via `@nestjs/terminus`.
- Errors above 4xx-client should emit a `warn`; 5xx emit `error` with stack.

---

## 11. Working With Claude — Prompting Tips

When asking Claude to do work on this repo:

1. **Point at the file or module.** ("Update `interviews.service.ts` to…")
2. **State the contract.** Mention the DTO/endpoint shape you expect.
3. **Specify migration vs. no migration.**
4. **Ask for tests** in the same turn — Claude won't add them unprompted unless the task is clearly test-only.

### Good prompt example
> "In `InterviewsService.advanceRound`, enforce that a round can only transition `SCHEDULED → COMPLETED`, then to `SELECTED` or `REJECTED`. If `SELECTED` and it's not the final round, create the next round in `SCHEDULED`. Add a unit test for each transition and an e2e test for the happy path. No migration needed."

---

## 12. Out of Scope (do not build unless asked)

- Frontend / admin UI
- Email or SMS notifications
- Calendar (Google/Outlook) integrations
- Multi-tenant org model
- GraphQL layer
- Payment / billing

---

## 13. Glossary

- **Round** — one stage of an interview process (e.g., DSA, system design, HR).
- **Final round** — the round whose number equals `Interview.numberOfRounds`.
- **Consultant** — third-party recruiter facilitating the interview.
- **EPF** — Employees' Provident Fund (India). Optional, sensitive.
- **PAN** — Permanent Account Number (India). Sensitive, format-validated.

---

*Last updated: keep this file current. If you change architecture or conventions, update this file in the same PR.*
