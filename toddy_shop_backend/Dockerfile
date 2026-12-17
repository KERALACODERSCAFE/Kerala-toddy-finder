FROM python:3.12-slim

# Install uv (Fast Python package manager)
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

# Environment variables
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_PROJECT_ENVIRONMENT=/opt/venv \
    PATH="/opt/venv/bin:$PATH"

WORKDIR /app

# Install dependencies first (to cache the layer)
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen

# Copy the rest of the application code
COPY . .

# WhiteNoise serves hashed static files from STATIC_ROOT; without this the admin
# returns 500 when DEBUG is off.
RUN python manage.py collectstatic --no-input

# Expose port
EXPOSE 8000

# Default command (will be overridden by docker-compose for local dev)
CMD ["uv", "run", "gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "4"]
