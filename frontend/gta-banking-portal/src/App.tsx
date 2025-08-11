import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import './App.css'
import { getDashboardSummary } from './services/dashboardService'
import { getAccounts } from './services/accountService'
import { getTransactions } from './services/transactionService'
import { getLoans } from './services/loanService'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Login from './components/Login'

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  )
}

function AppContent() {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Login />;
  }

  return (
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
  );
}

function Header() {
  const location = useLocation();
  const { user, logout } = useAuth();

  const getUserInitials = (username: string) => {
    return username.charAt(0).toUpperCase();
  };

  const getDisplayName = (username: string) => {
    // Convert usernames to display names
    const displayNames: { [key: string]: string } = {
      'admin': 'Administrator',
      'user': 'User',
      'john.doe': 'John Doe',
      'jane.smith': 'Jane Smith'
    };
    return displayNames[username] || username;
  };
  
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
        {user && (
          <div className="user-menu">
            <div className="user-info">
              <div className="user-avatar">
                {getUserInitials(user.username)}
              </div>
              <span className="welcome-text">
                Welcome, {getDisplayName(user.username)}
              </span>
            </div>
            <button onClick={logout} className="logout-button">
              Logout
            </button>
          </div>
        )}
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
  const [selectedAccount, setSelectedAccount] = useState<any>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [transferForm, setTransferForm] = useState({
    toAccount: '',
    amount: '',
    description: ''
  });
  const [transferLoading, setTransferLoading] = useState(false);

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

  const handleViewDetails = (account: any) => {
    setSelectedAccount(account);
    setShowDetailsModal(true);
  };

  const handleTransfer = (account: any) => {
    setSelectedAccount(account);
    setShowTransferModal(true);
  };

  const closeModal = () => {
    setShowDetailsModal(false);
    setShowTransferModal(false);
    setSelectedAccount(null);
    setTransferForm({ toAccount: '', amount: '', description: '' });
  };

  const handleTransferSubmit = async () => {
    if (!transferForm.toAccount || !transferForm.amount) {
      alert('Please select a destination account and enter an amount');
      return;
    }

    const amount = parseFloat(transferForm.amount);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    if (amount > (selectedAccount?.balance || 0)) {
      alert('Insufficient funds');
      return;
    }

    setTransferLoading(true);
    try {
      // Simulate API call for transfer
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      alert(`Transfer successful! $${amount.toFixed(2)} transferred to ${transferForm.toAccount}`);
      closeModal();
      
      // Refresh accounts data
      const data = await getAccounts();
      setAccounts(data);
    } catch (error) {
      alert('Transfer failed. Please try again.');
      console.error('Transfer error:', error);
    } finally {
      setTransferLoading(false);
    }
  };

  const handleFormChange = (field: string, value: string) => {
    setTransferForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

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
              <button 
                className="btn btn-secondary" 
                style={{marginRight: '1rem'}}
                onClick={() => handleViewDetails(account)}
              >
                View Details
              </button>
              <button 
                className="btn"
                onClick={() => handleTransfer(account)}
              >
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
              <button 
                className="btn btn-secondary" 
                style={{marginRight: '1rem'}}
                onClick={() => handleViewDetails({accountType: 'Checking Account', accountNumber: '1234', balance: 3217.28})}
              >
                View Details
              </button>
              <button 
                className="btn"
                onClick={() => handleTransfer({accountType: 'Checking Account', accountNumber: '1234', balance: 3217.28})}
              >
                Transfer
              </button>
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
              <button 
                className="btn btn-secondary" 
                style={{marginRight: '1rem'}}
                onClick={() => handleViewDetails({accountType: 'Savings Account', accountNumber: '5678', balance: 3217.28})}
              >
                View Details
              </button>
              <button 
                className="btn"
                onClick={() => handleTransfer({accountType: 'Savings Account', accountNumber: '5678', balance: 3217.28})}
              >
                Transfer
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Account Details Modal */}
      {showDetailsModal && selectedAccount && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Account Details</h2>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="detail-item">
                <label>Account Type:</label>
                <span>{selectedAccount.accountType || 'Checking Account'}</span>
              </div>
              <div className="detail-item">
                <label>Account Number:</label>
                <span>****{selectedAccount.accountNumber?.slice(-4) || selectedAccount.accountNumber}</span>
              </div>
              <div className="detail-item">
                <label>Current Balance:</label>
                <span className="balance-highlight">
                  ${selectedAccount.balance?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || '0.00'}
                </span>
              </div>
              <div className="detail-item">
                <label>Available Balance:</label>
                <span>${(selectedAccount.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="detail-item">
                <label>Interest Rate:</label>
                <span>{selectedAccount.interestRate || '0.01'}% APY</span>
              </div>
              <div className="detail-item">
                <label>Account Status:</label>
                <span className="status-active">Active</span>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeModal}>Close</button>
              <button className="btn">Download Statement</button>
            </div>
          </div>
        </div>
      )}

      {/* Transfer Modal */}
      {showTransferModal && selectedAccount && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Transfer Funds</h2>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="transfer-form">
                <div className="detail-item">
                  <label>From Account:</label>
                  <span>{selectedAccount.accountType} ****{selectedAccount.accountNumber?.slice(-4) || selectedAccount.accountNumber}</span>
                </div>
                <div className="detail-item">
                  <label>Available Balance:</label>
                  <span>${selectedAccount.balance?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || '0.00'}</span>
                </div>
                <div className="form-group">
                  <label htmlFor="toAccount">To Account:</label>
                  <select 
                    id="toAccount" 
                    className="form-control"
                    value={transferForm.toAccount}
                    onChange={(e) => handleFormChange('toAccount', e.target.value)}
                  >
                    <option value="">Select destination account</option>
                    <option value="Checking Account ****1234">Checking Account ****1234</option>
                    <option value="Savings Account ****5678">Savings Account ****5678</option>
                    <option value="External Account">External Account</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="amount">Amount:</label>
                  <input 
                    type="number" 
                    id="amount" 
                    className="form-control" 
                    placeholder="0.00"
                    step="0.01"
                    min="0.01"
                    value={transferForm.amount}
                    onChange={(e) => handleFormChange('amount', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="description">Description (Optional):</label>
                  <input 
                    type="text" 
                    id="description" 
                    className="form-control" 
                    placeholder="Transfer description"
                    value={transferForm.description}
                    onChange={(e) => handleFormChange('description', e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeModal} disabled={transferLoading}>
                Cancel
              </button>
              <button 
                className="btn" 
                onClick={handleTransferSubmit}
                disabled={transferLoading}
              >
                {transferLoading ? 'Processing...' : 'Transfer Funds'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Transactions() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    category: '',
    amountMin: '',
    amountMax: '',
    type: 'all' // all, income, expense
  });
  const [filteredTransactions, setFilteredTransactions] = useState<any[]>([]);

  useEffect(() => {
    console.log('Transactions useEffect: calling getTransactions');
    setLoading(true);
    getTransactions()
      .then((data) => {
        console.log('✅ Dynamic API - Transactions data received:', data);
        console.log('✅ Number of transactions:', data?.length || 0);
        if (data && data.length > 0) {
          console.log('✅ Sample transaction:', data[0]);
        }
        setTransactions(data || []);
        setFilteredTransactions([]);
        setLoading(false);
      })
      .catch((err) => {
        console.error('❌ API Error - Transactions failed:', err);
        console.log('🔄 Backend services may not be running. This will be a static demo until services start.');
        setError('Backend services unavailable. Please start the backend services for dynamic data.');
        setTransactions([]); // Use empty array to show we have no dynamic data
        setLoading(false);
      });
  }, []);

  const handleFilterSubmit = () => {
    // Use actual dynamic data from API
    console.log('🔄 Using dynamic API transactions:', transactions.length);
    console.log('🔄 Sample of API data:', transactions.slice(0, 2));
    
    const sourceData = transactions.length > 0 ? transactions : [];
    
    if (sourceData.length === 0) {
      alert('No transaction data available from the backend. Please check if the transaction service is running.');
      return;
    }
    
    let filtered = [...sourceData];
    
    console.log('=== DEBUGGING FILTER START ===');
    console.log('Source data:', sourceData);
    console.log('Current filters:', filters);
    console.log('Starting with filtered count:', filtered.length);
    
    // Show available date range in data
    const dates = sourceData.map(t => t.date).filter(d => d);
    const minDate = dates.length > 0 ? Math.min(...dates.map(d => new Date(d).getTime())) : null;
    const maxDate = dates.length > 0 ? Math.max(...dates.map(d => new Date(d).getTime())) : null;
    console.log('Available date range in data:', 
      minDate ? new Date(minDate).toISOString().split('T')[0] : 'N/A', 
      'to', 
      maxDate ? new Date(maxDate).toISOString().split('T')[0] : 'N/A'
    );
    console.log('Your filter date range:', filters.dateFrom, 'to', filters.dateTo);
    
    if (filters.dateFrom) {
      const beforeCount = filtered.length;
      const fromDate = new Date(filters.dateFrom);
      console.log('Filtering by date from:', fromDate);
      console.log('Filter dateFrom string:', filters.dateFrom);
      console.log('From date parsed to:', fromDate.toISOString(), 'Valid:', !isNaN(fromDate.getTime()));
      filtered = filtered.filter(t => {
        const transactionDate = new Date(t.date || '2025-08-09');
        console.log(`Comparing: "${t.date}" -> ${transactionDate.toISOString()} >= ${fromDate.toISOString()}`);
        const matches = transactionDate >= fromDate;
        console.log(`Transaction ${t.description} date "${t.date}" (${transactionDate}) >= ${filters.dateFrom} (${fromDate}):`, matches);
        return matches;
      });
      console.log(`Date From filter: ${beforeCount} -> ${filtered.length}`);
    }
    
    if (filters.dateTo) {
      const beforeCount = filtered.length;
      const toDate = new Date(filters.dateTo);
      console.log('Filtering by date to:', toDate);
      console.log('Filter dateTo string:', filters.dateTo);
      console.log('To date parsed to:', toDate.toISOString(), 'Valid:', !isNaN(toDate.getTime()));
      filtered = filtered.filter(t => {
        const transactionDate = new Date(t.date || '2025-08-09');
        console.log(`Comparing: "${t.date}" -> ${transactionDate.toISOString()} <= ${toDate.toISOString()}`);
        const matches = transactionDate <= toDate;
        console.log(`Transaction ${t.description} date "${t.date}" (${transactionDate}) <= ${filters.dateTo} (${toDate}):`, matches);
        return matches;
      });
      console.log(`Date To filter: ${beforeCount} -> ${filtered.length}`);
    }
    
    if (filters.category) {
      const beforeCount = filtered.length;
      console.log('Filtering by category:', filters.category);
      filtered = filtered.filter(t => {
        const transactionCategory = t.category || 'General';
        const matches = transactionCategory === filters.category;
        console.log(`Transaction ${t.description} category "${transactionCategory}" === "${filters.category}":`, matches);
        return matches;
      });
      console.log(`Category filter: ${beforeCount} -> ${filtered.length}`);
    }
    
    if (filters.amountMin) {
      const beforeCount = filtered.length;
      const min = parseFloat(filters.amountMin);
      console.log('Filtering by amount min:', min, 'Filter amountMin string:', filters.amountMin);
      filtered = filtered.filter(t => {
        const absAmount = Math.abs(t.amount);
        const matches = absAmount >= min;
        console.log(`Transaction ${t.description} amount $${t.amount} (abs: ${absAmount}) >= ${min}:`, matches);
        return matches;
      });
      console.log(`Amount Min filter: ${beforeCount} -> ${filtered.length}`);
    }
    
    if (filters.amountMax) {
      const beforeCount = filtered.length;
      const max = parseFloat(filters.amountMax);
      console.log('Filtering by amount max:', max, 'Filter amountMax string:', filters.amountMax);
      filtered = filtered.filter(t => {
        const absAmount = Math.abs(t.amount);
        const matches = absAmount <= max;
        console.log(`Transaction ${t.description} amount $${t.amount} (abs: ${absAmount}) <= ${max}:`, matches);
        return matches;
      });
      console.log(`Amount Max filter: ${beforeCount} -> ${filtered.length}`);
    }
    
    if (filters.type === 'income') {
      const beforeCount = filtered.length;
      console.log('Filtering for income only');
      filtered = filtered.filter(t => {
        const matches = t.amount >= 0;
        console.log(`Transaction ${t.description} amount ${t.amount} >= 0:`, matches);
        return matches;
      });
      console.log(`Income filter: ${beforeCount} -> ${filtered.length}`);
    } else if (filters.type === 'expense') {
      const beforeCount = filtered.length;
      console.log('Filtering for expenses only');
      filtered = filtered.filter(t => {
        const matches = t.amount < 0;
        console.log(`Transaction ${t.description} amount ${t.amount} < 0:`, matches);
        return matches;
      });
      console.log(`Expense filter: ${beforeCount} -> ${filtered.length}`);
    }
    
    console.log('=== FINAL RESULTS ===');
    console.log('Final filtered results:', filtered);
    console.log('Final count:', filtered.length);
    console.log('=== DEBUGGING FILTER END ===');
    
    setFilteredTransactions(filtered);
    setShowFilterModal(false);
    
    // Show user-friendly message with helpful information
    if (filtered.length === 0) {
      const availableDates = sourceData.map(t => t.date).filter(d => d).sort();
      const dateRange = availableDates.length > 0 ? 
        `Available dates: ${availableDates[0]} to ${availableDates[availableDates.length - 1]}` : 
        'No dates available';
      
      const availableCategories = [...new Set(sourceData.map(t => t.category || 'General'))];
      
      alert(`No transactions found matching your criteria.\n\n` +
            `Your filters: ${filters.dateFrom || 'any'} to ${filters.dateTo || 'any'}\n` +
            `Category: ${filters.category || 'any'}\n\n` +
            `${dateRange}\n` +
            `Available categories: ${availableCategories.join(', ')}\n\n` +
            `Check browser console for detailed debugging info.`);
    }
  };

  const handleExport = () => {
    // Use dynamic API data for export
    const dataToExport = filteredTransactions.length > 0 
      ? filteredTransactions 
      : transactions;
    
    if (dataToExport.length === 0) {
      alert('No transaction data available to export. Please check if the backend service is running.');
      return;
    }
    
    // Create CSV content
    const headers = ['Date', 'Description', 'Category', 'Amount'];
    const csvContent = [
      headers.join(','),
      ...dataToExport.map(transaction => [
        transaction.date || '2025-08-09',
        `"${transaction.description}"`,
        `"${transaction.category || 'General'}"`,
        transaction.amount
      ].join(','))
    ].join('\n');

    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const filename = filteredTransactions.length > 0 
      ? `filtered-transactions-${new Date().toISOString().split('T')[0]}.csv`
      : `transactions-${new Date().toISOString().split('T')[0]}.csv`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    const message = filteredTransactions.length > 0 
      ? `Filtered transaction data (${filteredTransactions.length} records) exported successfully!`
      : 'Transaction data exported successfully!';
    alert(message);
  };

  const closeFilterModal = () => {
    setShowFilterModal(false);
  };

  const handleFilterChange = (field: string, value: string) => {
    console.log(`🔄 Filter change: ${field} = "${value}"`);
    setFilters(prev => {
      const newFilters = {
        ...prev,
        [field]: value
      };
      console.log('🔄 Updated filters:', newFilters);
      return newFilters;
    });
  };

  const clearFilters = () => {
    setFilters({
      dateFrom: '',
      dateTo: '',
      category: '',
      amountMin: '',
      amountMax: '',
      type: 'all'
    });
    // Reset to show all transactions (including sample data if API data is empty)
    setFilteredTransactions([]);
  };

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

  // Show appropriate message based on data source
  const displayTransactions = filteredTransactions.length > 0 
    ? filteredTransactions 
    : transactions;

  return (
    <div className="page-container">
      <h1 className="page-title">Transaction History</h1>
      
      {error && (
        <div className="error-container" style={{marginBottom: '1rem', padding: '1rem', backgroundColor: '#fff3cd', border: '1px solid #ffeaa7', borderRadius: '5px'}}>
          <div style={{color: '#856404'}}>
            <strong>⚠️ Backend Connection Issue:</strong> {error}
            <br />
            <small>The website is currently in static mode. Start your Spring Boot backend services to see dynamic data.</small>
          </div>
        </div>
      )}
      
      <div className="transactions-container">
        <div className="transactions-header">
          <h2 className="transactions-title">
            All Transactions
            {transactions.length > 0 && !error && (
              <span style={{ fontSize: '0.8rem', color: '#28a745', marginLeft: '0.5rem' }}>
                ✅ Dynamic ({transactions.length} from API)
              </span>
            )}
            {transactions.length === 0 && (
              <span style={{ fontSize: '0.8rem', color: '#ffc107', marginLeft: '0.5rem' }}>
                ⚠️ No Backend Data
              </span>
            )}
            {filteredTransactions.length > 0 && (
              <span style={{ fontSize: '0.8rem', color: '#667eea', marginLeft: '0.5rem' }}>
                ({filteredTransactions.length} filtered)
              </span>
            )}
            {(filters.dateFrom || filters.dateTo || filters.category || filters.type !== 'all' || filters.amountMin || filters.amountMax) && (
              <span style={{ fontSize: '0.7rem', color: '#28a745', marginLeft: '0.5rem' }}>
                🔍 Filters Active
              </span>
            )}
          </h2>
          <div>
            {filteredTransactions.length > 0 && (
              <button 
                className="btn btn-secondary" 
                style={{marginRight: '1rem'}}
                onClick={clearFilters}
              >
                🗑️ Clear Filters
              </button>
            )}
            {transactions.length === 0 && (
              <button 
                className="btn btn-secondary" 
                style={{marginRight: '1rem'}}
                onClick={() => window.location.reload()}
              >
                🔄 Refresh Data
              </button>
            )}
            <button 
              className="btn btn-secondary" 
              style={{marginRight: '1rem'}}
              onClick={() => {
                console.log('🔍 Opening filter modal with current filters:', filters);
                setShowFilterModal(true);
              }}
              disabled={transactions.length === 0}
            >
              🔍 Filter
            </button>
            <button 
              className="btn" 
              onClick={handleExport}
              disabled={transactions.length === 0}
            >
              📊 Export
            </button>
          </div>
        </div>
        
        {displayTransactions.length > 0 ? (
          displayTransactions.map((transaction) => (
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
          ))
        ) : (
          <div className="text-center" style={{ padding: '2rem', color: '#666' }}>
            {filteredTransactions.length === 0 && transactions.length === 0 ? (
              <div>
                <h3>🚀 Ready for Dynamic Data!</h3>
                <p>No transaction data available from the backend API.</p>
                <p><strong>To make this dynamic:</strong></p>
                <ol style={{textAlign: 'left', display: 'inline-block', marginTop: '1rem'}}>
                  <li>Start your Spring Boot services (ports 8081-8084)</li>
                  <li>Start the API Gateway (port 8080)</li>
                  <li>Add real transaction data to your database</li>
                  <li>Refresh this page to see dynamic data</li>
                </ol>
                <p><small>The filter system is ready to work with real backend data!</small></p>
              </div>
            ) : (
              <div>
                <p>No transactions found matching your filters.</p>
                <button className="btn btn-secondary" onClick={clearFilters}>
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filter Modal */}
      {showFilterModal && (
        <div className="modal-overlay" onClick={closeFilterModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Filter Transactions</h2>
              <button className="modal-close" onClick={closeFilterModal}>&times;</button>
            </div>
            <div className="modal-body">
              {/* Filter Summary */}
              {(filters.dateFrom || filters.dateTo || filters.category || filters.type !== 'all' || filters.amountMin || filters.amountMax) && (
                <div className="filter-summary">
                  <h4>🔍 Active Filters:</h4>
                  <p>
                    {filters.dateFrom && `From: ${filters.dateFrom} `}
                    {filters.dateTo && `To: ${filters.dateTo} `}
                    {filters.category && `Category: ${filters.category} `}
                    {filters.type !== 'all' && `Type: ${filters.type === 'income' ? 'Income Only' : 'Expenses Only'} `}
                    {filters.amountMin && `Min: $${filters.amountMin} `}
                    {filters.amountMax && `Max: $${filters.amountMax} `}
                  </p>
                </div>
              )}

              <div className="filter-form">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="dateFrom">From Date:</label>
                    <input 
                      type="date" 
                      id="dateFrom" 
                      className="form-control"
                      value={filters.dateFrom || ''}
                      onChange={(e) => {
                        console.log('From date changed to:', e.target.value);
                        handleFilterChange('dateFrom', e.target.value);
                      }}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="dateTo">To Date:</label>
                    <input 
                      type="date" 
                      id="dateTo" 
                      className="form-control"
                      value={filters.dateTo || ''}
                      onChange={(e) => {
                        console.log('To date changed to:', e.target.value);
                        handleFilterChange('dateTo', e.target.value);
                      }}
                    />
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="category">Category:</label>
                    <select 
                      id="category" 
                      className="form-control"
                      value={filters.category || ''}
                      onChange={(e) => {
                        console.log('Category changed to:', e.target.value);
                        handleFilterChange('category', e.target.value);
                      }}
                    >
                      <option value="">All Categories</option>
                      <option value="Food & Dining">Food & Dining</option>
                      <option value="Groceries">Groceries</option>
                      <option value="Transportation">Transportation</option>
                      <option value="Income">Income</option>
                      <option value="Transfer">Transfer</option>
                      <option value="Shopping">Shopping</option>
                      <option value="Entertainment">Entertainment</option>
                      <option value="Bills & Utilities">Bills & Utilities</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Education">Education</option>
                      <option value="Travel">Travel</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="type">Transaction Type:</label>
                    <select 
                      id="type" 
                      className="form-control"
                      value={filters.type || 'all'}
                      onChange={(e) => {
                        console.log('Transaction type changed to:', e.target.value);
                        handleFilterChange('type', e.target.value);
                      }}
                    >
                      <option value="all">All Transactions</option>
                      <option value="income">Income Only</option>
                      <option value="expense">Expenses Only</option>
                    </select>
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="amountRange">Amount Range:</label>
                    <select 
                      id="amountRange" 
                      className="form-control"
                      value={`${filters.amountMin || ''}-${filters.amountMax || ''}`}
                      onChange={(e) => {
                        const [min, max] = e.target.value.split('-');
                        console.log('Amount range changed:', e.target.value, 'min:', min, 'max:', max);
                        handleFilterChange('amountMin', min || '');
                        handleFilterChange('amountMax', max || '');
                      }}
                    >
                      <option value="-">Any Amount</option>
                      <option value="0-10">$0 - $10 (Coffee: $4.50)</option>
                      <option value="10-50">$10 - $50 (Gas: $45.00)</option>
                      <option value="50-100">$50 - $100 (Groceries: $75.23, Restaurant: $89.45)</option>
                      <option value="100-500">$100 - $500 (Shopping: $156.78, Transfer: $200.00)</option>
                      <option value="500-1000">$500 - $1,000 (Freelance: $850.00)</option>
                      <option value="1000-3000">$1,000 - $3,000 (Salary: $2,500.00)</option>
                      <option value="3000-">$3,000+</option>
                      <option value="custom">Custom Range</option>
                    </select>
                    <small style={{color: '#666', fontSize: '11px'}}>Value: "{filters.amountMin}-{filters.amountMax}"</small>
                  </div>
                  <div className="form-group">
                    <label htmlFor="dateRange">Quick Date Range:</label>
                    <select 
                      id="dateRange" 
                      className="form-control"
                      onChange={(e) => {
                        const today = new Date();
                        let fromDate = '';
                        let toDate = today.toISOString().split('T')[0];
                        
                        switch(e.target.value) {
                          case 'today':
                            fromDate = toDate;
                            break;
                          case 'week':
                            const weekAgo = new Date(today);
                            weekAgo.setDate(today.getDate() - 7);
                            fromDate = weekAgo.toISOString().split('T')[0];
                            break;
                          case 'month':
                            const monthAgo = new Date(today);
                            monthAgo.setMonth(today.getMonth() - 1);
                            fromDate = monthAgo.toISOString().split('T')[0];
                            break;
                          case 'quarter':
                            const quarterAgo = new Date(today);
                            quarterAgo.setMonth(today.getMonth() - 3);
                            fromDate = quarterAgo.toISOString().split('T')[0];
                            break;
                          case 'year':
                            const yearAgo = new Date(today);
                            yearAgo.setFullYear(today.getFullYear() - 1);
                            fromDate = yearAgo.toISOString().split('T')[0];
                            break;
                          default:
                            fromDate = '';
                            toDate = '';
                        }
                        
                        handleFilterChange('dateFrom', fromDate);
                        handleFilterChange('dateTo', toDate);
                        e.target.value = ''; // Reset dropdown
                      }}
                    >
                      <option value="">Select Date Range</option>
                      <option value="today">Today</option>
                      <option value="week">Last 7 Days</option>
                      <option value="month">Last 30 Days</option>
                      <option value="quarter">Last 3 Months</option>
                      <option value="year">Last Year</option>
                    </select>
                  </div>
                </div>

                {/* Custom Amount Range Fields - Show only when custom is selected */}
                {`${filters.amountMin}-${filters.amountMax}` === 'custom-' && (
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="customAmountMin">Custom Min Amount:</label>
                      <input 
                        type="number" 
                        id="customAmountMin" 
                        className="form-control" 
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                        value={filters.amountMin}
                        onChange={(e) => handleFilterChange('amountMin', e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="customAmountMax">Custom Max Amount:</label>
                      <input 
                        type="number" 
                        id="customAmountMax" 
                        className="form-control" 
                        placeholder="1000.00"
                        step="0.01"
                        min="0"
                        value={filters.amountMax}
                        onChange={(e) => handleFilterChange('amountMax', e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={clearFilters} style={{marginRight: 'auto'}}>
                🗑️ Clear All
              </button>
              <button className="btn btn-secondary" onClick={closeFilterModal}>
                ✖️ Cancel
              </button>
              <button className="btn" onClick={handleFilterSubmit}>
                ✅ Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Loans() {
  const [loans, setLoans] = useState<any[]>([]);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [selectedLoan, setSelectedLoan] = useState<any>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    paymentAmount: '',
    paymentSource: '',
    paymentDate: new Date().toISOString().split('T')[0]
  });
  const [paymentLoading, setPaymentLoading] = useState(false);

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

  const handleViewDetails = (loan: any) => {
    setSelectedLoan(loan);
    setShowDetailsModal(true);
  };

  const handleMakePayment = (loan: any) => {
    setSelectedLoan(loan);
    setShowPaymentModal(true);
    // Pre-fill the payment amount with monthly payment
    setPaymentForm(prev => ({
      ...prev,
      paymentAmount: loan.monthlyPayment?.toFixed(2) || '0.00'
    }));
  };

  const closeModal = () => {
    setShowDetailsModal(false);
    setShowPaymentModal(false);
    setSelectedLoan(null);
    setPaymentForm({
      paymentAmount: '',
      paymentSource: '',
      paymentDate: new Date().toISOString().split('T')[0]
    });
  };

  const handlePaymentSubmit = async () => {
    if (!paymentForm.paymentSource || !paymentForm.paymentAmount) {
      alert('Please select a payment source and enter an amount');
      return;
    }

    const amount = parseFloat(paymentForm.paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid payment amount');
      return;
    }

    setPaymentLoading(true);
    try {
      // Simulate API call for payment
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      alert(`Payment successful! $${amount.toFixed(2)} paid towards ${selectedLoan?.type || 'loan'}`);
      closeModal();
      
      // Refresh loans data
      const data = await getLoans();
      setLoans(data);
    } catch (error) {
      alert('Payment failed. Please try again.');
      console.error('Payment error:', error);
    } finally {
      setPaymentLoading(false);
    }
  };

  const handlePaymentFormChange = (field: string, value: string) => {
    setPaymentForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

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
              <button 
                className="btn btn-secondary" 
                style={{marginRight: '1rem'}}
                onClick={() => handleViewDetails(loan)}
              >
                View Details
              </button>
              <button 
                className="btn"
                onClick={() => handleMakePayment(loan)}
              >
                Make Payment
              </button>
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

      {/* Loan Details Modal */}
      {showDetailsModal && selectedLoan && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Loan Details</h2>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="detail-item">
                <label>Loan Type:</label>
                <span>{selectedLoan.type || 'Personal Loan'}</span>
              </div>
              <div className="detail-item">
                <label>Current Balance:</label>
                <span className="balance-highlight">
                  ${selectedLoan.balance?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || '0.00'}
                </span>
              </div>
              <div className="detail-item">
                <label>Interest Rate:</label>
                <span>{selectedLoan.rate || 5.5}% APR</span>
              </div>
              <div className="detail-item">
                <label>Monthly Payment:</label>
                <span>${selectedLoan.monthlyPayment?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || '0.00'}</span>
              </div>
              <div className="detail-item">
                <label>Next Payment Due:</label>
                <span>{selectedLoan.nextPayment || 'N/A'}</span>
              </div>
              <div className="detail-item">
                <label>Original Amount:</label>
                <span>${(selectedLoan.originalAmount || selectedLoan.balance * 1.5)?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || '0.00'}</span>
              </div>
              <div className="detail-item">
                <label>Loan Status:</label>
                <span className="status-active">Current</span>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeModal}>Close</button>
              <button className="btn">View Payment History</button>
            </div>
          </div>
        </div>
      )}

      {/* Make Payment Modal */}
      {showPaymentModal && selectedLoan && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Make Loan Payment</h2>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="payment-form">
                <div className="detail-item">
                  <label>Loan Type:</label>
                  <span>{selectedLoan.type || 'Personal Loan'}</span>
                </div>
                <div className="detail-item">
                  <label>Outstanding Balance:</label>
                  <span>${selectedLoan.balance?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || '0.00'}</span>
                </div>
                <div className="detail-item">
                  <label>Monthly Payment Amount:</label>
                  <span>${selectedLoan.monthlyPayment?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || '0.00'}</span>
                </div>
                <div className="form-group">
                  <label htmlFor="paymentAmount">Payment Amount:</label>
                  <input 
                    type="number" 
                    id="paymentAmount" 
                    className="form-control" 
                    placeholder={selectedLoan.monthlyPayment?.toFixed(2) || '0.00'}
                    step="0.01"
                    min="0.01"
                    value={paymentForm.paymentAmount}
                    onChange={(e) => handlePaymentFormChange('paymentAmount', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="paymentSource">Payment From:</label>
                  <select 
                    id="paymentSource" 
                    className="form-control"
                    value={paymentForm.paymentSource}
                    onChange={(e) => handlePaymentFormChange('paymentSource', e.target.value)}
                  >
                    <option value="">Select source account</option>
                    <option value="Checking Account ****1234">Checking Account ****1234</option>
                    <option value="Savings Account ****5678">Savings Account ****5678</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="paymentDate">Payment Date:</label>
                  <input 
                    type="date" 
                    id="paymentDate" 
                    className="form-control" 
                    value={paymentForm.paymentDate}
                    onChange={(e) => handlePaymentFormChange('paymentDate', e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeModal} disabled={paymentLoading}>
                Cancel
              </button>
              <button 
                className="btn" 
                onClick={handlePaymentSubmit}
                disabled={paymentLoading}
              >
                {paymentLoading ? 'Processing...' : 'Make Payment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App
