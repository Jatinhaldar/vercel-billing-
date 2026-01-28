# Backend API - Billing System

## Overview
Node.js/Express backend providing RESTful APIs for a real-time digital billing system with MongoDB database and Socket.io for live updates.

## Tech Stack
- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Real-time**: Socket.io
- **Validation**: express-validator

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (running locally or MongoDB Atlas account)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env
```

3. Update `.env` with your configuration:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/billing-system
JWT_SECRET=your-secret-key-here
CORS_ORIGIN=http://localhost:5173
```

4. Start MongoDB (if running locally):
```bash
mongod
```

5. Run the server:
```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication (`/api/auth`)

#### POST `/api/auth/register`
Register a new user
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "businessName": "John's Store",
  "role": "owner",
  "phone": "1234567890"
}
```

#### POST `/api/auth/login`
Login user
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

#### GET `/api/auth/me`
Get current user (requires authentication)

#### POST `/api/auth/verify`
Verify JWT token (requires authentication)

---

### Products (`/api/products`)
All routes require authentication.

#### GET `/api/products`
Get all products
- Query params: `search`, `category`, `active`

#### GET `/api/products/:id`
Get single product by ID

#### POST `/api/products`
Create new product
```json
{
  "name": "Product Name",
  "price": 99.99,
  "category": "Electronics",
  "sku": "PROD-001",
  "description": "Product description",
  "stock": 100,
  "unit": "piece"
}
```

#### PUT `/api/products/:id`
Update product

#### DELETE `/api/products/:id`
Delete product (soft delete - sets isActive to false)

#### GET `/api/products/meta/categories`
Get all unique categories

---

### Transactions (`/api/transactions`)
All routes require authentication.

#### POST `/api/transactions`
Create a new sale
```json
{
  "items": [
    {
      "productId": "product_id_here",
      "quantity": 2
    }
  ],
  "paymentMethod": "cash",
  "customerName": "Jane Doe",
  "customerPhone": "9876543210",
  "notes": "Optional notes",
  "discount": 10
}
```

#### GET `/api/transactions`
Get all transactions
- Query params: `page`, `limit`, `search`, `startDate`, `endDate`, `paymentMethod`

#### GET `/api/transactions/:id`
Get single transaction by ID

#### GET `/api/transactions/invoice/:invoiceNumber`
Get transaction by invoice number

#### GET `/api/transactions/reports/sales`
Get sales report
- Query params: `period` (today, week, month)

---

### Dashboard (`/api/dashboard`)
All routes require authentication.

#### GET `/api/dashboard/summary`
Get dashboard summary with today/week/month stats, recent transactions, top products, and low stock alerts

#### GET `/api/dashboard/revenue-trend`
Get revenue trend data
- Query params: `days` (default: 7)

---

### Health Check

#### GET `/api/health`
Check if API is running

## Database Models

### User
- name, email, password (hashed), role (owner/staff), businessName, phone, isActive

### Product
- name, price, category, sku, description, stock, unit, isActive, createdBy

### Transaction
- invoiceNumber, items[], subtotal, tax, discount, total, paymentMethod, customerName, customerPhone, notes, createdBy, status

## Authentication
All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Real-time Updates
The server broadcasts the following Socket.io events:
- `new-transaction`: Emitted when a new sale is made

## Error Handling
All errors return JSON with appropriate HTTP status codes:
```json
{
  "error": "Error message here"
}
```

## Development

### Seed Sample Data
```bash
npm run seed
```

### Project Structure
```
backend/
├── models/           # Mongoose models
│   ├── User.js
│   ├── Product.js
│   └── Transaction.js
├── routes/           # API route handlers
│   ├── auth.js
│   ├── products.js
│   ├── transactions.js
│   └── dashboard.js
├── middleware/       # Custom middleware
│   └── auth.js
├── server.js         # Main application file
├── package.json
└── .env             # Environment variables
```

## Notes
- Invoice numbers are auto-generated in format: `INV-YYYYMM-XXXX`
- Stock is automatically decremented when transactions are created
- All prices are stored as decimal numbers
- Timestamps are automatically added to all records
