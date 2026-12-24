# Development guide

## Ways to run the app

| Command | What it does |
| --- | --- |
| `npm run dev:reader` | Full app with its Node API. Needs the imported texts in `data-local/generated`. |
| `npm run dev` | Interface without the API or any religious text. Only open pages such as About and Sources work; reading pages lead to the sign-in screen. |
| `npm run build:server`, then `npm start` | Production build served by Node. |
| `npm run build:cloud` | Build used by the live Vercel site. See the [deployment guide](VERCEL-DEPLOYMENT.md). |
| `npm run build:pages` | Static reading edition without accounts. It is not published; the GitHub Pages address only forwards to the live app. |

Google sign-in is on by default. To read locally without it, start with `RIYAD_REQUIRE_GOOGLE=0`. Never use that setting on a public site.

For accounts, email, Google sign-in and the owner dashboard, copy `server/.env.example` to `server/.env.local` and follow the [accounts guide](ACCOUNTS-AND-REMINDERS.md).

## Checks

| Command | What it covers |
| --- | --- |
| `npm run typecheck` | TypeScript |
| `npm run lint` | Imports between feature folders |
| `npm test` | Unit and component tests |
| `npm run test:backend` | API, access rules, scheduler and Quran scripts |
| `npm run test:ssr` | Server-rendered pages. Run `npm run build:server` first. |
| `npm run test:pages` | Static edition. Run `npm run build:pages` first. |
| `npm run test:e2e` | Browser tests. Playwright needs its browser once: `npx playwright install chromium`. |
| `npm run test:postgres` | Postgres storage. Needs the private database settings in `.env.production.local` and works in its own test schema. |

The browser tests start their own copy of the app on port 5188. They turn sign-in off, ignore `server/.env.local` and keep test accounts in `backend-test-data`, which Git ignores.

## More

- [Architecture](architecture.md)
- [Languages and collections](language-and-collections.md)
- [Interface standards](../DESIGN_STANDARDS.md)
- [0.3.0 release notes](RELEASE-0.3.0.md)
