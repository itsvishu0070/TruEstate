# TruEstate Backend API

This is the backend service for the TruEstate Retail Sales Management System, built for high-performance transaction analytics and management.

## Technology Overview

- **Node.js** (v18+)
- **Express.js** (REST API framework)
- **MongoDB** (Atlas or local)
- **Mongoose** (v8, ODM)
- **csv-parser** (CSV ingestion)

## Getting Started

1. **Install dependencies:**

   ```bash
   cd backend
   npm install
   ```

2. **Configure environment:**
   Create a `.env` file with your MongoDB connection string:

   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/truestate
   ```

   For MongoDB Atlas, use:

   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/truestate
   ```

3. **Seed the database:**
   Make sure MongoDB is running, then:

   ```bash
   npm run seed
   ```

4. **Start the server:**
   ```bash
   npm run dev
   ```

## Data Seeding

The seeder script loads the CSV dataset into MongoDB.

- Atlas Free Tier: ~830K records (512MB limit)
- Local MongoDB: Full 1M records supported
- Typical seeding time: ~70s (local), ~6min (Atlas)
- Handles quoted CSV tags (e.g., `"organic,skincare"`)

## API Reference

### Transaction Endpoints

| Method | Path                        | Purpose                                 |
| ------ | --------------------------- | --------------------------------------- |
| GET    | `/api/transactions`         | List transactions (paginated, filtered) |
| GET    | `/api/transactions/:id`     | Get transaction by ID                   |
| GET    | `/api/transactions/filters` | Get filter options                      |
| GET    | `/api/transactions/export`  | Export transactions as CSV (max 50K)    |
| GET    | `/api/transactions/stats`   | Get transaction statistics              |

### Query Parameters

| Name                | Type     | Description                        |
| ------------------- | -------- | ---------------------------------- |
| page                | number   | Page number (default: 1)           |
| limit               | number   | Items per page (default: 20)       |
| keyword             | string   | Search by customer, phone, product |
| region              | string[] | Filter by region                   |
| gender              | string[] | Filter by gender                   |
| status              | string[] | Filter by order status             |
| paymentMethod       | string[] | Filter by payment method           |
| productCategory     | string[] | Filter by product category         |
| deliveryType        | string[] | Filter by delivery type            |
| tags                | string[] | Filter by tags                     |
| minAge/maxAge       | number   | Age range filter                   |
| minAmount/maxAmount | number   | Amount range filter                |
| sortBy              | string   | Sort field (e.g., `date_desc`)     |

### Example Usage

```bash
# List transactions
curl "http://localhost:5000/api/transactions"

# Search by customer name
curl "http://localhost:5000/api/transactions?keyword=Sharma"

# Filter by multiple regions
curl "http://localhost:5000/api/transactions?region=North&region=South"

# Filter and sort
curl "http://localhost:5000/api/transactions?status=Completed&sortBy=amount_desc"

# Get filter options
curl "http://localhost:5000/api/transactions/filters"

# Get stats with filters
curl "http://localhost:5000/api/transactions/stats?region=East"

# Export transactions as CSV
curl "http://localhost:5000/api/transactions/export" -o transactions.csv
```

## Directory Structure

```
backend/
├── src/
│   ├── controllers/         # API logic
│   ├── models/              # Mongoose schemas
│   ├── routes/              # Express route definitions
│   ├── services/            # Query builder utilities
│   ├── utils/               # Seeder and helpers
│   └── index.js             # App entry point
├── .env                     # Environment config
├── package.json
└── README.md
```
