# ExpenseTrack

A clean, responsive MERN-stack expense tracker application for managing income and expenses and tracking your spending.

## Features

- Dashboard showing total income, expenses and balance.
- Add, edit and delete transactions.
- Categorize income and expenses.
- Search transactions by title or note.
- Filter by type, category and date range.
- Spending overview by category.
- Amounts displayed in Indian Rupees (₹).
- Form validation and error handling.
- Responsive design for desktop and mobile.
- MongoDB aggregation for calculating financial summaries.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Validation | Zod |
| Security | Helmet, CORS |
| Version Control | Git, GitHub |

## Project Structure

```text
ExpenseTrack/
├── client/
│   └── src/
│       ├── components/
│       ├── hooks/
│       ├── pages/
│       ├── services/
│       ├── utils/
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
│
├── server/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── tests/
│       ├── utils/
│       ├── validators/
│       ├── app.js
│       └── server.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js 18 or newer
- npm
- MongoDB Atlas account

### 1. Clone the Repository

```bash
git clone https://github.com/Ajay-gangode/ExpenseTrack.git
cd ExpenseTrack
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create your `.env` file using `.env.example`:

```powershell
Copy-Item .env.example .env
```

Configure the `server/.env` file:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

Backend runs at `http://localhost:5000`.

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create the frontend environment file:

```powershell
Copy-Item .env.example .env
```

Configure `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at `http://localhost:5173`.

## API Endpoints

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/transactions` | Get all transactions |
| GET | `/transactions/:id` | Get a transaction |
| POST | `/transactions` | Create a transaction |
| PUT | `/transactions/:id` | Update a transaction |
| DELETE | `/transactions/:id` | Delete a transaction |
| GET | `/summary` | Get financial summary |

## Transaction Data Model

| Field | Description |
|---|---|
| title | Transaction title |
| amount | Transaction amount |
| type | Income or expense |
| category | Transaction category |
| date | Transaction date |
| note | Optional description |

### Categories

**Expenses:** Food, Transport, Shopping, Bills, Education, Health, Entertainment, Other.

**Income:** Salary, Freelance, Business, Gift, Other.

## Testing

Run backend automated tests:

```bash
cd server
npm test
```

The tests cover validation, error handling, invalid IDs and database-unavailable scenarios.

## Security

- Environment variables are used for sensitive configuration.
- MongoDB credentials are stored only on the backend.
- `.env` files are excluded from Git.
- Server-side request validation is implemented.
- Helmet and CORS are configured.


## Author

**Ajay Gangode**

GitHub: [Ajay-gangode](https://github.com/Ajay-gangode)
