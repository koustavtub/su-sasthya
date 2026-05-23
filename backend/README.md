# Hospital Backend

Production-oriented Rust backend scaffold for hospital operations with Axum, PostgreSQL, Redis, OpenAPI, and Keycloak.

## Included modules

- Patient registration and patient data management
- Lab report management
- Doctor roster management
- Staff attendance management
- Live bed count and bed assignment
- Patient notification service hooks
- OPD online appointment booking
- OPD offline ticketing with QR/token-ready payloads
- OT management

## Stack

- Axum 0.8
- SQLx + PostgreSQL
- Redis
- Utoipa / Swagger UI
- Keycloak via OIDC JWT validation

## Quick start

1. Copy `.env.example` to `.env`
2. Start infra: `docker compose up -d`
3. Install SQLx CLI (once): `cargo install sqlx-cli --no-default-features --features postgres`
4. Run migrations: `sqlx migrate run`
5. Start API: `cargo run`
6. Open docs: `http://localhost:8080/docs`

## Notes

- This is a production-grade scaffold, not a finished HIS product.
- It includes schema, route layout, auth hooks, validation, and service boundaries to accelerate full implementation.
- Bed counts are derived from assignment state, which avoids mutable counter drift.
- Set `AUTH_DISABLED=true` in `.env` for local development without Keycloak. **Never use this in production.**

## Development

```bash
# Format and lint
cargo fmt
cargo clippy --all-targets -- -D warnings

# Run tests
cargo test
```

## Keycloak (optional for local auth testing)

Admin console: `http://localhost:8081/admin` — login with `admin` / `admin` (master realm).

App login uses realm `hospital` on the same server. Seeded users match their role name for both username and password (e.g. `doctor` / `doctor`).

1. Set `AUTH_DISABLED=false` in `.env`
2. Obtain a token — run `make token` (defaults to `doctor`) or `make token ROLE=nurse`
3. Use `Authorization: Bearer <token>` in API requests or Swagger UI Authorize

Realm roles include `super_admin`, `hospital_admin`, `doctor`, `nurse`, `receptionist`, `front_desk_registrar`, `lab_tech`, `ot_manager`, `break_glass_user`, and others defined in [`keycloak/realm-hospital.json`](keycloak/realm-hospital.json).

If the Keycloak UI shows **"Something went wrong"**, or logins fail with missing users/clients, reset the dev instance (Keycloak uses an ephemeral in-container database):

```bash
make keycloak-reset
```

## SQLx offline queries (optional)

For compile-time query checking in CI:

```bash
export DATABASE_URL=postgres://hospital:hospital@localhost:5432/hospital
cargo sqlx prepare
```
