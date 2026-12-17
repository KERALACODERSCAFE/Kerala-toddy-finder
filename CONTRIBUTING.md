# Contributing to Kerala Toddy Finder

Thank you for your interest in contributing to the Kerala Toddy Finder project! We welcome contributions from everyone. Below are guidelines to help you get started.

## Requirements
- **Python** 3.12 or higher (`requires-python` in `toddy_shop_backend/pyproject.toml`)
- **Django** 6.0 or higher (declared in `pyproject.toml`; `uv.lock` pins exact versions)
- **Node.js** 20.9 or higher (Next.js 16 engine requirement)
- **npm** 9 or higher recommended (typical for current Node 20+ installs)

## Setup Instructions

Follow the [Development Setup](README.md#development-setup) in the README. In short:

```bash
make backend    # API on http://localhost:8000 with demo data
make frontend   # website on http://localhost:3000
```

Backend details (configuration, checks, dependencies) are in [toddy_shop_backend/README.md](toddy_shop_backend/README.md).

## Code Standards
- **Python**: [ruff](https://docs.astral.sh/ruff/) handles linting and formatting. Install the hooks with `uv tool run pre-commit install` so they run on every commit.
- **TypeScript**: `npx eslint . --max-warnings 0` must pass in `toddy_shop_frontend`.
- **Tests**: add or update a test with every backend change. Run `make test` before opening a pull request; CI runs the same checks.
- **API changes**: run `make schema` and commit `openapi.yaml`, then update `toddy_shop_frontend/src/lib/api/types.ts` to match.
- **Commits**: use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `chore:`, `docs:`, `test:`), one logical change per commit.

## Dependency Management & Dependabot
To ensure our dependencies remain secure and up to date, this project utilizes **Dependabot**.
- **Automated Updates**: Dependabot runs weekly to check for updates in `github-actions`, `toddy_shop_backend` (Python/uv), and `toddy_shop_frontend` (Node/npm).
- **Grouped Pull Requests**: To minimize PR noise, Dependabot is configured to group updates by ecosystem (e.g., all frontend dependencies will be bundled into a single PR).
- **Review Process**: When reviewing Dependabot PRs, please ensure that CI checks pass and there are no breaking changes before merging.

## Pull Request Process
1. Fork the repository.
2. Create a new feature branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. Make your changes and commit them:
   ```bash
   git commit -m "Add your message here"
   ```
4. Push to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```
5. Create a pull request to the main repository.

## Code of Conduct
Please adhere to our [Code of Conduct](https://github.com/KERALACODERSCAFE/Kerala-toddy-finder/blob/main/CODE_OF_CONDUCT.md) in all interactions. Treat everyone with respect and contribute to a positive community.

---

We look forward to your contributions!
