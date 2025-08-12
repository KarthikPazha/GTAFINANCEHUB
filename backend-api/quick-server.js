#!/usr/bin/env node

// Simple Express server for GTA Finance Hub
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5182'],
  credentials: true
}));
app.use(express.json());

// Mock Authentication
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  
  if ((username === 'admin' && password === 'admin123') || 
      (username === 'user' && password === 'user123')) {
    res.json({
      token: 'mock-jwt-token-' + Date.now(),
      user: { id: 1, username, role: 'admin' }
    });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// Accounts API
app.get('/api/accounts', (req, res) => {
  res.json({
    accounts: [
      { id: 1, name: 'Checking Account', type: 'checking', balance: 15420.50 },
      { id: 2, name: 'Savings Account', type: 'savings', balance: 45890.25 },
      { id: 3, name: 'Credit Card', type: 'credit', balance: -2340.75, creditLimit: 10000 }
    ],
    totalBalance: 58970.00
  });
});

// Transactions API
app.get('/api/transactions', (req, res) => {
  res.json({
    transactions: [
      { id: 1, date: '2025-08-11', description: 'Amazon Purchase', amount: -89.99, category: 'Shopping' },
      { id: 2, date: '2025-08-10', description: 'Salary Deposit', amount: 4250.00, category: 'Income' },
      { id: 3, date: '2025-08-10', description: 'Grocery Store', amount: -156.42, category: 'Food' }
    ]
  });
});

// Loans API
app.get('/api/loans', (req, res) => {
  res.json({
    loans: [
      { id: 1, type: 'Mortgage', lender: 'GTA Bank', currentBalance: 285000, monthlyPayment: 2850.00 },
      { id: 2, type: 'Auto Loan', lender: 'Auto Finance', currentBalance: 12500, monthlyPayment: 356.89 }
    ]
  });
});

// Market Data API
app.get('/api/market/stocks', (req, res) => {
  res.json({
    stocks: [
      { symbol: 'AAPL', price: 173.89, changePercent: -0.92 },
      { symbol: 'GOOGL', price: 2699.04, changePercent: -1.69 },
      { symbol: 'MSFT', price: 344.87, changePercent: 1.97 }
    ]
  });
});

// Credit Score API  
app.get('/api/credit/score', (req, res) => {
  res.json({
    currentScore: 719,
    scoreRange: 'Good',
    change: 3
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 GTA Finance Hub API Server running on http://localhost:${PORT}`);
  console.log(`📊 Available endpoints:`);
  console.log(`   POST /api/auth/login`);
  console.log(`   GET  /api/accounts`);
  console.log(`   GET  /api/transactions`);
  console.log(`   GET  /api/loans`);
  console.log(`   GET  /api/market/stocks`);
  console.log(`   GET  /api/credit/score`);
  console.log(`   GET  /api/health`);
});
