# Toddy Shop Finder

<div align="center">

Discover authentic Kerala toddy shop experiences where tradition meets taste.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE) [![GitHub Stars](https://img.shields.io/github/stars/KERALACODERSCAFE/Kerala-toddy-finder?style=social)](https://github.com/KERALACODERSCAFE/Kerala-toddy-finder) [![Next.js](https://img.shields.io/badge/Next.js-16.2.4-black?style=flat-square&logo=next.js)](https://nextjs.org/) [![Django](https://img.shields.io/badge/Django-%E2%89%A56.0.4-092E20?style=flat-square&logo=django)](https://www.djangoproject.com/) [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=flat-square&logo=postgresql)](https://www.postgresql.org/)

<p align="center">
  <a href="https://github.com/keralacoderscafe/kerala-toddy-finder/graphs/contributors">
    <img src="https://contrib.rocks/image?repo=keralacoderscafe/kerala-toddy-finder&columns=24" width="600" alt="Contributors Row"/>
  </a>
</p>

---

</div>

## Introduction
Toddy Shop Finder is a centralized, community-driven discovery platform for authentic Kerala toddy shops. It helps locals and tourists discover establishments rated by food quality, hygiene standards, and overall experience.

---

## Key Features

**Available now (v1)**

*   **Shop discovery by district:** Browse every listed shop on a map or by district, and search by name or place.
*   **Shop pages:** Menu with prices, weekly opening hours with a live "Open now" status, amenities, photos and location.
*   **Hygiene indicator:** Shops checked by the team carry a "Hygiene Verified" badge.
*   **Moderated reviews:** Visitors leave a 1–5 star review without signing up; it is published after a moderator approves it.
*   **Admin for data entry:** Staff add shops, menus, hours and photos, and moderate reviews, in the Django admin.

**On the roadmap:** user accounts and favorites, review photos, "near me" search, shop-owner accounts and the community hub. See the [open issues](https://github.com/KERALACODERSCAFE/Kerala-toddy-finder/issues) to help build them.

---

## Tech Stack

```mermaid
graph LR
    subgraph Frontend [Client Layer]
        A[Next.js 16.2.4]
        B[Tailwind CSS]
    end
    subgraph Backend [API/Server Layer]
        C["Django >=6.0.4"]
        D[Django REST Framework]
    end
    subgraph Database [Storage Layer]
        E[PostgreSQL 16]
    end

    Frontend -->|REST APIs| Backend
    Backend -->|Database Queries| Database

    style A fill:#1e5631,stroke:#003e1c,stroke-width:2px,color:#fff
    style B fill:#1e5631,stroke:#003e1c,stroke-width:2px,color:#fff
    style C fill:#ffb148,stroke:#855300,stroke-width:2px,color:#000
    style D fill:#ffb148,stroke:#855300,stroke-width:2px,color:#000
    style E fill:#336791,stroke:#204060,stroke-width:2px,color:#fff
```

---

## Development Setup

**Requirements:** Python 3.12+, [uv](https://docs.astral.sh/uv/getting-started/installation/), Node.js 20.9+ and npm. Docker is optional.

### Quick start (no Docker)

Run each command in its own terminal from the repository root:

```bash
make backend    # API on http://localhost:8000 (SQLite, with fictional demo shops)
make frontend   # Website on http://localhost:3000
```

Create an admin account to enter data and moderate reviews at http://localhost:8000/admin/:

```bash
cd toddy_shop_backend && uv run python manage.py createsuperuser
```

### With Docker (PostgreSQL)

```bash
make setup      # builds images, starts Postgres and the API, runs migrations
make seed       # optional: load the demo shops
```

### Useful commands

| Command | What it does |
| :--- | :--- |
| `make test` | Lint and test the backend, lint the frontend (the same checks as CI) |
| `make schema` | Regenerate `toddy_shop_backend/openapi.yaml` after changing the API |
| `make help` | List every target |

API documentation is served at http://localhost:8000/api/v1/docs/.

---

## Codebase Navigation

The project is split into separate frontend and backend codebases.

### Frontend (Next.js 16 + Tailwind CSS)

```bash
toddy_shop_frontend/src/
├── app/                      # App Router pages
│   ├── page.tsx              # Home: hero, district explorer, featured shops
│   ├── explore/              # Full-screen map with search and filters
│   └── shops/[slug]/         # Shop page: menu, hours, reviews, review form
├── features/                 # UI grouped by feature (home, explore, shops)
├── components/layout/        # Navbar and footer
└── lib/
    ├── api/                  # Typed API client and types (mirror openapi.yaml)
    └── format.ts             # Rating, price, time and menu helpers
```

Set `NEXT_PUBLIC_API_URL` (see `toddy_shop_frontend/.env.example`) to point the site at a different API.

| Route | Page | Data |
| :--- | :--- | :--- |
| `/` | Home | Districts with shop counts, top-rated shops |
| `/explore` | Map explorer | All published shops; filters by rating, district and hygiene. `?district=<slug>` preselects a district |
| `/shops/[slug]` | Shop page | Shop detail and approved reviews; visitors can submit a review |

### Design System

The frontend is styled under the Tactile Minimalism design language:

```mermaid
graph LR
    P[Primary Green<br>#003e1c / #1e5631] --- A[Accent Ochre<br>#ffb148 / #855300] --- S[Surface Cream<br>#fdf6e3] --- H[Heading Font<br>Cormorant Garamond] --- B[Body Font<br>Nunito] --- I[Icons<br>Material Symbols]

    linkStyle 0,1,2,3,4 stroke-width:0px;

    style P fill:#1e5631,stroke:#003e1c,stroke-width:2px,color:#fff
    style A fill:#ffb148,stroke:#855300,stroke-width:2px,color:#000
    style S fill:#fdf6e3,stroke:#d4cbaf,stroke-width:2px,color:#000
    style H fill:#fff,stroke:#333,stroke-dasharray: 5 5,color:#000
    style B fill:#fff,stroke:#333,stroke-dasharray: 5 5,color:#000
    style I fill:#fff,stroke:#333,stroke-dasharray: 5 5,color:#000
```

<table width="100%">
  <thead>
    <tr>
      <th align="left" width="20%">Token</th>
      <th align="left" width="30%">Hex Value</th>
      <th align="left" width="50%">Role</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Primary</b></td>
      <td><code>#003e1c</code> / <code>#1e5631</code></td>
      <td>Deep Forest Green: Used as the dominant brand color across the entire application interface to establish an organic and editorial tone.</td>
    </tr>
    <tr>
      <td><b>Accent</b></td>
      <td><code>#ffb148</code> / <code>#855300</code></td>
      <td>Warm Ochre: Applied selectively for call-to-action buttons, interactive links, highlights, and emphasis elements to guide the user's attention.</td>
    </tr>
    <tr>
      <td><b>Surface</b></td>
      <td><code>#fdf6e3</code></td>
      <td>Earthy Cream: Serves as the primary backdrop color, creating a warm, readable, tactile contrast that feels soft on the eyes.</td>
    </tr>
    <tr>
      <td><b>Heading Font</b></td>
      <td>Cormorant Garamond</td>
      <td>Cormorant Garamond: A sophisticated serif typeface chosen to convey editorial elegance, heritage, and regional tradition in all major headers.</td>
    </tr>
    <tr>
      <td><b>Body Font</b></td>
      <td>Nunito</td>
      <td>Nunito: A modern, friendly rounded sans-serif typeface used for body copy, providing excellent legibility and clean structure.</td>
    </tr>
    <tr>
      <td><b>Icons</b></td>
      <td>Material Symbols Outlined</td>
      <td>Material Symbols Outlined: A clean, customizable outlined icon system ensuring consistent visual weight and modern user interface indicators.</td>
    </tr>
  </tbody>
</table>

---

## Backend Architecture (Django + Django REST Framework + PostgreSQL)

```bash
toddy_shop_backend/
├── config/        # Settings (all from environment variables), URLs, WSGI/ASGI
├── accounts/      # Admin-only custom User model
├── shops/         # District, Shop, MenuItem, ShopPhoto, OpeningHours; list/detail API
├── reviews/       # Review model, moderation, rating service; review API
└── openapi.yaml   # Generated API contract, checked in CI
```

| Model | Purpose |
| :--- | :--- |
| `District` | Kerala's 14 districts, created by a data migration |
| `Shop` | A toddy shop in one district. Hidden until `is_published`. Caches `rating_avg` and `review_count` |
| `MenuItem` | Menu entry with a fixed category (toddy, seafood, meat, sides, other) and optional price |
| `ShopPhoto` | Shop photo; at most one cover photo per shop |
| `OpeningHours` | One opening window per row; a day with no rows is closed |
| `Review` | Anonymous 1–5 star review. `pending` until a moderator approves it |
| `User` | Staff accounts for the Django admin; there are no public accounts yet |

### API (`/api/v1/`)

| Endpoint | Description |
| :--- | :--- |
| `GET /districts/` | All districts with published shop counts |
| `GET /shops/` | Published shops. `?district=`, `?search=`, `?hygiene_verified=`, `?ordering=`, `?page_size=` (max 100) |
| `GET /shops/{slug}/` | Shop with photos, opening hours and menu |
| `GET /shops/{slug}/reviews/` | Approved reviews |
| `POST /shops/{slug}/reviews/` | Submit a review for moderation (rate-limited per IP) |

### Development Rules

*   **The API contract is `openapi.yaml`.** Run `make schema` after any API change and commit the result; CI fails if it is out of date. Update `toddy_shop_frontend/src/lib/api/types.ts` to match.
*   **Keep views thin.** Put logic that writes more than one model in a `services.py` (see `reviews/services.py`).
*   **Add a test with every endpoint or service change.** Tests live next to the code in `tests.py` and run with `pytest`.
*   **Commit migrations with model changes.** CI fails on missing migrations.
*   **Configuration comes from environment variables** (see `toddy_shop_backend/.env.example`), never hardcoded.

---

## Project Vision & Context

### Project Vision
To become the most trusted platform for discovering authentic toddy shop experiences in Kerala.

### Project Objectives
*   **Discover:** Help users locate the best toddy shops.
*   **Standards:** Promote hygiene and food quality standards.
*   **Local Economy:** Support local businesses and culinary artisans.
*   **Tourism:** Enhance cultural tourism by showcasing local culinary heritage.
*   **Insights:** Provide user-driven ratings and reviews.

---

## Contributing

We welcome all contributors. Thank you for helping us preserve Kerala's culture and support local culinary businesses.

```mermaid
graph LR
    A[1. Fork & Clone Repo] --> B[2. Create Feature Branch]
    B --> C[3. Pick/Claim an Issue]
    C --> D[4. Code & Commit]
    D --> E[5. Push to Fork]
    E --> F[6. Open Pull Request]
    F --> G[7. Code Review & Merge]

    style A fill:#1e5631,stroke:#003e1c,stroke-width:2px,color:#fff
    style B fill:#1e5631,stroke:#003e1c,stroke-width:2px,color:#fff
    style C fill:#1e5631,stroke:#003e1c,stroke-width:2px,color:#fff
    style D fill:#1e5631,stroke:#003e1c,stroke-width:2px,color:#fff
    style E fill:#1e5631,stroke:#003e1c,stroke-width:2px,color:#fff
    style F fill:#ffb148,stroke:#855300,stroke-width:2px,color:#000
    style G fill:#ffb148,stroke:#855300,stroke-width:2px,color:#000
```

### Steps to Contribute

| Step | Action | Command / Description |
| :---: | :--- | :--- |
| **1** | **Fork** | Fork the main repository to your GitHub account to create your personal copy. |
| **2** | **Clone** | Clone your fork locally using: `git clone https://github.com/YOUR_USERNAME/Kerala-toddy-finder.git` |
| **3** | **Branch** | Create a new descriptive working branch: `git checkout -b feature/your-feature-name` |
| **4** | **Claim** | Pick an active open issue to work on, or open a new one to discuss your proposed changes. |
| **5** | **Commit** | Write clean code and commit changes using Conventional Commits: `git commit -m "feat: description"` |
| **6** | **Push** | Push your completed branch to your remote GitHub fork: `git push origin feature/your-feature-name` |
| **7** | **PR** | Open a Pull Request targeting the main branch of `KERALACODERSCAFE/Kerala-toddy-finder` for review. |

For detailed developer environment setups, database seeding, and guidelines, refer to [CONTRIBUTING.md](CONTRIBUTING.md).

---

## Future Scope & Vision Beyond Code

### Future Scope
*   **Mobile App Integration:** Dedicated iOS & Android apps for seamless on-the-go discovery.
*   **Advanced Filters:** Filter by specific dishes, live music, or family-friendly setups.
*   **AI Recommendation Engine:** Get suggestions based on taste profiles and dining history.
*   **Eco-Tourism Routes:** Curated culinary tour maps across scenic waterways and backwaters.

### Vision Beyond Code
> This project is about preserving Kerala's rich culinary heritage, supporting local businesses, and delivering authentic experiences to people across the globe.

---

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

## Star History

Track our growth and support the project by leaving a star!

<p align="center">
  <a href="https://www.star-history.com/#KERALACODERSCAFE/Kerala-toddy-finder&Date">
    <img src="https://api.star-history.com/svg?repos=KERALACODERSCAFE/Kerala-toddy-finder&type=Date" width="600" alt="Star History Graph" style="max-width: 100%; border-radius: 8px;" />
  </a>
</p>

---

## Acknowledgements

Thanks to all contributors building this platform together. Let's make discovering Kerala's culture accessible to all.
