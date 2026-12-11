# Vehicle 360

Vehicle 360 is a multi-branch car dealership management system for AK Motors, built with a React frontend, Node.js/Express API, PostgreSQL database, and shared validation package.

## Implemented Features

- **Public Car Listings & Favourites**: Browse and filter available vehicles, view vehicle details and inspection summaries, and save favourite cars.
- **Authentication & Accounts**: User registration, login, JWT access and cookie-based refresh tokens, password reset flow, and account/profile management with role-based access (`admin`, `manager`, `staff`, `customer`).
- **Sell Requests**: Customers submit car sell requests; branch staff and managers track arrivals and process acquisitions.
- **Vehicle Inspections**: Checklist-based inspection workflow with photos, notes, review/approval, and PDF inspection report generation.
- **Appointments**: Schedule and manage inspection appointments and own-car inspection reports.
- **Inventory, Repairs & Documents**: Manage branch vehicle stock, repair costs, listing photos, and private vehicle documents.
- **Administration & Notifications**: Manage branches, users, inspection checklist items, in-app notifications, and activity logs.

## Tech Stack

- **Frontend (`client/`)**: React 19, Vite, React Router, TanStack React Query, React Hook Form, Zod, Tailwind CSS, Lucide React
- **Backend (`server/`)**: Node.js (>= 24), Express 5, PostgreSQL, Knex, JSON Web Tokens, bcryptjs, Multer, Nodemailer, PDFKit, Helmet, Zod
- **Shared (`packages/shared/`)**: `@v360/shared` workspace package for shared constants, Zod schemas, and ageing utilities

## Project Structure

```text
├── client/           # React + Vite web application
├── server/           # Express API, Knex migrations & seeds
├── packages/shared/  # Shared constants, schemas, and helpers (@v360/shared)
├── uploads/          # Uploaded vehicle images (created/populated at runtime)
├── package.json      # Root npm workspaces configuration
```

## Setup & Running

### Prerequisites

- Node.js >= 24
- PostgreSQL

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `server/.env.example` to `server/.env` and update the values (including `DATABASE_URL`, `PORT`, `WEB_ORIGIN`, and `JWT_ACCESS_SECRET`).

### 3. Database setup

Run migrations and seeds:

```bash
npm run migrate
npm run seed
```

Or reset and re-seed the database:

```bash
npm run demo:reset
```

### 4. Start development servers

```bash
npm run dev
```

- Web app: `http://localhost:5173`
- API health check: `http://localhost:3100/api/health`

You can also run each workspace individually:

```bash
npm run dev:server
npm run dev:client
```

### Code Quality

```bash
npm run lint
npm run format
```
