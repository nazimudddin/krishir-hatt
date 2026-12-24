# KrishiHaat — Farm-to-Home Harvest Pre-Order Platform

## Project Overview

KrishiHaat is a full-stack, role-based harvest pre-order platform where verified farmer groups (Operators) sell an upcoming harvest directly to city buyers before it is picked. An Operator posts a **Harvest Batch** (e.g. *"Rajshahi Himsagar Mango, early harvest — 2,000 kg, harvest on 10 June, ৳120/kg"*), buyers pre-order the kilograms they want and pay online with **SSLCommerz (sandbox)**, and the Admin manages master crops, verifies operators and monitors platform analytics. A Gemini-powered **Harvest Assistant** helps buyers find suitable open batches and helps operators write batch descriptions.

- **Purpose:** Remove the 3–4 middlemen between Bangladeshi farmers and city buyers. Farmers know demand before harvest and get paid early; buyers get traceable, fresh produce at a fair price.
- **Local URLs:** Frontend `http://localhost:3000` · Backend API `http://localhost:5000`

## Test Credentials (Current Database — Working)

These accounts exist in the current MongoDB database and were verified to sign in successfully:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `mdnajimuddin1199@gmail.com` | `Admin@123` |
| Operator (verified) | `mdnajimuddin@gmail.com` | `Operator@123` |
| User (buyer) | `mdnajimuddinb@gmail.com` | `User@123` |

Current database data: 11 crops (1 inactive), 16 batches (open, sold out, dispatched, delivered, cancelled), 17 orders and 15 payment records (VALID / FAILED / CANCELLED) built with MongoDB aggregation-friendly fields. A fresh `npm run seed` also creates demo accounts with `@krishihaat.com` emails (`admin@krishihaat.com`, `operator1@krishihaat.com`, `operator2@krishihaat.com`, `operator3@krishihaat.com`, `user@krishihaat.com`, `buyer2@krishihaat.com`); the table above lists the actual working accounts in the current database.

## Tech Stack

| Area | Technology |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, framer-motion, Recharts, sonner, lucide-react |
| Backend | Node.js, Express 5, Mongoose 9, MongoDB Atlas, jsonwebtoken (JWT) |
| Auth | BetterAuth (MongoDB adapter, email/password + Google OAuth) on Next.js + JWT Bearer tokens (role-based) on Express |
| Payment | SSLCommerz sandbox (`sslcommerz-lts`) |
| AI | Google Gemini REST API (`GEMINI_API_KEY` on the server only) |

### npm Packages Used

**Server (`server/package.json`)**
- `express` — REST API
- `mongoose` — MongoDB ODM models & aggregation
- `mongodb` — seed script raw inserts + BetterAuth compatibility
- `cors` — explicit allowed-origins list
- `dotenv` — `.env` loading
- `jsonwebtoken` — signing & verifying JWT access tokens
- `sslcommerz-lts` — SSLCommerz checkout init & validation
- `better-auth` — `hashPassword` used by the seed script
- Dev: `nodemon`

**Client (`web/package.json`)**
- `next`, `react`, `react-dom` — App Router frontend
- `better-auth`, `@better-auth/mongo-adapter`, `mongodb` — auth API routes
- `framer-motion` — hero and batch card animations
- `recharts` — admin revenue-by-category chart
- `sonner` — toast notifications
- `lucide-react` — icons
- Dev: `tailwindcss`, `@tailwindcss/postcss`, `typescript`, `@types/*`

## Key Features

### Public
- **Home (`/`)**: animated hero with *Browse Harvests* and *Sell Your Harvest* buttons, 6 latest open harvest batches with stock > 0, 4-step *How KrishiHaat Works*, *Crops in Season*, trust points, testimonials.
- **Harvest Batches (`/batches`)**: 3/2/1 responsive grid of open batches with Sold Out badges; server-side search (title / crop name), category filter, district filter, sort (Price low→high, high→low, Harvest soonest) and pagination (9 per page). All filters live in the URL and reset to page 1.
- **Batch Details (`/batches/[id]`)**: large image, crop info, description, operator summary, availability progress bar, live pre-order price summary, quantity validation, SSLCommerz checkout redirect. Unknown ids render the custom 404 page.
- **About (`/about`)** and **AI Assistant (`/ai`)** pages; complaint-free custom farm-themed `not-found.tsx`, `loading.tsx` states.
- **Payment result pages**: `/payment/success` (order details, sold-out/refund-pending notice), `/payment/fail` and `/payment/cancel` ("nothing was charged" + retry).
- Sticky responsive navbar with active-route highlight, profile dropdown (name, role badge, dashboard link, logout), footer with quick links, categories, contact info and X logo.

### Authentication & Roles
- BetterAuth email/password with password policy (≥6 chars, uppercase + lowercase), **Continue with Google** login on `/sign-in` and `/sign-up`, and additional fields `role`, `phone`, `district`, `address`, `farmName`, `isVerified`. Registration includes a required 64-district dropdown and a required Farm/Group Name for operators.
- Roles: `user` (buyer), `operator` (farmer group), `admin`. `/login` and `/register` redirect routes preserve `?next=`.
- **Challenge 2 — JWT RBAC:** `GET /api/auth/token` exchanges the BetterAuth session cookie for a signed JWT; the client sends `Authorization: Bearer <token>` on every protected request and refreshes once on `401`. Express middlewares: `verifyToken`, `verifyRole`, `verifyUser`, `verifyOperator`, `verifyVerifiedOperator`, `verifyAdmin`. No/invalid token → `401`, wrong role → `403`. All data is scoped by `req.user.email`.
- Dashboard routes are guarded; logged-out users are sent to sign in with `?next=`, wrong-role access shows **Forbidden** and redirects to the user's own dashboard.

### User (Buyer) Dashboard
- `/dashboard/user`: aggregation stats — Total Orders, Active Orders, Total Kg Purchased, Total Spent — plus recent orders.
- `/dashboard/user/orders`: status filter (All / Confirmed / Dispatched / Delivered / Cancelled / Failed), order + payment badges, Pay Now retry for unpaid orders.
- `/dashboard/user/payments`: payment history with batch/crop, amount, transaction ID, method, status and date.

### Operator Dashboard
- `/dashboard/operator`: verification banner when `isVerified` is false; aggregation stats — Total Batches, Open Batches, Total Kg Sold, Total Revenue.
- `/dashboard/operator/add-batch`: verified operators only; active-crop dropdown, validated fields, read-only operator info from session, **AI batch description writer**.
- `/dashboard/operator/my-batches`: edit open batches (total kg can't drop below already-sold kg), delete only when no confirmed orders, status transitions Open → Dispatched → Delivered or Cancel (with confirmation modal warning that paid orders become Refund Pending).
- `/dashboard/operator/my-batches/[id]`: buyer list for one batch with summary (total orders, kg sold, kg left, batch revenue).

### Admin Dashboard
- `/dashboard/admin`: aggregation stats — Total Users, Total Operators (pending count), Total Batches, Total Revenue — and a Recharts **Revenue by Crop Category** bar chart.
- `/dashboard/admin/crops`: full crop CRUD with activate/deactivate; deleting a crop used by any batch is blocked (toast explains, use inactive instead).
- `/dashboard/admin/users`: all users with role filter; verify/unverify operators.
- `/dashboard/admin/batches`: read-only list of every batch with status filter.
- `/dashboard/admin/transactions`: all payment records with status filter and total valid revenue.

### Shared Profile
- `/dashboard/profile`: update name, photo URL, phone, 64-district dropdown, address and (for operators) farm name. Name and photo refresh live in the navbar and dashboard top bar without logging out.

### Payments (SSLCommerz Sandbox) & No-Overselling
1. `POST /api/orders` validates the batch is `open`, harvest date hasn't passed, quantity is a whole number ≥ `minOrderKg` and ≤ `availableKg`; the server computes `totalAmount` and stores the order as `pending` / `unpaid` with a unique `tranId`.
2. The server calls SSLCommerz init and returns `GatewayPageURL`; the client redirects the buyer.
3. SSLCommerz posts to the server's `/api/payments/success`, `/fail` or `/cancel` URLs (`SERVER_URL` based). Success validates `val_id` with SSLCommerz, checks amount and `tran_id`, then:
   - **Challenge 4:** atomically decrements stock with `Batch.findOneAndUpdate({ _id, status: "open", availableKg: { $gte: quantityKg } }, { $inc: { availableKg: -quantityKg } }, { new: true })`. If the result is `null`, the order becomes `cancelled` / `refund_pending` while the `VALID` payment record is kept for refund, and the buyer sees a sold-out/refund-pending message.
   - Otherwise the order becomes `confirmed` / `paid`, and a `VALID` record is saved in `payments`; `availableKg` only decreases after a validated payment.
4. Fail/cancel callbacks mark the order `failed` and store `FAILED` / `CANCELLED` payment records (idempotent — repeated callbacks never duplicate records). Success callbacks claim the payment via a unique `{ tranId, status }` index so concurrent IPN/browser callbacks never double-decrement stock. The gateway stays in sandbox unless both `SSLCOMMERZ_IS_LIVE=true` and `ALLOW_LIVE_PAYMENTS=true` are set.

### AI Integration (Google Gemini — server-side only)
- `src/modules/ai` calls Gemini (`GEMINI_MODEL`, default `gemini-flash-lite-latest`, with automatic fallback across available Flash models) from Express using `GEMINI_API_KEY`; the key never reaches the browser.
- **Harvest Assistant** (`POST /api/ai/chat`, buyer only): a friendly farm-produce system instruction plus live open batches and active crops from MongoDB, so answers recommend real KrishiHaat listings (e.g. *"I need 10 kg of good mango in Dhaka this month"*). UI at `/ai` (linked in the navbar) has suggestions, a typing/loading state and friendly error bubbles.
- **AI Batch Description Writer** (`POST /api/ai/batch-description`, operator only): generates an attractive batch description from crop, district and quality keywords on the Add Batch page.
- If `GEMINI_API_KEY` is empty or the free-tier limit is hit, endpoints return a friendly message (`503` when unconfigured, `429` on rate limit) shown as a toast/error banner.

### Challenges Covered
- **Challenge 1:** server-side search/filter/sort on `/batches` with URL-synced params → `GET /api/batches?search=&category=&district=&sort=&page=&limit=`.
- **Challenge 2:** JWT verification and `verifyUser` / `verifyOperator` / `verifyAdmin` middlewares (plus `verifyVerifiedOperator`).
- **Challenge 3:** server-side pagination, default `limit=9`, response `{ batches, total, page, limit, totalPages }`, Prev/Next + page number buttons.
- **Challenge 4:** atomic conditional stock decrement on payment success; overflow orders become `cancelled` / `refund_pending` with a VALID payment kept.
- **Optional differentiator:** second AI feature (batch description writer).

## Database Collections (Mongoose)

| Collection | Purpose |
| --- | --- |
| `user` (BetterAuth) | Accounts with `role`, `phone`, `district`, `address`, `farmName`, `isVerified` |
| `crops` | Admin master crop list (unique name, category, image, season, description, `isActive`) |
| `batches` | Upcoming harvest batches with `cropId`, capacity/stock in kg, `pricePerKg`, `minOrderKg`, `deliveryCharge`, `status` |
| `orders` | Buyer pre-orders with copied batch/buyer snapshots, server-calculated `totalAmount`, `status`, `paymentStatus`, `tranId` |
| `payments` | Transaction records (`VALID` / `FAILED` / `CANCELLED`) with `valId`, `cardType`, buyer/operator/crop snapshots |

BetterAuth's `session`, `account` and `verification` collections are managed automatically.

## Project Structure

```
server/
  src/
    app.js                 Express app, CORS allow-list, routes, error handler
    server.js              Connects MongoDB then starts HTTP server
    config/db.js           Mongoose connection + raw DB handle
    middlewares/auth.middleware.js   verifyToken, verifyRole, verifyUser, verifyOperator, verifyVerifiedOperator, verifyAdmin
    modules/
      user/     user.model.js · user.service.js · user.controller.js · user.route.js  (token, admin, operator stats)
      crop/     model · service · controller · route
      batch/    model · service · controller · route
      order/    model · service · controller · route
      payment/  model · service · controller · route
      ai/       service · controller · route (Gemini REST)
    scripts/seed.js        Demo data seeder
  web/
    src/
      app/                 Public pages, (auth), (dashboard)/dashboard/*, payment/*, api/auth/[...all]
      components/          site-shell, batch-card, dashboard-shell, dashboard/ui, payment-result, modal, confirm-modal
      lib/                 client.ts (API + JWT helper), auth.ts (BetterAuth), districts.ts, crop-image
```

## Environment Variables

**`server/.env`**
```env
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000
SERVER_URL=http://localhost:5000
ADMIN_EMAIL=admin@krishihaat.com
CORS_ORIGINS=
BETTER_AUTH_SECRET=<shared with web>
BETTER_AUTH_URL=http://localhost:3000
JWT_SECRET=<long random secret>
GEMINI_API_KEY=<Google AI Studio key>
GEMINI_MODEL=gemini-flash-lite-latest
SSLCOMMERZ_STORE_ID=<sandbox store id>
SSLCOMMERZ_STORE_PASSWORD=<sandbox store password>
SSLCOMMERZ_IS_LIVE=false
ALLOW_LIVE_PAYMENTS=            # optional; live mode requires BOTH SSLCOMMERZ_IS_LIVE=true AND ALLOW_LIVE_PAYMENTS=true
MONGODB_URI=<MongoDB Atlas connection string>
DB_NAME=krishi-haat
```

**`web/.env.local`**
```env
BETTER_AUTH_SECRET=<same as server>
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000
FRONTEND_URL=http://localhost:3000
ADMIN_EMAIL=admin@krishihaat.com
TRUSTED_ORIGINS=
GOOGLE_CLIENT_ID=<Google OAuth client id>
GOOGLE_SECRET=<Google OAuth client secret>
MONGODB_URI=<MongoDB Atlas connection string>
DB_NAME=krishi-haat
```

For production, set `FRONTEND_URL`, `SERVER_URL`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_API_URL`, `CORS_ORIGINS`, `TRUSTED_ORIGINS` to the deployed domains so SSLCommerz callbacks point at the live server and BetterAuth trusts the live client origin.

**Production BetterAuth checklist (frontend on Vercel + Express API):**
- `BETTER_AUTH_URL` on both the API server and the Vercel frontend must be the public HTTPS frontend origin (for example `https://your-app.vercel.app`), not `http://localhost:3000`.
- `BETTER_AUTH_SECRET` must be the exact same value on both deployments.
- `MONGODB_URI` and `DB_NAME` (`krishi-haat`) must point to the same database on both deployments.
- In production the Express server enables BetterAuth secure cookies (`__Secure-better-auth.session_token`) to match the HTTPS Vercel frontend; local development keeps non-secure `better-auth.session_token` cookies. A stale localhost `BETTER_AUTH_URL` no longer forces the wrong cookie name, but it should still be corrected.

## Getting Started

```bash
# 1. Backend
cd server
npm install
npm run seed      # creates demo accounts, crops, batches, orders, payments
npm run dev       # http://localhost:5000

# 2. Frontend (new terminal)
cd web
npm install
npm run dev       # http://localhost:3000
```

Other scripts: `npm start` (server), `npm run build`, `npm run start`, `npm run typecheck` (web).

### SSLCommerz Sandbox Testing
Use SSLCommerz sandbox test credentials to complete a checkout on the gateway page (`sslcommerz-lts` with `SSLCOMMERZ_IS_LIVE=false`). Successful payments redirect to `/payment/success?tranId=...`; failures/cancellations redirect to `/payment/fail` or `/payment/cancel`.

## API Overview

| Method & Path | Access | Description |
| --- | --- | --- |
| `GET /api/auth/token` | BetterAuth cookie | Exchange session for JWT |
| `GET /api/batches` | Public | Search, filter (category/district), sort, paginate open batches |
| `GET /api/batches/:id` | Public | Batch details + operator summary |
| `GET /api/batches/my`, `GET /api/batches/:id/orders` | Operator | Own batches / buyer list for a batch |
| `POST/PATCH/DELETE /api/batches...`, `PATCH /api/batches/:id/status` | Verified operator | Manage own batches and status transitions |
| `GET/POST/PATCH/DELETE /api/crops...` | Public read / Admin write | Master crop list |
| `POST /api/orders`, `GET /api/orders/my`, `GET /api/orders/my/stats`, `GET /api/orders/tran/:tranId` | User | Create pre-order, list own orders/stats |
| `POST /api/payments/initiate`, `GET /api/payments/my` | User | Retry checkout / own payment records |
| `POST/GET /api/payments/success|fail|cancel|ipn` | SSLCommerz callback | Validate & confirm / record failed payments |
| `GET /api/admin/stats`, `/users`, `/batches`, `/payments`, `PATCH /api/admin/users/:id/verify` | Admin | Aggregation analytics, user & operator management, monitoring |
| `GET /api/operator/stats` | Operator | Aggregation overview stats |
| `POST /api/ai/chat` | User | Harvest Assistant chatbot with live batch context |
| `POST /api/ai/batch-description` | Operator | AI batch description writer |
