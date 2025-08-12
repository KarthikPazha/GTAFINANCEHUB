# 🏦 GTA Finance Hub - Complete Banking Application

A comprehensive real-time banking platform with advanced financial features, built with React, TypeScript, and Node.js.

## 🌟 Features

### Core Banking
- **Account Management** - View balances, account details, and transaction history
- **Transaction Processing** - Real-time transaction tracking with categorization
- **Loan Management** - Loan details, payment schedules, and progress tracking

### Advanced Features  
- **Market Data** - Real-time stock prices and market insights
- **Credit Monitoring** - Credit score tracking and analysis
- **Investment Portfolio** - Portfolio management and performance tracking
- **Bill Pay** - Automated bill payment system

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- Python 3 (for serving frontend)
- npm or yarn

### Method 1: One-Click Startup (Recommended)
```bash
./start-all.sh
```

### Method 2: Manual Startup

1. **Start Backend Server**
   ```bash
   cd backend-api
   node server.js
   ```

2. **Build and Serve Frontend**
   ```bash
   cd frontend/gta-banking-portal
   node node_modules/vite/bin/vite.js build
   python3 -m http.server 4173 --directory dist
   ```

## 🔗 Access URLs

- **Frontend Application**: http://localhost:4173
- **Backend API**: http://localhost:3001

## 👤 Test Credentials

| Username | Password | Role |
|----------|----------|------|
| admin    | admin123 | Admin |
| user     | user123  | User |
| john.doe | password123 | User |
| jane.smith | secure456 | User |

## 📡 API Endpoints

### Authentication
- `POST /api/auth/login` - User authentication

### Core Banking  
- `GET /api/accounts` - Account information
- `GET /api/transactions` - Transaction history
- `GET /api/loans` - Loan details

### Advanced Features
- `GET /api/market/stocks` - Market data
- `GET /api/credit/score` - Credit information  
- `GET /api/investments/portfolio` - Investment data
- `GET /api/billpay/bills` - Bill payment info
- `GET /api/health` - API health check

## ✨ Key Features Implemented

### 🔐 Authentication System
- JWT token-based authentication
- Secure login with role-based access
- Session management with auto-refresh

### 💰 Account Management
- Multiple account types (Checking, Savings, Credit)
- Real-time balance display
- Account status monitoring
- Interest rate tracking

### 💸 Transaction System
- Comprehensive transaction history
- Category-based filtering
- Real-time transaction processing
- Transaction search and sorting

### 🏦 Loan Management  
- Detailed loan information
- Payment schedule tracking
- Loan progress visualization
- Multiple loan type support

### 📈 Market Integration
- Real-time stock price data
- Market trend analysis
- Investment portfolio tracking
- Performance metrics

### 💳 Credit Monitoring
- Credit score tracking
- Credit utilization monitoring
- Historical credit data
- Credit improvement suggestions

## 🔄 Error Handling

- API timeout protection (2-second timeout)
- Automatic fallback to mock data
- Comprehensive error logging
- User-friendly error messages

---

**🎉 Your complete banking application is now ready to use!**

Access it at: **http://localhost:4173**
