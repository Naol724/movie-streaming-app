# VYORA — Discover. Explore. Experience.

A production-quality, full-stack movie discovery and entertainment platform. VYORA allows users to discover movies and TV shows, watch official trailers, build personal watchlists, rate and review titles, and receive personalized recommendations.

---

## Tech Stack

| Layer    | Technology                                                     |
|----------|----------------------------------------------------------------|
| Frontend | React 19, Vite 6, Tailwind CSS v4, React Router v7, TanStack Query v5 |
| Backend  | Node.js, Express 5, Mongoose 8, MongoDB Atlas                  |
| Auth     | JWT (HTTP-only cookies), bcryptjs                              |
| External | TMDB API (movie metadata + trailers)                           |
| Icons    | Lucide React                                                   |

---

## Project Structure

```
vyora/
├── client/           # Frontend (Vite + React)
│   ├── src/
│   │   ├── components/     # Shared UI components
│   │   ├── context/        # AppContext (UI + local state)
│   │   ├── features/       # Feature modules (auth, movies, watchlist)
│   │   ├── pages/          # Route-level pages
│   │   ├── services/       # API client (api.js)
│   │   ├── styles/         # globals.css (Tailwind + design tokens)
│   │   └── utils/          # TMDB helpers, axios client
│   └── vite.config.js
│
├── server/           # Backend (Express + MongoDB)
│   ├── src/
│   │   ├── config/         # env.js, database.js
│   │   ├── middleware/      # auth, error handling, rate limiting
│   │   ├── models/          # 11 Mongoose models
│   │   ├── modules/         # Feature modules (auth, movies, watchlist, …)
│   │   └── utils/           # logger, apiResponse helpers
│   └── package.json
│
└── package.json      # Root — monorepo scripts
```

---

## Quick Start

### 1. Prerequisites

- Node.js 18+
- npm 9+
- A [TMDB API key](https://www.themoviedb.org/settings/api)
- A MongoDB Atlas cluster (or local MongoDB instance)

### 2. Clone and install

```bash
git clone <your-repo-url>
cd vyora
npm install          # installs root concurrently
npm install --prefix client
npm install --prefix server
```

### 3. Configure environment variables

**Server** — copy and fill in:
```bash
cp server/.env.example server/.env
```

Required variables:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/vyora
JWT_SECRET=<64+ character random string>
JWT_REFRESH_SECRET=<different 64+ character random string>
TMDB_API_KEY=<your TMDB API key>
CLIENT_ORIGIN=http://localhost:3000
```

**Client** — copy and fill in (optional for development):
```bash
cp client/.env.example client/.env
```

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

### 4. Run in development

```bash
# Start both frontend and backend:
npm run dev

# Or individually:
npm run dev:client   # http://localhost:3000
npm run dev:server   # http://localhost:5000
```

### 5. Production build

```bash
npm run build        # builds client/dist/
```

---

## API Reference

Base URL: `/api/v1`

### Auth
| Method | Path                        | Description          |
|--------|-----------------------------|----------------------|
| POST   | /auth/register              | Create account       |
| POST   | /auth/login                 | Login                |
| POST   | /auth/logout                | Logout               |
| GET    | /auth/me                    | Current user         |
| POST   | /auth/change-password       | Change password      |
| POST   | /auth/refresh               | Refresh access token |

### Movies (TMDB Proxy)
| Method | Path                            | Description          |
|--------|---------------------------------|----------------------|
| GET    | /movies/trending                | Trending titles      |
| GET    | /movies/popular                 | Popular movies       |
| GET    | /movies/top-rated               | Top-rated movies     |
| GET    | /movies/upcoming                | Upcoming releases    |
| GET    | /movies/:id                     | Movie / TV details   |
| GET    | /movies/:id/similar             | Similar titles       |
| GET    | /movies/:id/recommendations     | TMDB recommendations |

### Search
| Method | Path        | Description                    |
|--------|-------------|--------------------------------|
| GET    | /search     | Search movies + TV (`?query=`) |

### Watchlist (Auth required)
| Method | Path                    | Description          |
|--------|-------------------------|----------------------|
| GET    | /watchlist              | Get watchlist        |
| POST   | /watchlist              | Add to watchlist     |
| PATCH  | /watchlist/:tmdbId      | Update status        |
| DELETE | /watchlist/:tmdbId      | Remove from watchlist|

### Favorites, Reviews, Ratings
Similar CRUD patterns — see `server/src/modules/`.

### Admin (ADMIN role required)
| Method | Path                    | Description          |
|--------|-------------------------|----------------------|
| GET    | /admin/analytics        | Platform stats       |
| GET    | /admin/users            | User management      |
| PATCH  | /admin/reviews/:id      | Moderate review      |
| GET    | /admin/reports          | View reports         |

---

## Testing

The project ships with 48 automated tests (all passing):

```bash
# Server — 31 tests (unit + integration against MongoDB)
npm test --prefix server

# Client — 17 unit tests (TMDB helpers, pure functions)
npm test --prefix client
```

**Server tests cover:**
- Auth: validation (422), registration + cookie issuance, duplicate rejection (409),
  wrong password (401), login, `/auth/me` with and without a session, `/health`
- Watchlist: auth guard, validation, add, idempotency (unique index), list, remove, 404
- Favorites: add, status check, remove
- Recommendation engine: merge/dedupe/exclusion logic (pure functions)
- API response helpers and error factory

**Client tests cover:** `mediaTypeOf`, `titleOf`, `yearOf`, `posterUrl`,
`compactTitle`, `pickTrailer` — the pure helpers used across the whole UI.

**CI:** `.github/workflows/ci.yml` runs both suites on every push/PR
(server tests run against a MongoDB service container; the client is also
production-built and the bundle uploaded as an artifact). Add your TMDB key
as the `TMDB_API_KEY` repository secret for full coverage.

---

## Deployment

### Frontend — Vercel

1. Connect your GitHub repo to Vercel.
2. Set **Root Directory** to `client`.
3. Set **Build Command** to `node node_modules/vite/bin/vite.js build`.
4. Set **Output Directory** to `dist`.
5. Add environment variable: `VITE_API_BASE_URL=https://your-api.onrender.com/api/v1`
6. Add `client/public/_redirects`:
   ```
   /*  /index.html  200
   ```

### Backend — Render

1. Create a new **Web Service** pointing to the `server/` directory.
2. Build command: `npm install`
3. Start command: `node src/index.js`
4. Add all required environment variables from `server/.env.example`.
5. Set `NODE_ENV=production`.

### Database — MongoDB Atlas

1. Create a free M0 cluster at [atlas.mongodb.com](https://atlas.mongodb.com).
2. Create a database user with read/write permissions.
3. Whitelist `0.0.0.0/0` (or your server IP) in Network Access.
4. Copy the connection string into `MONGODB_URI`.

---

## Security Notes

- Passwords are hashed with bcryptjs (12 rounds).
- JWTs are stored in HTTP-only, Secure, SameSite cookies — never in localStorage.
- All private API routes require a valid JWT.
- Admin routes additionally require the `ADMIN` role (server-side check).
- Rate limiting: 200 req/15 min globally, 15 req/15 min on auth endpoints.
- TMDB API key is server-side only — never exposed to the client bundle.
- Input validation on all POST/PATCH endpoints via `express-validator`.

---

## TMDB Attribution

This product uses the TMDB API but is not endorsed or certified by TMDB.

![TMDB Logo](https://www.themoviedb.org/assets/2/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg)

---

## License

MIT
