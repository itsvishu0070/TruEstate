TruEstate RMS

A modern Retail Management System built to efficiently process, search, filter, and analyze 830K+ transactions with high performance and a seamless UI.

Tech Stack
Layer	Technology
Frontend	React, Tailwind CSS, TanStack Query, Recharts
Backend	Node.js, Express.js, Mongoose
Database	MongoDB Atlas
Search System

The search engine supports:

Full-text matching on Customer Name, Phone Number, and Product Name

Case-insensitive regex queries

Works together with filtering and sorting

Debounced input for optimized performance

Filtering System

Supports multi-select and combined filtering across:

Region: North, South, East, West

Gender: Male, Female

Age Range: Adjustable numeric range

Product Category: All available categories

Tags: Top 20 frequently used tags

Payment Method: UPI, Credit/Debit Card, Cash, Net Banking

Order Status: Completed, Pending, Cancelled, Returned

Delivery Type: Standard, Express, Same-Day

Date Range: Start/End date selection

Amount Range: Slider-based transaction amount filtering

Sorting Options

Columns support ascending/descending sorting:

Date (default: newest first)

Customer Name (A-Z / Z-A)

Amount (High→Low / Low→High)

Transaction ID

Sorting remains consistent with active filters and search values.

Pagination

Displays 10 results per page

Includes next/previous controls

Shows current page and total available results

Fully compatible with search, filters, and sorting

URL-based pagination for shareable filtered states

Setup Guide
# Backend setup
cd backend
npm install
cp .env.example .env       # add your MongoDB URI
npm run seed               # populate database
npm run dev                # starts backend on port 5000

# Frontend setup (new terminal)
cd frontend
npm install
npm run dev                # starts frontend on port 5173


Visit: http://localhost:5173

Environment Variables

Create backend/.env:

MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/truestate
PORT=5000

Limitations

MongoDB Atlas free tier provides 512MB storage (supports ~830K of 1M seeded transactions).

CSV export supports a maximum of 50,000 records per export.
