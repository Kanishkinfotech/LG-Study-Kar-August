# Study Karnataka — Monorepo Foundation

Production-oriented monorepo for the **Study Karnataka** competitive-exam preparation platform powering KPSC, KAS, PSI, FDA, SDA, and state competitive exam preparation.

---

## 🏗️ Architecture Overview

The repository is structured as a `pnpm` workspace containing 5 applications and 5 shared packages:

```
├── apps/
│   ├── admin-web/     # Administration Panel (React + Vite + TS)
│   ├── api/           # Express API Server (Node.js + Express + TS)
│   ├── mobile/        # iOS & Android Native App (React Native + Expo + TS)
│   ├── public-web/    # Public Landing Page (React + Vite + TS)
│   └── student-web/   # Student Learning Portal (React + Vite + TS)
│
├── packages/
│   ├── config/        # Base TypeScript & Tooling Configs
│   ├── database/      # PostgreSQL Schema, Prisma ORM, Migrations & Seeds
│   ├── shared-types/  # Core TypeScript Types & Interfaces
│   ├── ui/            # Shared React UI Component Library
│   └── validation/    # Zod Schemas & Language Lock Logic
```

---

## 🚀 Quick Start & Local Development

### Prerequisites

- **Node.js**: `>= 18.0.0`
- **pnpm**: `>= 11.0.0` (`npm install -g pnpm`)
- **PostgreSQL**: Local or remote database instance running on port `5432`

### 1. Environment Setup

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Ensure `DATABASE_URL` matches your local PostgreSQL configuration:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/study_karnataka?schema=public"
PORT=4000
NODE_ENV="development"
APP_NAME="Study Karnataka Platform"
APP_VERSION="1.0.0"
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Database Migration & Seeding

Sync PostgreSQL database schema and seed initial system roles (`Super Admin`, `Content Manager`, `Content Reviewer`, `Support Executive`):

```bash
pnpm db:push
pnpm db:seed
```

### 4. Development Servers

To launch all applications in parallel mode:

```bash
pnpm dev
```

Port Mappings:
- **Public Web**: [http://localhost:3000](http://localhost:3000)
- **Admin Web**: [http://localhost:3001](http://localhost:3001)
- **Student Web**: [http://localhost:3002](http://localhost:3002)
- **API Server**: [http://localhost:4000](http://localhost:4000) (Health: `/health` & `/api/v1/health`)
- **Mobile (Expo)**: Metro Bundler CLI (`pnpm --filter @study-karnataka/mobile dev`)

---

## 📜 Monorepo Scripts & Commands

### Root Workspace Commands

| Command | Action |
| :--- | :--- |
| `pnpm build` | Builds all shared packages and web/api applications |
| `pnpm type-check` | Executes strict TypeScript checks across all projects |
| `pnpm test` | Runs unit & integration test suites using Vitest |
| `pnpm lint` | Runs ESLint / code quality checks across workspace |
| `pnpm db:push` | Pushes Prisma schema changes to PostgreSQL |
| `pnpm db:seed` | Seeds initial system roles to PostgreSQL |

---

## 🔒 Language Architecture Rule

- **English (`en`)** and **Kannada (`kn`)** are supported in shared types & validation.
- A student selects one preparation language during onboarding.
- The preparation language becomes **locked** once the study plan begins (`isLanguageLocked: true`).

---

## 📦 Deployment Preparation Notes

- Production builds output to `/dist` directories within each app package.
- Database secrets and keys must be injected via environment variables in production pipelines.
- Do not commit `.env` files to git repositories.
