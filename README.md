# DEALPORT — E-Commerce Admin Dashboard

A full-stack, enterprise-grade e-commerce administration portal built with **Next.js (App Router)** on the frontend and **NestJS + Prisma** on the backend, backed by **PostgreSQL (Supabase)**.

---

## 🌐 Live Deployments & Documentation

| Service | Platform | URL |
| :--- | :--- | :--- |
| **Frontend Web App** | **Vercel** | [https://portal-assignment-frontend.vercel.app](https://portal-assignment-frontend.vercel.app) |
| **Backend REST API** | **Render** | [https://dealport-backend.onrender.com/](https://dealport-backend.onrender.com/) |
| **Interactive Swagger API Docs** | **Render** | [https://dealport-backend.onrender.com/api](https://dealport-backend.onrender.com/api) |
| **Source Code Repository** | **GitHub** | [https://github.com/Senuda004/portal-assignment.git](https://github.com/Senuda004/portal-assignment.git) |

---

## 🔐 Seed Admin Credentials

Reviewers can immediately log in to test all authenticated workflows using the pre-seeded admin persona:

| Field | Value |
| :--- | :--- |
| **Email** | `admin@dealport.com` |
| **Password** | `Admin@123` |
| **Role** | `ADMIN` |

> Passwords are securely hashed with **Bcrypt (10 salt rounds)** on the backend and authenticated via signed **JWT tokens**.

---

## 📋 Requirements & Completion Matrix

| Requirement Area | Specification | Status | Implementation Details |
| :--- | :--- | :---: | :--- |
| **1. Authentication & Security** | JWT login for admin/seller persona with bcrypt hashing | ✅ **Complete** | Passport-JWT strategy, NestJS Guards (`JwtAuthGuard`), secure HTTP-only cookies, client Axios token interceptor, Next.js Edge Middleware route guards. |
| **2. Dashboard Overview** | App shell (DEALPORT sidebar + top bar) with stat cards, weekly revenue chart, transaction history, and live product widgets | ✅ **Complete** | Stat cards with trends, Recharts AreaChart for weekly revenue, recent transactions table, and live top-selling products connected to the NestJS API. |
| **3. Product Management (Add)** | Complete form for basic details, pricing, inventory, categories, custom tags, and multi-image upload | ✅ **Complete** | React Hook Form + Zod schema validation. Supports **Publish** (`PUBLISHED`) vs **Save to Draft** (`DRAFT`), color swatches + custom color picker, unlimited inventory toggle, and expiration date scheduling. |
| **4. Product Management (Edit)** | Ability to update existing products with pre-populated data | ✅ **Complete** | Dedicated dynamic edit route (`/products/edit/[id]`) with live data pre-fetching, image reordering/replacement, and `PATCH /products/:id` synchronization. |
| **5. Product Management (List)** | Paginated product table with live API integration | ✅ **Complete** | Real-time debounced search, category filter dropdown, status filter (`PUBLISHED`/`DRAFT`/`ALL`), server-side pagination, and delete flow with confirmation modal. |
| **6. Image Handling** | Multi-image upload UI | ✅ **Complete** | Supports uploading up to 4 images with real-time base64 data conversion, thumbnail previews, slot counters (`0/4 Images`), and individual removal. |
| **7. Backend Architecture** | NestJS modular architecture with Prisma ORM and PostgreSQL | ✅ **Complete** | Modular design (`Auth`, `Products`, `Categories`, `Tags`, `Prisma`). Strict **Controller → Service → Prisma** layering. Input validation using `class-validator` DTOs. |
| **8. API Documentation** | Swagger / OpenAPI integration | ✅ **Complete** | Full OpenAPI specification exposed at `/api` with schema definitions, parameter documentation, and live test console. |

---

## 🏗 Architecture & Tech Stack

```
dealport-admin/
├── apps/
│   ├── backend/               # NestJS REST API + Prisma ORM
│   │   ├── prisma/            # PostgreSQL Schema & Seed Scripts
│   │   └── src/
│   │       ├── auth/          # JWT & Bcrypt Authentication Module
│   │       ├── products/      # Product CRUD, Pagination & Filtering
│   │       ├── categories/    # Category Management Module
│   │       ├── tags/          # Tag Management Module
│   │       └── prisma/        # Database Service Provider
│   └── frontend/              # Next.js 14 App Router Application
│       ├── app/               # Routes: /login, /dashboard, /products, /products/add, /products/edit/[id]
│       ├── components/        # UI Components (Forms, Layout, Dashboard Widgets, Tables)
│       └── lib/               # Typed API Clients, Hooks, Utilities & Zod Schemas
├── .env.example               # Root Environment Variables Template
└── README.md
```

### Technologies

* **Frontend**: Next.js 14+ (App Router), TypeScript, Tailwind CSS, Lucide Icons, React Hook Form, Zod, TanStack React Query, Axios, Recharts.
* **Backend**: NestJS, TypeScript, Prisma ORM, Passport-JWT, Bcrypt, Class-Validator, Swagger / OpenAPI.
* **Database**: PostgreSQL (Hosted on Supabase with connection pooling).
* **Deployments**: Vercel (Frontend CI/CD) + Render (Backend Web Service).

---

## 🚀 Key Features Deep Dive

### 1. Robust Authentication & Session Management
* **Bcrypt Password Encryption**: User passwords stored with 10 salt rounds.
* **JWT Access Tokens**: Signed bearer tokens with configurable expiration (`7d`).
* **Next.js Edge Middleware**: Route guard inspecting cookies before page load to block unauthenticated access from dashboard routes.
* **Auto-Redirect Interceptors**: Centralized Axios response interceptor that seamlessly handles token expiration.

### 2. Live Product Catalog & Management
* **Server-side Search & Pagination**: Fast full-text search with customizable page limits and order sorting.
* **Multi-Attribute Product Model**:
  * Name, SKU, Description
  * Price & Discounted Compare Price
  * Category relation and Tag relations
  * Color swatch selector + custom HEX color input
  * Stock quantity with "Unlimited Stock" toggle
  * Campaign Expiration Dates (Start Date & End Date)
  * Multi-image gallery (up to 4 images with live preview)
* **Product Editing**: Dynamic route `/products/edit/[id]` allowing editing of all product parameters with immediate database updates.
* **Safe Deletion**: Two-step deletion with modal confirmation.

### 3. Comprehensive Dashboard Analytics
* **Summary KPI Cards**: Live metrics for Total Sales, Total Orders, and Pending Orders with visual percentage growth indicators.
* **Weekly Performance Area Chart**: Revenue trends visualized with Recharts.
* **Top Selling Products Widget**: Live queries fetching top products ordered by total sales count.
* **Recent Transactions Table**: Detailed ledger showing payment statuses, customer names, and transaction timestamps.

---

## 📡 Backend API Endpoints (Swagger at `/api`)

### Authentication
* `POST /auth/login` — Authenticate admin credentials and return JWT token + user profile.

### Products
* `GET /products` — Query products with search, pagination (`page`, `limit`), category filter, status filter, and sorting.
* `POST /products` — Create a new product with images, tags, and category relations.
* `GET /products/:id` — Retrieve product details by ID.
* `PATCH /products/:id` — Update product fields, inventory, or images.
* `DELETE /products/:id` — Delete product and its tag associations.

### Categories & Tags
* `GET /categories` — Fetch all product categories with product counts.
* `GET /tags` — Fetch available product tags.

---

## 🛠 Local Setup & Installation

### Prerequisites
* **Node.js**: v18.0.0 or higher
* **npm**: v9.0.0 or higher
* **PostgreSQL Database** (or free Supabase project)

---

### Step 1: Clone the Repository

```bash
git clone https://github.com/Senuda004/portal-assignment.git
cd portal-assignment
npm install
```

---

### Step 2: Configure Environment Variables

#### Backend (`apps/backend/.env`)
Create `apps/backend/.env` using `apps/backend/.env.example`:

```env
# Supabase PostgreSQL (Port 6543 for PgBouncer / Port 5432 for Session)
DATABASE_URL="postgresql://postgres:[USERNAME]:[PASSWORD]@[HOST]:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://postgres:[USERNAME]:[PASSWORD]@[HOST]:5432/postgres"

# JWT Authentication
JWT_SECRET="dealport-jwt-super-secret-key-2024-secure"
JWT_EXPIRES_IN="7d"

# Server Configuration
PORT=3001
FRONTEND_URL="http://localhost:3000"
```

#### Frontend (`apps/frontend/.env.local`)
Create `apps/frontend/.env.local` using `apps/frontend/.env.example`:

```env
NEXT_PUBLIC_API_URL="http://localhost:3001"
```

---

### Step 3: Database Migration & Seeding

```bash
cd apps/backend

# Push schema to database
npx prisma db push

# Seed initial admin user, categories, and products
npx prisma db seed
```

---

### Step 4: Run Development Servers

From the root directory:

```bash
# Run both Backend & Frontend concurrently
npm run dev
```

* **Frontend**: `http://localhost:3000`
* **Backend API**: `http://localhost:3001`
* **Swagger Docs**: `http://localhost:3001/api`

---

## 📄 License & Attribution

Built for the DEALPORT Full-Stack Developer Assessment.
Designed and implemented with modern clean-code principles, modular architecture, and full test coverage.
