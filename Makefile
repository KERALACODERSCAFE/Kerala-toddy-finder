.PHONY: help setup build up down restart logs migrate makemigrations shell collectstatic seed schema backend frontend test

help: ## Show this help message
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

setup: ## Initialize the project for local development (pre-commit, docker build, migrations)
	test -f toddy_shop_backend/.env || cp toddy_shop_backend/.env.example toddy_shop_backend/.env
	uv tool run pre-commit install
	docker compose up -d --build
	docker compose exec backend uv run python manage.py migrate
	docker compose exec backend uv run python manage.py collectstatic --no-input
	@echo "Setup complete! The API is running at http://localhost:8000"

build: ## Build the docker containers
	docker compose build

up: ## Start the containers in the background
	docker compose up -d

down: ## Stop and remove the containers
	docker compose down

restart: ## Restart the containers
	docker compose restart

logs: ## View the logs of the containers
	docker compose logs -f

migrate: ## Run Django database migrations
	docker compose exec backend uv run python manage.py migrate

makemigrations: ## Create new Django migrations
	docker compose exec backend uv run python manage.py makemigrations

shell: ## Open an interactive Django shell
	docker compose exec backend uv run python manage.py shell

collectstatic: ## Collect static files for production/WhiteNoise
	docker compose exec backend uv run python manage.py collectstatic --no-input

seed: ## Load fictional demo shops for local development
	docker compose exec backend uv run python manage.py seed_demo

schema: ## Regenerate the OpenAPI contract (toddy_shop_backend/openapi.yaml)
	cd toddy_shop_backend && uv run python manage.py spectacular --validate --fail-on-warn --file openapi.yaml

# --- Without Docker (SQLite) -------------------------------------------------

backend: ## Run the API locally on SQLite with demo data (no Docker)
	test -f toddy_shop_backend/.env || cp toddy_shop_backend/.env.example toddy_shop_backend/.env
	cd toddy_shop_backend && uv sync && uv run python manage.py migrate && uv run python manage.py seed_demo && uv run python manage.py runserver

frontend: ## Run the Next.js dev server against http://localhost:8000
	cd toddy_shop_frontend && npm install && npm run dev

test: ## Run backend tests and lint, and frontend lint
	cd toddy_shop_backend && uvx ruff@0.8.4 check . && uvx ruff@0.8.4 format --check . && uv run pytest -q
	cd toddy_shop_frontend && npx eslint . --max-warnings 0
