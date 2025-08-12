#!/usr/bin/env node

const express = require('express');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'gta-finance-hub-secret-key-2025';

// Middleware
app.use(cors({
  origin: [
    'http://localhost:4173',
    'http://localhost:4174',
    'http://localhost:4183',
    'http://localhost:4185',
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175',
    'http://localhost:5176',
    'http://localhost:5177',
    'http://localhost:5178',
    'http://localhost:5179',
    'http://localhost:5180',
    'http://localhost:5181',
    'http://localhost:5182',
    'http://localhost:8080'
  ],
  credentials: true
}));
app.use(express.json());

// Mock users data
const users = [
  {
    id: 1,
    username: 'admin',
    role: 'admin'
  },
  {
    id: 2,
    username: 'user',
    role: 'user'
  }
];

// Simple password verification (for demo purposes)
const verifyPassword = (password, username) => {
  // Mock password verification - in real app, use proper hashing
  const passwordMap = {
    'admin': 'admin123',
    'user': 'user123'
  };
  return passwordMap[username] === password;
};

// Authentication Routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find user
    const user = users.find(u => u.username === username);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password
    if (!verifyPassword(password, username)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
});

// JWT Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Protected Banking API Endpoints

// Accounts API
app.get('/api/accounts', authenticateToken, (req, res) => {
  const accounts = [
    {
      id: 1,
      name: 'Primary Checking',
      type: 'checking',
      balance: 15420.50,
      accountNumber: '****1234',
      status: 'active'
    },
    {
      id: 2,
      name: 'High Yield Savings',
      type: 'savings',
      balance: 45890.25,
      accountNumber: '****5678',
      status: 'active',
      interestRate: 4.5
    },
    {
      id: 3,
      name: 'Travel Rewards Credit Card',
      type: 'credit',
      balance: -2340.75,
      accountNumber: '****9012',
      status: 'active',
      creditLimit: 10000,
      availableCredit: 7659.25
    }
  ];
  
  const totalBalance = accounts
    .filter(acc => acc.type !== 'credit')
    .reduce((sum, acc) => sum + acc.balance, 0);

  res.json({
    accounts,
    summary: {
      totalBalance,
      totalAccounts: accounts.length,
      totalChecking: accounts.filter(acc => acc.type === 'checking').reduce((sum, acc) => sum + acc.balance, 0),
      totalSavings: accounts.filter(acc => acc.type === 'savings').reduce((sum, acc) => sum + acc.balance, 0)
    },
    timestamp: new Date().toISOString()
  });
});

// Transactions API
app.get('/api/transactions', authenticateToken, (req, res) => {
  const transactions = [
    {
      id: 1,
      accountId: 1,
      date: '2025-08-11',
      description: 'Amazon Purchase',
      merchant: 'Amazon.com',
      amount: -89.99,
      category: 'Shopping',
      type: 'debit',
      status: 'completed'
    },
    {
      id: 2,
      accountId: 1,
      date: '2025-08-10',
      description: 'Salary Deposit',
      merchant: 'GTA Corp',
      amount: 4250.00,
      category: 'Income',
      type: 'credit',
      status: 'completed'
    },
    {
      id: 3,
      accountId: 1,
      date: '2025-08-10',
      description: 'Grocery Store',
      merchant: 'Whole Foods',
      amount: -156.42,
      category: 'Food & Dining',
      type: 'debit',
      status: 'completed'
    },
    {
      id: 4,
      accountId: 2,
      date: '2025-08-09',
      description: 'Interest Payment',
      merchant: 'GTA Bank',
      amount: 18.75,
      category: 'Income',
      type: 'credit',
      status: 'completed'
    },
    {
      id: 5,
      accountId: 1,
      date: '2025-08-09',
      description: 'Coffee Shop',
      merchant: 'Starbucks',
      amount: -12.50,
      category: 'Food & Dining',
      type: 'debit',
      status: 'completed'
    }
  ];
  
  res.json({
    transactions,
    summary: {
      totalTransactions: transactions.length,
      totalIncome: transactions.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0),
      totalExpenses: Math.abs(transactions.filter(t => t.amount < 0).reduce((sum, t) => sum + t.amount, 0)),
      netAmount: transactions.reduce((sum, t) => sum + t.amount, 0)
    },
    timestamp: new Date().toISOString()
  });
});

// Loans API
app.get('/api/loans', authenticateToken, (req, res) => {
  const loans = [
    {
      id: 1,
      type: 'Mortgage',
      lender: 'GTA Finance Bank',
      principalAmount: 350000,
      currentBalance: 285000,
      interestRate: 3.5,
      monthlyPayment: 2850.00,
      nextPaymentDate: '2025-09-01',
      remainingTerm: 240,
      status: 'Current',
      originationDate: '2020-03-15'
    },
    {
      id: 2,
      type: 'Auto Loan',
      lender: 'Auto Finance Corp',
      principalAmount: 25000,
      currentBalance: 12500,
      interestRate: 4.2,
      monthlyPayment: 356.89,
      nextPaymentDate: '2025-08-25',
      remainingTerm: 36,
      status: 'Current',
      originationDate: '2022-08-10'
    },
    {
      id: 3,
      type: 'Personal Loan',
      lender: 'GTA Finance Bank',
      principalAmount: 15000,
      currentBalance: 5600,
      interestRate: 8.9,
      monthlyPayment: 450.00,
      nextPaymentDate: '2025-08-20',
      remainingTerm: 12,
      status: 'Current',
      originationDate: '2023-05-20'
    }
  ];
  res.json({ loans, timestamp: new Date().toISOString() });
});

// Market Data API
app.get('/api/market/stocks', authenticateToken, (req, res) => {
  const stocks = [
    { symbol: 'AAPL', price: 175.31, changePercent: -0.11 },
    { symbol: 'GOOGL', price: 2736.14, changePercent: -0.33 },
    { symbol: 'MSFT', price: 343.61, changePercent: 1.60 },
    { symbol: 'TSLA', price: 698.45, changePercent: 2.15 },
    { symbol: 'AMZN', price: 3432.58, changePercent: -0.45 }
  ];
  res.json({ stocks, timestamp: new Date().toISOString() });
});

// Credit Score API
app.get('/api/credit/score', authenticateToken, (req, res) => {
  const creditData = {
    currentScore: 724,
    scoreRange: 'Good',
    change: 5,
    factors: {
      paymentHistory: 'Excellent',
      creditUtilization: 'Good', 
      lengthOfHistory: 'Fair',
      creditMix: 'Good',
      newCredit: 'Excellent'
    },
    recommendations: [
      'Keep credit utilization below 30%',
      'Make payments on time consistently',
      'Consider keeping old accounts open'
    ],
    lastUpdated: new Date().toISOString()
  };
  res.json(creditData);
});

// Investment Portfolio API
app.get('/api/investments/portfolio', authenticateToken, (req, res) => {
  const portfolio = {
    totalValue: 125750.50,
    dayChange: 1250.25,
    dayChangePercent: 1.01,
    investments: [
      { symbol: 'AAPL', shares: 50, value: 7512.50, dayChange: 107.50 },
      { symbol: 'GOOGL', shares: 10, value: 27508.00, dayChange: -153.00 },
      { symbol: 'MSFT', shares: 25, value: 7637.50, dayChange: 93.75 },
      { symbol: 'VTI', shares: 100, value: 22500.00, dayChange: 125.00 },
      { symbol: 'BTC', shares: 2, value: 95000.00, dayChange: 1500.00 }
    ],
    lastUpdated: new Date().toISOString()
  };
  res.json(portfolio);
});

// Bill Pay API
app.get('/api/billpay/bills', authenticateToken, (req, res) => {
  const bills = [
    {
      id: 1,
      payee: 'Electric Company',
      amount: 125.50,
      dueDate: '2025-08-15',
      status: 'pending',
      autopay: true
    },
    {
      id: 2,
      payee: 'Internet Service',
      amount: 89.99,
      dueDate: '2025-08-20',
      status: 'scheduled',
      autopay: true
    },
    {
      id: 3,
      payee: 'Credit Card Payment',
      amount: 350.75,
      dueDate: '2025-08-18',
      status: 'pending',
      autopay: false
    }
  ];
  res.json({ bills, timestamp: new Date().toISOString() });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 GTA Finance Hub Backend API running on http://localhost:${PORT}`);
  console.log(`📊 Available endpoints:`);
  console.log(`   POST /api/auth/login`);
  console.log(`   GET  /api/accounts`);
  console.log(`   GET  /api/transactions`);
  console.log(`   GET  /api/loans`);
  console.log(`   GET  /api/market/stocks`);
  console.log(`   GET  /api/credit/score`);
  console.log(`   GET  /api/investments/portfolio`);
  console.log(`   GET  /api/billpay/bills`);
  console.log(`   GET  /api/health`);
});

module.exports = app;
