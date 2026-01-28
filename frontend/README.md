# Frontend - Billing System

## Overview
Modern React-based frontend for the real-time digital billing system with responsive design and real-time updates.

## Tech Stack
- **Framework**: React 18
- **Build Tool**: Vite
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Real-time**: Socket.io Client
- **Date Formatting**: date-fns
- **Styling**: Custom CSS with modern design system

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- Backend server running

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

The app will start on `http://localhost:5173`

3. Build for production (optional):
```bash
npm run build
```

## Project Structure

```
frontend/
├── src/
│   ├── components/       # Reusable components
│   │   └── Navbar.jsx    # Navigation bar
│   ├── context/          # React contexts
│   │   └── AuthContext.jsx
│   ├── pages/            # Page components
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Billing.jsx
│   │   ├── Products.jsx
│   │   └── Transactions.jsx
│   ├── services/         # API services
│   │   ├── api.js        # Axios setup & API calls
│   │   └── socket.js     # Socket.io client
│   ├── App.jsx           # Main app component
│   ├── main.jsx          # Entry point
│   └── index.css         # Global styles
├── index.html
├── package.json
└── vite.config.js
```

## Features

### 🔐 Authentication
- Login and registration
- JWT token management
- Protected routes
- Role-based access (owner/staff)

### 📊 Dashboard
- Real-time sales statistics
- Today/Week/Month revenue
- Recent transactions
- Top selling products
- Low stock alerts
- Live updates via Socket.io

### 🛒 Billing
- Product search and selection
- Shopping cart management
- Quantity controls
- Customer information
- Payment method selection
- Quick checkout
- Invoice generation

### 📦 Products
- Product catalog view
- CRUD operations (Create, Read, Update, Delete)
- Search functionality
- Category filtering
- Stock management
- SKU tracking

### 📄 Transactions
- Transaction history
- Advanced search and filters
- Date range filtering
- Payment method filtering
- Pagination
- Invoice preview
- Print functionality

## Design System

### Color Palette
- **Primary**: Purple/Indigo gradient
- **Secondary**: Green (for success/money)
- **Background**: Dark theme with glassmorphism
- **Text**: Light colors for contrast

### Components
- Buttons with hover effects
- Glassmorphic cards
- Smooth animations
- Responsive tables
- Modal dialogs
- Form inputs with focus states
- Badges and alerts

### Responsive Design
- Mobile-first approach
- Breakpoints at 768px and 1024px
- Touch-friendly interface
- Collapsible navigation on mobile

## Real-time Features
The app connects to the backend via Socket.io and receives live updates for:
- New transactions
- Dashboard metrics
- Sales notifications

## API Integration
All API calls are centralized in `src/services/api.js` with:
- Automatic token injection
- Error handling
- Response interceptors
- Base URL configuration

## Environment Configuration
Create a `.env` file (optional):
```env
VITE_API_URL=http://localhost:5000/api
```

If not specified, defaults to `http://localhost:5000/api`

## Development

### Running the App
```bash
npm run dev
```

### Building for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## User Guide

### Login
Use demo credentials:
- **Owner**: owner@shop.com / password123
- **Staff**: staff@shop.com / password123

### Making a Sale
1. Go to Billing page
2. Search and click products to add to cart
3. Adjust quantities as needed
4. Enter customer details (optional)
5. Select payment method
6. Click "Complete Sale"

### Managing Products
1. Go to Products page
2. Click "+ Add Product" to create new products
3. Edit or delete existing products
4. Use search and category filters

### Viewing Transactions
1. Go to Transactions page
2. Use filters to find specific transactions
3. Click "View" to see invoice details
4. Print invoices as needed

## Browser Compatibility
- Chrome (recommended)
- Firefox
- Safari
- Edge

Minimum browser versions that support ES6+ features.

## Notes
- The app uses localStorage for authentication persistence
- Socket.io automatically reconnects if connection is lost
- All forms have client-side validation
- Responsive design works on tablets and phones
