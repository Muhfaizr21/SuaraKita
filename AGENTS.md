# Laravel for Rust Application

This is a full-stack Laravel for Rust application with an Inertia + React + TypeScript + Tailwind frontend.

## Project Layout

- `src/app.rs` — Application configuration (`Application::configure()`), migrations, auth, routing, and middleware.
- `src/routes/` — Route definitions (`web.rs`, `api.rs`, `channels.rs`).
- `src/http/handlers/` — Request handlers organized by resource.
- `src/http/middleware/` — Application middleware (including `HandleInertiaRequests`).
- `src/models/` — Database models and factories.
- `src/config/` — Application configuration structs.
- `src/console/` — Console commands.
- `src/events/` & `src/listeners/` — Application events and listeners.
- `database/migrations/` — SQL migrations.
- `resources/js/pages/` — Inertia React page components.
- `tests/` — Feature and direct component tests (`#[laravel::test]`).

## Commands

- Run tests: `cargo test` (filter by name, e.g. `cargo test posts`)
- Run app commands: `laravel <command>` (e.g. `laravel route:list`, `laravel list`, `laravel migrate`), or `cargo run -- <command>` if the `laravel` CLI is not installed
- Lint Rust: `cargo clippy --all-targets`
- Format Rust: `cargo fmt`
- Typecheck frontend: `npm run types:check`
- Lint/format frontend: `npm run check` / `npm run check:fix`
- Build frontend assets: `npm run build` (or `npm run build:ssr` for SSR)

## Conventions

- Check the installed framework docs first. Never guess Laravel for Rust APIs from Laravel PHP or other Rust frameworks—use the `writing-laravel-rust-apps` skill to locate and read the exact Markdown docs for the installed `laravel-rust` version.
- Check sibling files before adding new code and match the application's existing patterns. Be disciplined about creating new folders—organize cleanly by domain, keep a model's factory and policy in the same file as the model, and group small sets of events or listeners together rather than splitting every type into its own file.
- Keep handlers lean and resource-oriented, using standard CRUD actions (`index`, `show`, `create`, `store`, `edit`, `update`, `destroy`). When an operation doesn't fit those verbs, create a focused sub-resource handler module rather than adding custom verb functions to an existing resource.
- Write expressive, direct, idiomatic Rust. Favor clear domain names, short cohesive functions, and shallow structure over layers of indirection (no speculative repositories or abstract wrappers). Use comments sparingly—only for a non-obvious *why*, never to narrate what the code does.
- Keep tests straightforward and focused on app behavior. Write HTTP feature tests (`app.get`, `app.post`, etc.) with subsystem fakes (`queue::fake`, `mail::fake`, etc.), and test jobs, listeners, and scheduled logic directly in their own test files. Verify changes with real tests rather than throwaway scripts, and do not test framework behavior itself.

## Skills

Load the relevant skill under `.agents/skills/` when working on these areas:

- `writing-laravel-rust-apps` — Locating version-matched framework docs, application structure, resource handlers, action functions, and Rust style.
- `database-and-models` — Models, typed queries, relationships, forward-only migrations, schema builder, and factories.
- `validation-and-input` — Typed request bodies (`Valid<T>`), query structs (`Query<T>`), authorization hooks, and custom rules.
- `auth-and-authorization` — Session/request authentication, auth pages, `#[policy]` structs, and permission checks.
- `queues-and-workflows` — Queued jobs, durable workflows, events, listeners, and scheduled tasks.
- `testing-laravel-rust-apps` — Writing feature tests, database/factory/seeder setup, faking subsystems, and testing jobs and scheduled code directly.
- `inertia-frontend` — Building Inertia v3 + React + TypeScript pages, forms, shared props, and Vite Plus assets.

## Architecture, Synchronization & Clean Code (SOLID)

- **End-to-End Synchronization:** Keep database migrations, Rust models, validation structs (`Valid<T>`), route definitions, Inertia props, and TypeScript types strictly synchronized. Never leave mismatched field names, stale types, or dead routes across backend and frontend.
- **Single Responsibility & Lean Modules (SRP):** Separate HTTP request/response handling (`src/http/handlers/`), domain/business logic (focused service/action functions), and persistence (`src/models/`). Keep functions short, cohesive, and single-purpose with shallow nesting and early returns.
- **Open/Closed & Extensibility (OCP):** Design domain rules (such as voter verification methods, election visibility, and plan limits) around explicit enums, traits, or data-driven mappings rather than scattered `if/else` chains.
- **Interface Segregation & Dependency Inversion (ISP / DIP):** Depend on narrow, focused traits/interfaces for external side effects (mailers, token generators, exporters) so business logic stays decoupled, testable, and easy to swap.
- **Clean Code Discipline:** Eliminate duplicated logic across handlers and React components by extracting shared helpers. Use explicit, domain-accurate naming, avoid `unwrap()`/`expect()` in request paths (return typed domain/HTTP errors), and keep frontend components modular with strict TypeScript types (no `any`).

## High-Level Security Standards (Voting SaaS)

- **Tenant & Role Isolation:** Enforce strict authorization (`#[policy]` and explicit ownership/tenant scoping) on every query, handler, and action. Never trust client-supplied `user_id`, `organization_id`, or role fields; derive identity and permissions from the authenticated session on the server.
- **Atomic & Cryptographic Voting Integrity:**
  - Generate voter tokens using a cryptographically secure RNG (`CSPRNG`), store only hashed tokens (or constant-time verified digests) in the database, and never log plaintext tokens.
  - Redeem tokens and record votes inside an **atomic database transaction** (`UPDATE ... WHERE used_at IS NULL` or row-level locking) to prevent race conditions and double-voting.
  - Enforce election time windows (`starts_at` / `ends_at`) and status checks on the server for every vote submission.
- **Input Validation & Injection Prevention:** Validate and sanitize all inputs via `Valid<T>`/`Query<T>` on the backend. Never interpolate user input into raw SQL; always use parameterized queries/ORM builders.
- **Web & Transport Security:** Enforce CSRF protection, secure `HttpOnly`/`SameSite` session cookies, strict CORS, rate limiting on token verification/voting/auth endpoints, and XSS-safe rendering in React (no `dangerouslySetInnerHTML` with untrusted content).
- **Privacy, Secrets & Auditability:** Never expose `.env` secrets, private keys, or sensitive voter data in Inertia props, API responses, or logs. Record immutable audit trails (timestamp, action, hashed IP/actor) for critical election and vote events while preserving ballot secrecy where required.

## Pre-Completion Verification

Before concluding any implementation task, verify all layers are synchronized and passing:
- `cargo clippy --all-targets` and `cargo test`
- `npm run types:check` and `npm run check`
