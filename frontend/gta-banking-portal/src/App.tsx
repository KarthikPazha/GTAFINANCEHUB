import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import './App.css'
import { getDashboardSummary } from './services/dashboardService'
import { getAccounts } from './services/accountService'
import { getTransactions } from './services/transactionService'
import { getLoans } from './services/loanService'

function App() {
  return (
    <Router>
      <div className="app-container">
        <Header />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/accounts" element={<Accounts />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/loans" element={<Loans />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

function Header() {
  const location = useLocation();
  
  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          GTA Finance Hub
        </div>
        <nav>
          <ul className="nav-links">
            <li><Link to="/dashboard" className={location.pathname === '/dashboard' || location.pathname === '/' ? 'active' : ''}>Dashboard</Link></li>
            <li><Link to="/accounts" className={location.pathname === '/accounts' ? 'active' : ''}>Accounts</Link></li>
            <li><Link to="/transactions" className={location.pathname === '/transactions' ? 'active' : ''}>Transactions</Link></li>
            <li><Link to="/loans" className={location.pathname === '/loans' ? 'active' : ''}>Loans</Link></li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

function Dashboard() {
  const [summary, setSummary] = useState<any>();
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    console.log('Dashboard useEffect: calling getDashboardSummary');
    setLoading(true);
    getDashboardSummary()
      .then((data) => {
        console.log('Dashboard data received:', data);
        setSummary(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Dashboard error:', err);
        setError(err.message || 'Failed to load dashboard');
        setLoading(false);
      });
  }, []);
  
  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <div className="loading-text">Loading your dashboard...</div>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="page-container">
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h3>Oops! Something went wrong</h3>
          <p>{error}</p>
          <button className="btn" onClick={() => window.location.reload()}>
            Try Again
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="page-container">
      <h1 className="page-title">Welcome to Your Dashboard</h1>
      
      <div className="dashboard-grid">
        <div className="summary-card">
          <div className="card-header">
            <div className="card-title">Total Balance</div>
            <div className="card-icon">💰</div>
          </div>
          <div className="card-value">
            ${summary?.totalBalance?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || '0.00'}
          </div>
          <div className="card-label">Across all accounts</div>
        </div>
        
        <div className="summary-card">
          <div className="card-header">
            <div className="card-title">Active Accounts</div>
            <div className="card-icon">🏦</div>
          </div>
          <div className="card-value">{summary?.accounts || 0}</div>
          <div className="card-label">Banking accounts</div>
        </div>
      </div>
      
      <div className="transactions-container">
        <div className="transactions-header">
          <h2 className="transactions-title">Recent Transactions</h2>
          <Link to="/transactions" className="btn btn-secondary">View All</Link>
        </div>
        
        {summary?.recentTransactions?.map((transaction: any) => (
          <div key={transaction.id} className="transaction-item">
            <div className="transaction-details">
              <div className={`transaction-icon ${transaction.amount >= 0 ? 'income' : 'expense'}`}>
                {transaction.amount >= 0 ? '⬆️' : '⬇️'}
              </div>
              <div className="transaction-info">
                <h4>{transaction.description}</h4>
                <p>Transaction #{transaction.id}</p>
              </div>
            </div>
            <div className={`transaction-amount ${transaction.amount >= 0 ? 'income' : 'expense'}`}>
              {transaction.amount >= 0 ? '+' : ''}
              ${Math.abs(transaction.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>
        )) || (
          <div className="text-center text-muted">
            <p>No recent transactions</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Accounts() {
  const [accounts, setAccounts] = useState<any[]>([]);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('Accounts useEffect: calling getAccounts');
    setLoading(true);
    getAccounts()
      .then((data) => {
        console.log('Accounts data received:', data);
        setAccounts(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Accounts error:', err);
        setError(err.message || 'Failed to load accounts');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <div className="loading-text">Loading your accounts...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h3>Unable to load accounts</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <h1 className="page-title">My Accounts</h1>
      
      <div className="accounts-grid">
        {accounts.map((account, index) => (
          <div key={account.id || index} className="account-card">
            <div className="account-header">
              <div className="account-type">
                {account.accountType || 'Checking Account'}
              </div>
              <div className="account-number">
                •••• {account.accountNumber?.slice(-4) || `${1234 + index}`}
              </div>
            </div>
            <div className="account-balance">
              ${account.balance?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || '1,234.56'}
            </div>
            <div className="mt-2">
              <button className="btn btn-secondary" style={{marginRight: '1rem'}}>
                View Details
              </button>
              <button className="btn">
                Transfer
              </button>
            </div>
          </div>
        )) || (
          <div className="account-card">
            <div className="account-header">
              <div className="account-type">Checking Account</div>
              <div className="account-number">•••• 1234</div>
            </div>
            <div className="account-balance">$3,217.28</div>
            <div className="mt-2">
              <button className="btn btn-secondary" style={{marginRight: '1rem'}}>
                View Details
              </button>
              <button className="btn">Transfer</button>
            </div>
          </div>
        )}
        
        {accounts.length <= 1 && (
          <div className="account-card">
            <div className="account-header">
              <div className="account-type">Savings Account</div>
              <div className="account-number">•••• 5678</div>
            </div>
            <div className="account-balance">$3,217.28</div>
            <div className="mt-2">
              <button className="btn btn-secondary" style={{marginRight: '1rem'}}>
                View Details
              </button>
              <button className="btn">Transfer</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Transactions() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('Transactions useEffect: calling getTransactions');
    setLoading(true);
    getTransactions()
      .then((data) => {
        console.log('Transactions data received:', data);
        setTransactions(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Transactions error:', err);
        setError(err.message || 'Failed to load transactions');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <div className="loading-text">Loading transactions...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h3>Unable to load transactions</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  // Sample transactions if API doesn't return data
  const sampleTransactions = [
    { id: 1, description: "Coffee Shop", amount: -4.50, date: "2025-08-09", category: "Food & Dining" },
    { id: 2, description: "Salary Deposit", amount: 2500.00, date: "2025-08-08", category: "Income" },
    { id: 3, description: "Grocery Store", amount: -75.23, date: "2025-08-07", category: "Groceries" },
    { id: 4, description: "Gas Station", amount: -45.00, date: "2025-08-06", category: "Transportation" },
    { id: 5, description: "Online Transfer", amount: -200.00, date: "2025-08-05", category: "Transfer" },
  ];

  const displayTransactions = transactions.length > 0 ? transactions : sampleTransactions;

  return (
    <div className="page-container">
      <h1 className="page-title">Transaction History</h1>
      
      <div className="transactions-container">
        <div className="transactions-header">
          <h2 className="transactions-title">All Transactions</h2>
          <div>
            <button className="btn btn-secondary" style={{marginRight: '1rem'}}>
              Filter
            </button>
            <button className="btn">Export</button>
          </div>
        </div>
        
        {displayTransactions.map((transaction) => (
          <div key={transaction.id} className="transaction-item">
            <div className="transaction-details">
              <div className={`transaction-icon ${transaction.amount >= 0 ? 'income' : 'expense'}`}>
                {transaction.amount >= 0 ? '⬆️' : '⬇️'}
              </div>
              <div className="transaction-info">
                <h4>{transaction.description}</h4>
                <p>{transaction.category || 'General'} • {transaction.date || 'Today'}</p>
              </div>
            </div>
            <div className={`transaction-amount ${transaction.amount >= 0 ? 'income' : 'expense'}`}>
              {transaction.amount >= 0 ? '+' : ''}
              ${Math.abs(transaction.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Loans() {
  const [loans, setLoans] = useState<any[]>([]);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('Loans useEffect: calling getLoans');
    setLoading(true);
    getLoans()
      .then((data) => {
        console.log('Loans data received:', data);
        setLoans(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Loans error:', err);
        setError(err.message || 'Failed to load loans');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <div className="loading-text">Loading loan information...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h3>Unable to load loans</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  // Sample loans if API doesn't return data
  const sampleLoans = [
    { id: 1, type: "Home Mortgage", balance: 145000.00, rate: 3.25, monthlyPayment: 1247.50, nextPayment: "2025-09-01" },
    { id: 2, type: "Car Loan", balance: 18500.00, rate: 4.9, monthlyPayment: 425.00, nextPayment: "2025-08-15" },
  ];

  const displayLoans = loans.length > 0 ? loans : sampleLoans;

  return (
    <div className="page-container">
      <h1 className="page-title">My Loans</h1>
      
      <div className="accounts-grid">
        {displayLoans.map((loan) => (
          <div key={loan.id} className="account-card">
            <div className="account-header">
              <div className="account-type">{loan.type || 'Personal Loan'}</div>
              <div className="account-number">{loan.rate || 5.5}% APR</div>
            </div>
            <div className="account-balance">
              ${loan.balance?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || '0.00'}
            </div>
            <div className="mt-2">
              <p className="text-muted">
                Monthly Payment: ${loan.monthlyPayment?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || '0.00'}
              </p>
              <p className="text-muted mb-3">
                Next Due: {loan.nextPayment || 'N/A'}
              </p>
              <button className="btn btn-secondary" style={{marginRight: '1rem'}}>
                View Details
              </button>
              <button className="btn">Make Payment</button>
            </div>
          </div>
        ))}
        
        {displayLoans.length === 0 && (
          <div className="account-card text-center">
            <div className="card-icon" style={{fontSize: '3rem', marginBottom: '1rem'}}>🏠</div>
            <h3>No Active Loans</h3>
            <p className="text-muted">You don't have any active loans at the moment.</p>
            <button className="btn">Apply for a Loan</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App
