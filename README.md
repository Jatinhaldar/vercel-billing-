# Real-Time Digital Billing System for Small Businesses

A modern, full-stack point-of-sale (POS) and billing system designed specifically for small retail shops and service-based businesses. This system provides instant transaction recording, real-time monitoring, and comprehensive business analytics.

## 🎯 Problem Statement

Many small businesses face challenges with:
- Manual billing errors and incorrect pricing
- Long customer queues due to slow processing
- Billing disputes from lack of accurate records
- Inability to monitor sales remotely
- Poor revenue tracking and business insights

## ✨ Solution

A complete digital billing system that offers:
- **Instant Recording**: Real-time sales capture with automatic calculations
- **Error Prevention**: Automated pricing and input validation
- **Remote Monitoring**: Live dashboard accessible from anywhere
- **Simple Interface**: Intuitive design requiring minimal training
- **Scalability**: Built to grow with your business

## 🚀 Features

### Core Functionality
- ✅ User authentication with role-based access (Owner/Staff)
- ✅ Product/service catalog management
- ✅ Quick billing interface with shopping cart
- ✅ Automatic invoice generation
- ✅ Real-time sales dashboard
- ✅ Transaction history with advanced search
- ✅ Daily/weekly/monthly reports
- ✅ Customer information tracking (optional)
- ✅ Multiple payment methods (Cash, Card, UPI, Other)
- ✅ Low stock alerts
- ✅ Real-time updates via WebSocket

### Technical Features
- 🔒 Secure JWT authentication
- 📱 Responsive design (works on mobile, tablet, desktop)
- ⚡ Real-time synchronization
- 🎨 Modern, premium UI design
- 🐳 Ready for containerization
- 📊 Business analytics and insights

## 📁 Project Structure

```
Billing-app/
├── backend/               # Node.js/Express API
│   ├── models/            # MongoDB/Mongoose models
│   ├── routes/            # API route handlers
│   ├── middleware/        # Authentication & validation
│   ├── scripts/           # Database seed scripts
│   └── server.js          # Main server file
│
└── frontend/              # React application
    ├── src/
    │   ├── components/    # Reusable UI components
    │   ├── pages/         # Page components
    │   ├── services/      # API & Socket.io clients
    │   ├── context/       # React context providers
    │   └── assets/        # Static assets
    └── public/
```

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Real-time**: Socket.io
- **Validation**: express-validator

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Real-time**: Socket.io Client
- **Styling**: Custom CSS with design system
- **Date Handling**: date-fns

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn package manager

## ⚙️ Installation & Setup

### 1. Clone the Repository
```bash
cd c:\Hackathon\Billing-app
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your configuration
# PORT=5000
# MONGODB_URI=mongodb://localhost:27017/billing-system
# JWT_SECRET=your-secret-key
# CORS_ORIGIN=http://localhost:5173
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install
```

### 4. Database Setup

**Option A: Using sample data (recommended for testing)**
```bash
cd backend
npm run seed
```

This creates:
- 2 users (1 owner, 1 staff)
- 10 sample products
- 5 sample transactions

**Option B: Start with empty database**
- Just ensure MongoDB is running
- The app will create collections automatically

### 5. Running the Application

**Start Backend** (from `backend/` directory):
```bash
npm run dev
```
Server runs on `http://localhost:5000`

**Start Frontend** (from `frontend/` directory):
```bash
npm run dev
```
App runs on `http://localhost:5173`

## 👤 Default Login Credentials

After running the seed script:

**Owner Account:**
- Email: `owner@shop.com`
- Password: `password123`

**Staff Account:**
- Email: `staff@shop.com`
- Password: `password123`

## 📖 User Guide

### For Shop Staff
1. **Login** with your credentials
2. **Billing**: Click "Billing" to make sales
   - Search for products
   - Add to cart
   - Enter customer info (optional)
   - Select payment method
   - Complete sale
3. **View Products**: Browse the product catalog
4. **View Transactions**: See your transaction history

### For Shop Owners
All staff features plus:
1. **Dashboard**: View business analytics
   - Today/Week/Month revenue
   - Recent transactions
   - Top products
   - Low stock alerts
2. **Product Management**: Add, edit, delete products
3. **Full Transaction History**: Access all sales data
4. **Remote Monitoring**: Access from any device

## 🔧 Development

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-restart
```

### Frontend Development
```bash
cd frontend
npm run dev  # Vite dev server with HMR
```

### Building for Production

**Backend:**
```bash
npm start
```

**Frontend:**
```bash
npm run build
npm run preview
```

## 📊 API Documentation

Detailed API documentation is available in:
- `backend/README.md` - All API endpoints
- Main endpoints:
  - `/api/auth` - Authentication
  - `/api/products` - Product management
  - `/api/transactions` - Sales and invoices
  - `/api/dashboard` - Business analytics

## 🎨 Design Highlights

- **Dark Theme**: Modern, eye-catching design
- **Glassmorphism**: Frosted glass effects
- **Smooth Animations**: Micro-interactions for better UX
- **Responsive**: Works on all screen sizes
- **Accessible**: WCAG compliant color contrasts

## 🔐 Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- HTTP-only security headers
- Input validation and sanitization
- SQL injection prevention (NoSQL)
- XSS protection

## 🚀 Future Enhancements

Potential features to add:
- [ ] Barcode scanning
- [ ] SMS/Email notifications
- [ ] Advanced inventory tracking
- [ ] Multi-store management
- [ ] Tax calculations
- [ ] Receipt printing
- [ ] Customer loyalty programs
- [ ] Sales analytics graphs
- [ ] Export to Excel/PDF
- [ ] Backup and restore

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongod`
- Check `MONGODB_URI` in `.env`
- Verify MongoDB port (default: 27017)

### CORS Errors
- Check `CORS_ORIGIN` in backend `.env`
- Ensure frontend URL matches exactly

### Port Already in Use
- Backend: Change `PORT` in `.env`
- Frontend: Change port in `vite.config.js`

## 📝 License

This project is created for hackathon/educational purposes.

## 👨‍💻 Development Notes

- **Non-Deployment Ready**: This codebase is intentionally set up for local development and practice. You will need to configure deployment settings separately for production use.
- **Database**: Currently configured for local MongoDB. For production, consider MongoDB Atlas or similar cloud database.
- **Environment Variables**: Remember to set proper production values for all environment variables.

## 🤝 Contributing

This is a hackathon project. Feel free to fork and modify for your needs!

## 📧 Support

For issues or questions:
1. Check the README files in `backend/` and `frontend/` directories
2. Review the API documentation
3. Check browser console for errors
4. Verify all services are running

## ⭐ Acknowledgments

Built to solve real problems faced by small businesses, making digital transformation accessible and affordable.

---

**Happy Billing! 💳**
