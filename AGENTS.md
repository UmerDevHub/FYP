# Vehicle 360: agent guide

Multi-branch car dealership system for AK Motors (final year project). npm workspaces, ES modules, plain JavaScript (no TypeScript), Node >= 24.

`client/` React 19 + Vite + React Router + TanStack Query + React Hook Form + Tailwind 4
`server/` Express 5 + Knex + PostgreSQL
`packages/shared/` `@v360/shared`: constants and Zod schemas used by both

## Save tokens: do not read

- `extras/` old design, screenshots and other unused things. Never read or edit unless asked.
- `node_modules/`, `package-lock.json`, `client/dist/`
- `uploads/`, `server/db/demo-uploads/`, `server/db/pictures/<car>/` (images; credits in `CREDITS.md`)

Search with a path (`client/src`, `server/src`, `packages/shared/src`), not from the root.
Comments mention `client/CLAUDE.md`, `docs/design.md` and `docs/progress.md`. These files do not exist; do not look for them.

## Commands (run from the root)

| Command                            | Does                                                                                      |
| ---------------------------------- | ----------------------------------------------------------------------------------------- |
| `npm run dev`                      | API on :3100 and web on :5173 (`/api` is proxied)                                         |
| `npm run lint`                     | ESLint                                                                                    |
| `npm run build`                    | Build the client                                                                          |
| `npm run format`                   | Prettier on the **whole repo**. To format your own change: `npx prettier --write <files>` |
| `npm run migrate` / `npm run seed` | Database                                                                                  |
| `npm run demo:reset`               | **Destroys all data** in the dev database, then seeds. Ask first                          |

There is no test suite. Check changes with `lint`, `build` and the running app.
Env: `server/.env` (see `server/.env.example`). Do not print or commit it.
Demo logins (password `Vehicle360demo`): `admin@`, `manager1@`, `staff1@`, `customer@` + `vehicle360.test`.
Deployed on Railway: `npm start` migrates, then Express also serves `client/dist`.

## Where things are

### Server (`server/src`)

- `app.js` mounts every router under `/api/...`
- `modules/<name>/<name>.routes.js` HTTP layer; `<name>.service.js` database and rules (small modules have routes only)
- `middleware/` `authenticate`, `requireRole`, `validate`, `errorHandler`, `uploadPhoto`, `rateLimit`
- `lib/` `ApiError`, `assertBranchAccess`, `changeStatus`, `activityLog`, `notify`, `mailer`, `files`, `inspectionPdf`, `tokens`
- `config/` `env.js`, `db.js`, `transitions.js` (allowed status changes)
- `../db/migrations/NNN_*.js`, `../db/seeds/`

### Client (`client/src`)

- `app/App.jsx` **all routes** and their role guards; `layouts.jsx`, `guards.jsx`, `SiteHeader.jsx`, `Footer.jsx`, `Workspace*.jsx`
- `features/<area>/` pages plus `*Hooks.js` (queries and mutations)
  - Customer: `public`, `auth`, `sell`, `appointments`, `favourites`, `account`, `report`
  - Staff: `dashboard`, `staff`, `vehicles`, `inspections`, `admin`
- `components/` `ui.jsx` (Button, Field, Select, Textarea, Badge), `feedback.jsx` (Dialog, Toast), `statusBadges.jsx`, `site/` (customer page parts), `staff/` (staff page parts: `PageHeader`, `Section`, `DataTable`, `StatusList`, `Toolbar`, `ViewTabs`, `MetricStrip`, `Menu`, `FormParts`, `IconTile`)
- `features/vehicles/stock.js` what "in stock", "awaiting readiness" and the counts mean; `app/workspaceMenus.js` the staff menu
- `lib/api.js` the only place that calls the API; `lib/format.js`

### Shared (`packages/shared/src`)

`constants.js` (roles, statuses, `LIMITS`), `schemas.js` plus `*Schemas.js`, `inspectionChecklist.js` (the 70 checks), `inspectionScore.js`, `ageing.js`, `carDiagram.js`.
A new file that is imported from outside the package needs an entry in `packages/shared/package.json` `exports`.

## Rules

- Roles: `customer`, `sales_staff`, `branch_manager`, `admin`. Use `ROLE.*` and the other constants; never retype the strings.
- Request flow: `authenticate` → `requireRole` → `validate(schema, 'body' | 'query' | 'params')` → service. Read input from `req.valid.*`, not `req.body`.
- Answers: `{ data }` or `{ data, meta }`. Errors: `throw new ApiError(status, message, details)`. Express 5 catches async errors, so no try/catch in routes.
- Branch data: check with `assertBranchAccess(user, branchId)`. The client guard is not enough.
- Status changes: only through `changeStatus(trx, ...)`, which checks `transitions.js` and writes history and the activity log.
- Database: write camelCase in services (`db.js` converts to snake_case and back). Migrations and seeds use real snake_case names.
- Schema changes: add a new migration; do not edit old ones.
- Unique constraint messages live in `middleware/errorHandler.js`.
- Client: pages call hooks, hooks call `api()`; never `fetch` in a page. The access token stays in memory, never `localStorage`.
- Validation: put the Zod schema in shared and use it on both sides.
- Signing in and creating an account is one popup, `features/auth/AuthModal.jsx`. Open it with `openAuth('login' | 'register')` from `useAuth()`; `/login` and `/register` only open it over the home page.
- "Continue with Google" is a disabled button (`GoogleButton.jsx`). Sign in is e-mail and password only.
- Route order matters: staff `/api/vehicles` routes are registered before the public ones.

## Styling

- Design tokens: `client/src/index.css` (`@theme`).
- Customer pages: scoped to `.site` (`app/site.css`). Staff pages: scoped to `.workspace` (`app/workspace.css`). Changing one must not change the other.
- Staff pages are white and grey; a colour always has a meaning and sits on small things only (badge, icon, bar). `data-tone` sets it: `pass` green = fine or done, `info` blue = work goes on, `warn` amber = look at this, `fail` red = problem, `brand` orange = waits for this person. Orange is also the main button. Staff icons: `@phosphor-icons/react` (filled in `IconTile` and for the open page); the customer site keeps `lucide-react`. Icons of records and steps: `components/staff/eventLooks.js`. Build the pages from `components/staff/`. Reasons and rules: `docs/staff-redesign.md`.
- Status is always shown as a word; colour only supports it. Tap targets at least 44 px on touch screens.

## Code style

- Prettier: single quotes, semicolons, width 100, LF. ESLint: `eqeqeq`, no unused vars.
- Simple, readable code (student project). Comments and user messages in plain English.
- Comment codes like `FR-BM-03` or `NFR-SC-06` are requirement IDs from the SRDS.
- Commit messages: one plain sentence, e.g. "Rebuild the customer website in the new design".
