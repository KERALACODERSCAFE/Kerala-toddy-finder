# Toddy Shop Finder: Backend

Django + Django REST Framework API, managed with [uv](https://docs.astral.sh/uv/).

## Setup

```bash
cd toddy_shop_backend
cp .env.example .env              # defaults work for local development
uv sync                           # creates .venv and installs dependencies
uv run python manage.py migrate   # creates tables and the 14 districts
uv run python manage.py seed_demo # optional: fictional demo shops
uv run python manage.py createsuperuser
uv run python manage.py runserver
```

- API: http://localhost:8000/api/v1/
- API docs: http://localhost:8000/api/v1/docs/
- Admin (data entry and review moderation): http://localhost:8000/admin/

Without `DATABASE_URL` the API uses SQLite. Set it to a Postgres URL to use Postgres; docker-compose does this for you.

## Checks

```bash
uv run pytest -q                                   # tests
uvx ruff@0.8.4 check . && uvx ruff@0.8.4 format .  # lint and format
uv run python manage.py makemigrations --check     # no missing migrations
```

After changing a serializer, view or URL, regenerate the API contract and commit it:

```bash
uv run python manage.py spectacular --validate --fail-on-warn --file openapi.yaml
```

## Configuration

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `DEBUG` | `False` | Development mode; also serves uploaded media |
| `SECRET_KEY` | random per process | Set a fixed value in every deployed environment |
| `ALLOWED_HOSTS` | `localhost,127.0.0.1` | Hostnames the API answers to |
| `DATABASE_URL` | SQLite file | e.g. `postgres://user:pass@host:5432/db` |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:3000` | Frontend origins allowed to call the API |
| `CSRF_TRUSTED_ORIGINS` | empty | Needed for the admin behind HTTPS on another host |
| `REVIEW_SUBMIT_RATE` | `5/hour` | Review submissions allowed per client IP |
| `NUM_PROXIES` | unset | Reverse proxies in front of the app, so throttling sees the real IP |
| `LOG_LEVEL` | `INFO` | Root log level |

## Dependencies

```bash
uv add <package>          # runtime dependency
uv add --dev <package>    # development-only dependency
uv remove <package>
```

Commit both `pyproject.toml` and `uv.lock`.
