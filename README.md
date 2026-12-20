# ExpenseTrack

A clean, responsive MERN-stack web app for recording income and expenses and seeing where your money goes.

> **Assessment version:** single-user demo with no login (see [Known limitations](#known-limitations)).

## Problem statement

Tracking everyday spending in notes or spreadsheets is slow and error-prone. ExpenseTrack gives one simple place to
record income and expenses, find past transactions quickly, and see totals and a category breakdown that are always
calculated from the saved data.

## Features

- Dashboard with **total income, total expenses and balance** (calculated by MongoDB aggregation, never hard-coded)
- **Add, edit and delete** transactions (delete asks for confirmation)
- Fields: title, amount, type (income/expense), category, date, optional note
- **Search** by title or note; **filter** by type, category and date range
- Spending overview: expense breakdown by category
- Amounts shown in INR (₹); stored as plain numbers
- Loading, empty, success and error states; inline form validation; Save is disabled while a request is pending
- Server-side validation (Zod) and centralized error handling with a consistent JSON response shape
- Responsive layout: sidebar and table on desktop, compact top bar and stacked cards on mobile

## Screenshots

<!-- TODO: add REAL screenshots of the running app (take them after you run it), e.g.
![Dashboard](docs/screenshots/dashboard.png)
![Add transaction](docs/screenshots/add-transaction.png)
![Mobile view](docs/screenshots/mobile.png) -->

_Screenshots to be added._

## Tech stack

| Layer     | Technology                                              |
| --------- | ------------------------------------------------------- |
| Frontend  | React 18 + Vite, plain CSS (no UI library)              |
| Backend   | Node.js + Express                                       |
| Database  | MongoDB Atlas + Mongoose                                |
| Validation| Zod (server), mirrored checks in the form (client)      |
| Security  | helmet, CORS allow-list, body size limit, no secrets in the frontend |
| Tools     | Git, GitHub, Code0 VS Code extension                    |

Server packages: `express`, `mongoose`, `cors`, `dotenv`, `helmet`, `morgan`, `zod`, `nodemon` (dev).
Client packages: `react`, `react-dom`, `vite`, `@vitejs/plugin-react`.

## Architecture

```
ExpenseTrack/
├── client/                      React app (Vite)
│   └── src/
│       ├── components/          Sidebar, Header, SummaryCards, SpendingOverview, TransactionFilters,
│       │                        TransactionList, TransactionForm, ConfirmDialog, Modal, Toast, StateViews
│       ├── pages/Dashboard.jsx  Composes the page and owns data-loading state
│       ├── services/transactionService.js   ALL API calls live here
│       ├── hooks/useDebounce.js
│       └── utils/               constants and INR/date formatting
└── server/                      Express API
    └── src/
        ├── config/              db.js (Atlas connection), constants.js (types, categories)
        ├── models/Transaction.js
        ├── validators/          Zod schemas (body + query)
        ├── controllers/transactionController.js
        ├── routes/              transactionRoutes.js, summaryRoutes.js
        ├── middleware/          validate.js, requireDb.js, errorHandler.js
        ├── utils/               ApiError, asyncHandler
        ├── tests/api.test.js
        ├── app.js               Express app (middleware + routes)
        └── server.js            Connects to MongoDB first, then starts listening
```

**Request flow (e.g. creating a transaction):**
`TransactionForm` → `transactionService.createTransaction()` → `POST /api/transactions` → Zod `validate` middleware (400 on bad input) →
`requireDb` (503 if the database is down) → controller → Mongoose model → MongoDB Atlas → `201 { success: true, data }` →
the dashboard re-fetches the list and `/api/summary`, so what you see is what the database actually holds.

## Prerequisites

- Node.js 18 or newer and npm
- A free MongoDB Atlas cluster, a database user, and your IP address on the Network Access list
- Git

## Setup and run

### 1. Clone

```bash
git clone <your-repository-url>
cd ExpenseTrack
```

### 2. Backend

```bash
cd server
npm install
cp .env.example .env      # Windows (PowerShell): Copy-Item .env.example .env
```

Open `server/.env` and set `MONGODB_URI` to your Atlas connection string (see below). Then:

```bash
npm run dev               # API on http://localhost:5000/api
```

You should see `MongoDB connected (database: expensetrack)` and `API listening on http://localhost:5000/api`.

### 3. Frontend (second terminal)

```bash
cd client
npm install
cp .env.example .env      # Windows (PowerShell): Copy-Item .env.example .env
npm run dev               # App on http://localhost:5173
```

### Environment variables

| File             | Variable       | Purpose                                                        |
| ---------------- | -------------- | -------------------------------------------------------------- |
| `server/.env`    | `MONGODB_URI`  | Atlas connection string. **Server only. Never commit it.**     |
| `server/.env`    | `PORT`         | API port (default 5000)                                        |
| `server/.env`    | `NODE_ENV`     | `development`                                                  |
| `server/.env`    | `CLIENT_URL`   | Origin allowed by CORS (default `http://localhost:5173`)       |
| `client/.env`    | `VITE_API_URL` | Base URL of the API (public, no secrets). Default `http://localhost:5000/api` |

`MONGODB_URI` must never be placed in `client/.env`: every `VITE_` variable is exposed to the browser.

### MongoDB Atlas setup (summary)

1. Create a free **M0** cluster.
2. **Database Access** → add a database user with a strong password.
3. **Network Access** → add your current IP address (avoid leaving `0.0.0.0/0` open longer than needed).
4. **Connect → Drivers** → copy the connection string, replace `<db_password>` and add the database name `expensetrack` after the host.
5. Paste it into `server/.env` as `MONGODB_URI`. If the password has special characters (`@`, `:`, `/`, `#`), URL-encode them.

## API summary

Base URL: `http://localhost:5000/api`. All responses are JSON: `{ "success": true, "data": ... }` or `{ "success": false, "message": "...", "errors": [...] }`.

| Method & endpoint            | Purpose                                                              | Success |
| ---------------------------- | -------------------------------------------------------------------- | ------- |
| `GET /health`                | Health check (also reports database connection state)                | 200     |
| `GET /transactions`          | List, newest first. Query: `type`, `category`, `search`, `from`, `to` (dates as `YYYY-MM-DD`) | 200 |
| `GET /transactions/:id`      | Fetch one transaction                                                | 200     |
| `POST /transactions`         | Validate and create                                                  | 201     |
| `PUT /transactions/:id`      | Validate and update (full replacement of the fields)                 | 200     |
| `DELETE /transactions/:id`   | Delete                                                               | 200     |
| `GET /summary`               | `totalIncome`, `totalExpenses`, `balance`, `transactionCount`, `expenseByCategory` | 200 |

Error codes: `400` validation / malformed JSON / invalid ID, `404` unknown route or ID that does not exist, `413` body too large, `503` database unavailable, `500` unexpected error (details are logged on the server only).

Example request:

```bash
curl -X POST http://localhost:5000/api/transactions \
  -H "Content-Type: application/json" \
  -d '{"title":"Lunch","amount":150.5,"type":"expense","category":"Food","date":"2026-12-20","note":"Office canteen"}'
```

## Data model (`transactions` collection)

| Field                  | Type   | Rules                                                               |
| ---------------------- | ------ | ------------------------------------------------------------------- |
| `title`                | String | Required, trimmed, 2–80 characters                                  |
| `amount`               | Number | Required, finite, greater than 0, rounded to 2 decimals             |
| `type`                 | String | Required: `income` or `expense`                                     |
| `category`             | String | Required, from the controlled list and valid for the chosen type    |
| `date`                 | Date   | Required, valid calendar date                                       |
| `note`                 | String | Optional, trimmed, max 250 characters                               |
| `createdAt`/`updatedAt`| Date   | Maintained by Mongoose timestamps                                   |

Categories — Expense: Food, Transport, Shopping, Bills, Education, Health, Entertainment, Other. Income: Salary, Freelance, Business, Gift, Other.

## Testing

### Automated tests (no database needed)

```bash
cd server
npm test
```

These cover request validation, error response shapes, ID handling, malformed JSON, query validation and the
"database unavailable" behaviour. CRUD against a real database is covered by the manual checklist below.

<!-- TODO: paste the real output summary of `npm test` from YOUR machine here. -->

### Manual test checklist

Run each test in the real app with Atlas connected, then fill in the **actual** result. Do not mark anything as passed unless you ran it.

| # | Test | Expected result | Actual result (Pass / Fail + notes) |
| - | ---- | --------------- | ----------------------------------- |
| 1 | Load dashboard with no data | Empty state; totals show ₹0.00 | _to fill_ |
| 2 | Create valid expense | Saved in MongoDB, visible in list; summary updates | _to fill_ |
| 3 | Create valid income | Saved; income and balance update | _to fill_ |
| 4 | Submit amount 0 or negative | Rejected with a clear message | _to fill_ |
| 5 | Submit missing title/category | Rejected; nothing stored | _to fill_ |
| 6 | Edit a transaction | Change persists after refresh | _to fill_ |
| 7 | Delete a transaction | Confirmation appears; record removed; totals update | _to fill_ |
| 8 | Search and filters | Only matching transactions shown | _to fill_ |
| 9 | Invalid transaction ID (`GET /api/transactions/abc`) | Controlled 400 response | _to fill_ |
| 10 | Valid but missing ID (`GET /api/transactions/000000000000000000000000`) | Controlled 404 response | _to fill_ |
| 11 | Stop the backend, reload the page | Frontend shows a useful error state | _to fill_ |
| 12 | Check the stored documents in Atlas | Numbers stored as numbers, correct fields | _to fill_ |

## AI development experience: Code0

<!-- TODO: Fill this section ONLY with things you really did. Do not invent prompts, screenshots or results.
     Aim for 3-5 activities. Replace every "_to fill_" below, or delete unused rows. -->

I used the **Code0 VS Code extension** during development. Each activity below records what I asked, how it helped,
what I verified myself, and the outcome.

### Activity 1 — _title (e.g. understanding the project structure)_
- **Date:** _to fill_
- **Task / prompt:** _to fill_
- **How Code0 helped:** _to fill_
- **What I verified myself:** _to fill_
- **Outcome:** _to fill_

### Activity 2 — _title_
- **Date:** _to fill_
- **Task / prompt:** _to fill_
- **How Code0 helped:** _to fill_
- **What I verified myself:** _to fill_
- **Outcome:** _to fill_

### Activity 3 — _title_
- **Date:** _to fill_
- **Task / prompt:** _to fill_
- **How Code0 helped:** _to fill_
- **What I verified myself:** _to fill_
- **Outcome:** _to fill_

_(Add Activity 4 and 5 if you have them.)_

### Development notes

<!-- TODO: Edit this so it matches what actually happened. Being open about how the project was built is better than hiding it. -->
The initial project scaffold was generated with an AI assistant (Claude) from the project brief. I then reviewed, ran,
tested, modified and debugged it myself, and used Code0 for the activities listed above.

## Known limitations

- **No authentication:** this is a single-user demo, so everyone who opens the app sees the same data.
- Lists are capped at 1,000 transactions and have no pagination.
- The spending overview shows expenses by category only (no monthly chart).
- No pagination, export, recurring transactions or multi-currency support.
- Automated tests do not cover database operations; those are checked manually.

## Links

- Public repository: _to fill_
- Deployed demo (optional): _to fill_
