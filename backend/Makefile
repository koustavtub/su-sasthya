.DEFAULT_GOAL := help

SHELL := /bin/bash
COMPOSE := docker compose
CARGO := cargo
SQLX := sqlx

-include .env
export

.PHONY: help setup up down restart logs ps wait-db migrate migrate-revert migrate-add \
        run dev stop build test fmt clippy check sqlx-install sqlx-prepare clean \
        db-shell redis-cli health docs token keycloak-reset keycloak-sync seed

help: ## Show available targets
	@awk 'BEGIN {FS = ":.*## "}; /^[a-zA-Z0-9_-]+:.*## / {printf "\033[36m%-18s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

setup: ## Copy .env.example to .env if missing
	@if [ ! -f .env ]; then cp .env.example .env && echo "Created .env"; else echo ".env already exists"; fi

up: setup ## Start postgres, redis, and keycloak
	$(COMPOSE) up -d
	@$(MAKE) wait-db
	@$(MAKE) keycloak-sync
	@echo "Infra ready."

down: ## Stop containers
	$(COMPOSE) down

restart: down up ## Restart containers

logs: ## Tail docker compose logs
	$(COMPOSE) logs -f

ps: ## Show container status
	$(COMPOSE) ps

wait-db: ## Wait until postgres accepts connections
	@echo "Waiting for postgres..."
	@for i in {1..30}; do \
		if $(COMPOSE) exec -T postgres pg_isready -U hospital -d hospital >/dev/null 2>&1; then \
			echo "Postgres is ready."; \
			exit 0; \
		fi; \
		sleep 1; \
	done; \
	echo "Postgres did not become ready in time." >&2; \
	exit 1

migrate: setup up ## Run database migrations
	$(SQLX) migrate run

migrate-revert: ## Revert the last migration
	$(SQLX) migrate revert

migrate-add: ## Create a new migration (usage: make migrate-add name=add_foo)
	@test -n "$(name)" || (echo "Usage: make migrate-add name=your_migration_name" >&2 && exit 1)
	$(SQLX) migrate add $(name)

build: ## Build the API binary
	$(CARGO) build

run: setup ## Run the API locally (expects infra + migrations)
	$(CARGO) run

seed: setup up migrate ## Populate reference/lookup tables (hospitals, degrees, lab tests, etc.)
	@echo "Seeding reference data..."
	@$(COMPOSE) exec -T postgres psql -U hospital -d hospital < seeds/001_reference_data.sql
	@echo "Seed complete."

dev: setup up migrate seed run ## Full local dev loop: infra, migrate, seed, run

stop: ## Stop a local API process bound to PORT (default 8080)
	@port=$${PORT:-8080}; \
	pids=$$(lsof -ti tcp:$$port 2>/dev/null || true); \
	if [ -z "$$pids" ]; then \
		echo "No process listening on port $$port."; \
	else \
		echo "Stopping process(es) on port $$port: $$pids"; \
		kill $$pids; \
	fi

test: ## Run tests
	$(CARGO) test

fmt: ## Format code
	$(CARGO) fmt

clippy: ## Lint with clippy (warnings as errors)
	$(CARGO) clippy --all-targets -- -D warnings

check: fmt clippy test ## Format, lint, and test

sqlx-install: ## Install sqlx-cli for postgres
	$(CARGO) install sqlx-cli --no-default-features --features postgres

sqlx-prepare: setup up migrate ## Generate sqlx query metadata for offline builds
	$(CARGO) sqlx prepare

clean: ## Remove build artifacts
	$(CARGO) clean

db-shell: up ## Open a psql shell
	$(COMPOSE) exec postgres psql -U hospital -d hospital

redis-cli: up ## Open a redis-cli session
	$(COMPOSE) exec redis redis-cli

health: ## Hit the local health endpoint
	@curl -fsS http://localhost:$${PORT:-8080}/health | python3 -m json.tool

docs: ## Open Swagger UI in the default browser (macOS)
	@open "http://localhost:$${PORT:-8080}/docs" 2>/dev/null || xdg-open "http://localhost:$${PORT:-8080}/docs" 2>/dev/null || echo "Open http://localhost:$${PORT:-8080}/docs"

token: ## Fetch a Keycloak dev token (default ROLE=doctor → doctor/doctor; any role name works)
	@role=$${ROLE:-doctor}; \
	curl -fsS -X POST "http://localhost:8081/realms/hospital/protocol/openid-connect/token" \
		-d "client_id=hospital-api" \
		-d "username=$$role" \
		-d "password=$$role" \
		-d "grant_type=password" \
	| python3 -c 'import json,sys; print(json.load(sys.stdin)["access_token"])'

keycloak-reset: ## Recreate keycloak container to reload realm import
	$(COMPOSE) rm -sf keycloak
	$(COMPOSE) up -d keycloak
	@$(MAKE) keycloak-sync

keycloak-sync: ## Ensure hospital-web client exists in Keycloak
	@bash keycloak/sync-clients.sh
