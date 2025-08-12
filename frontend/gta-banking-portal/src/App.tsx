import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import './App.css';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { realTimeService, type RealTimeData, type Notification } from './services/realTimeService';
import type { ComprehensiveBankingData, SystemNotification } from './services/comprehensiveBankingService';
import Login from './components/Login';
import MarketDataDashboard from './components/MarketDataDashboard';
import CreditScoreMonitor from './components/CreditScoreMonitor';
import AccountsPage from './components/AccountsPage';
import TransactionsPage from './components/TransactionsPage';
import LoansPage from './components/LoansPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

function AppContent() {
  const { isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [systemNotifications, setSystemNotifications] = useState<SystemNotification[]>([]);
  const [comprehensiveData, setComprehensiveData] = useState<ComprehensiveBankingData | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<number>(0);
  
  useEffect(() => {
    if (!isAuthenticated) return;

    const unsubscribe = realTimeService.subscribe((data: RealTimeData) => {
      console.log('📡 Enhanced real-time data received:', data);
      
      // Update traditional notifications
      if (data.notifications) {
        setNotifications(prev => {
          const newNotifs = data.notifications!.filter(
            newNotif => !prev.some(existing => existing.id === newNotif.id)
          );
          return [...newNotifs, ...prev].slice(0, 10);
        });
      }

      // Update system notifications
      if (data.systemNotifications) {
        setSystemNotifications(data.systemNotifications);
      }

      // Update comprehensive banking data
      if (data.comprehensiveData) {
        setComprehensiveData(data.comprehensiveData);
      }
      
      setLastUpdate(data.timestamp);
    });

    return unsubscribe;
  }, [isAuthenticated]);
  
  if (!isAuthenticated) {
    return <Login />;
  }

  const unreadSystemNotifications = systemNotifications.filter(n => !n.dismissed).length;
  const criticalAlerts = systemNotifications.filter(n => n.priority === 'Critical' && !n.dismissed).length;

  return (
    <div className="app-container">
      <Header 
        notifications={notifications} 
        systemNotifications={systemNotifications}
        showNotifications={showNotifications}
        setShowNotifications={setShowNotifications}
        lastUpdate={lastUpdate}
        comprehensiveData={comprehensiveData}
        unreadCount={unreadSystemNotifications}
        criticalCount={criticalAlerts}
      />
      {showNotifications && (
        <EnhancedNotificationPanel 
          notifications={notifications}
          systemNotifications={systemNotifications}
          onClose={() => setShowNotifications(false)}
          onClearAll={() => {
            setNotifications([]);
            // Clear system notifications through the service
            systemNotifications.forEach(n => {
              if (!n.dismissed) {
                // Service method to dismiss notification would go here
              }
            });
          }}
        />
      )}
      <main className="main-content">
        <Routes>
          <Route path="/" element={<EnhancedDashboard comprehensiveData={comprehensiveData} />} />
          <Route path="/dashboard" element={<EnhancedDashboard comprehensiveData={comprehensiveData} />} />
          <Route path="/market" element={<MarketDataDashboard />} />
          <Route path="/credit" element={<CreditScoreMonitor />} />
          <Route path="/budget" element={<BudgetPlanningDashboard comprehensiveData={comprehensiveData} />} />
          <Route path="/investments" element={<InvestmentPortfolioDashboard comprehensiveData={comprehensiveData} />} />
          <Route path="/bills" element={<BillPayDashboard comprehensiveData={comprehensiveData} />} />
          <Route path="/security" element={<FraudDetectionDashboard comprehensiveData={comprehensiveData} />} />
          <Route path="/accounts" element={<AccountsPage />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/loans" element={<LoansPage />} />
        </Routes>
      </main>
      
      {/* Enhanced real-time status indicator */}
      <SystemStatusBar 
        comprehensiveData={comprehensiveData}
        lastUpdate={lastUpdate}
        criticalAlerts={criticalAlerts}
      />
    </div>
  );
}

function Header({ 
  notifications: _notifications, 
  systemNotifications,
  showNotifications, 
  setShowNotifications, 
  lastUpdate: _lastUpdate,
  comprehensiveData,
  unreadCount,
  criticalCount: _criticalCount 
}: {
  notifications: Notification[];
  systemNotifications: SystemNotification[];
  showNotifications: boolean;
  setShowNotifications: (show: boolean) => void;
  lastUpdate: number;
  comprehensiveData: ComprehensiveBankingData | null;
  unreadCount: number;
  criticalCount: number;
}) {
  const location = useLocation();
  const { user, logout } = useAuth();

  // Calculate critical alerts from system notifications
  const criticalAlerts = systemNotifications.filter(n => n.priority === 'Critical' && !n.dismissed).length;

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
      case '/dashboard':
        return '🏦 GTA Finance Hub - Enhanced Banking Dashboard';
      case '/accounts':
        return '🏦 Account Overview';
      case '/transactions':
        return '� Transaction History';
      case '/loans':
        return '💰 Loan Management';
      case '/market':
        return '� Live Market Data';
      case '/credit':
        return '� Credit Score Monitor';
      case '/budget':
        return '� Smart Budget Planning';
      case '/investments':
        return '📊 Investment Portfolio';
      case '/bills':
        return '💳 Bill Pay Automation';
      case '/security':
        return '🛡️ Fraud Detection';
      default:
        return 'GTA Finance Hub';
    }
  };

  return (
    <header className="app-header">
      <div className="header-left">
        <Link to="/" className="logo">
          <span className="logo-text">GTA Finance Hub</span>
          <span className="logo-subtitle">Real-Time Banking</span>
        </Link>
      </div>

      <nav className="main-nav">
        <Link to="/dashboard" className={location.pathname === '/dashboard' || location.pathname === '/' ? 'active' : ''}>
          🏠 Dashboard
        </Link>
        {/* Core Banking Features */}
        <Link to="/accounts" className={location.pathname === '/accounts' ? 'active' : ''}>
          🏦 Accounts
        </Link>
        <Link to="/transactions" className={location.pathname === '/transactions' ? 'active' : ''}>
          💳 Transactions
        </Link>
        <Link to="/loans" className={location.pathname === '/loans' ? 'active' : ''}>
          💰 Loans
        </Link>
        {/* Enhanced Features */}
        <Link to="/market" className={location.pathname === '/market' ? 'active' : ''}>
          📈 Markets
        </Link>
        <Link to="/credit" className={location.pathname === '/credit' ? 'active' : ''}>
          📊 Credit
        </Link>
        <Link to="/budget" className={location.pathname === '/budget' ? 'active' : ''}>
          💰 Budget
        </Link>
        <Link to="/investments" className={location.pathname === '/investments' ? 'active' : ''}>
          📊 Investments
        </Link>
        <Link to="/bills" className={location.pathname === '/bills' ? 'active' : ''}>
          💳 Bills
        </Link>
        <Link to="/security" className={location.pathname === '/security' ? 'active' : ''}>
          🛡️ Security
        </Link>
      </nav>

      <div className="header-right">
        {/* System health indicator */}
        {comprehensiveData?.systemStatus && (
          <div className="system-health">
            <div className={`health-indicator ${
              comprehensiveData.systemStatus.allServicesActive ? 'excellent' : 'warning'
            }`}>
              <div className="health-dot"></div>
              <span>{comprehensiveData.systemStatus.activeServices.length}/{comprehensiveData.systemStatus.activeServices.length + comprehensiveData.systemStatus.inactiveServices.length} Services</span>
            </div>
          </div>
        )}

        <button
          onClick={() => setShowNotifications(!showNotifications)}
          className={`notification-btn ${criticalAlerts > 0 ? 'critical' : unreadCount > 0 ? 'has-notifications' : ''}`}
          title={`${unreadCount} unread notifications${criticalAlerts > 0 ? `, ${criticalAlerts} critical` : ''}`}
        >
          🔔
          {unreadCount > 0 && (
            <span className={`notification-badge ${criticalAlerts > 0 ? 'critical' : ''}`}>
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        <div className="user-menu">
          <span className="user-name">👤 {user?.username}</span>
          <button onClick={logout} className="logout-btn" title="Logout">
            🚪
          </button>
        </div>
      </div>

      <div className="page-title">
        <h1>{getPageTitle()}</h1>
      </div>
    </header>
  );
}

// Enhanced Notification Panel Component
function EnhancedNotificationPanel({ 
  notifications, 
  systemNotifications, 
  onClose, 
  onClearAll 
}: {
  notifications: Notification[];
  systemNotifications: SystemNotification[];
  onClose: () => void;
  onClearAll: () => void;
}) {
  const [selectedTab, setSelectedTab] = useState<'system' | 'traditional'>('system');
  const unreadSystemNotifications = systemNotifications.filter(n => !n.dismissed);

  return (
    <div className="notification-panel">
      <div className="notification-header">
        <h3>📢 Notifications</h3>
        <div className="notification-tabs">
          <button
            className={selectedTab === 'system' ? 'active' : ''}
            onClick={() => setSelectedTab('system')}
          >
            System ({unreadSystemNotifications.length})
          </button>
          <button
            className={selectedTab === 'traditional' ? 'active' : ''}
            onClick={() => setSelectedTab('traditional')}
          >
            Traditional ({notifications.length})
          </button>
        </div>
        <div className="notification-actions">
          <button onClick={onClearAll} className="clear-all-btn">Clear All</button>
          <button onClick={onClose} className="close-btn">×</button>
        </div>
      </div>

      <div className="notification-content">
        {selectedTab === 'system' && (
          <div className="system-notifications">
            {unreadSystemNotifications.length === 0 ? (
              <p className="no-notifications">No active system notifications</p>
            ) : (
              unreadSystemNotifications.map((notification) => (
                <div 
                  key={notification.id} 
                  className={`notification-item system ${notification.priority.toLowerCase()}`}
                >
                  <div className="notification-priority">
                    {notification.priority === 'Critical' ? '🚨' :
                     notification.priority === 'High' ? '⚠️' :
                     notification.priority === 'Medium' ? '💡' : 'ℹ️'}
                  </div>
                  <div className="notification-content-text">
                    <div className="notification-title">{notification.title}</div>
                    <div className="notification-message">{notification.message}</div>
                    <div className="notification-meta">
                      <span className="category">{notification.category}</span>
                      <span className="time">{new Date(notification.timestamp).toLocaleString()}</span>
                      {notification.actionRequired && <span className="action-required">Action Required</span>}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {selectedTab === 'traditional' && (
          <div className="traditional-notifications">
            {notifications.length === 0 ? (
              <p className="no-notifications">No recent notifications</p>
            ) : (
              notifications.map((notification) => (
                <div key={notification.id} className={`notification-item ${notification.type}`}>
                  <div className="notification-icon">
                    {notification.type === 'success' ? '✅' :
                     notification.type === 'warning' ? '⚠️' :
                     notification.type === 'error' ? '❌' : 'ℹ️'}
                  </div>
                  <div className="notification-content-text">
                    <div className="notification-title">{notification.title}</div>
                    <div className="notification-message">{notification.message}</div>
                    <div className="notification-time">
                      {new Date(notification.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Enhanced Dashboard Component
function EnhancedDashboard({ comprehensiveData }: { comprehensiveData: ComprehensiveBankingData | null }) {
  const { token } = useAuth();
  const [accountSummary, setAccountSummary] = useState<any>(null);

  useEffect(() => {
    const fetchAccountSummary = async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
        
        const response = await fetch('http://localhost:3001/api/accounts', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (response.ok) {
          const data = await response.json();
          console.log('✅ Account Summary Data:', data);
          setAccountSummary(data);
        } else {
          throw new Error(`HTTP ${response.status}`);
        }
      } catch (err) {
        console.log('⚠️ Using fallback account data:', err);
        // Use mock data as fallback
        setAccountSummary({
          accounts: [
            { id: 1, name: 'Primary Checking', type: 'checking', balance: 15420.50 },
            { id: 2, name: 'High-Yield Savings', type: 'savings', balance: 45890.25 },
            { id: 3, name: 'Travel Rewards Card', type: 'credit', balance: -2340.75, creditLimit: 10000 }
          ],
          summary: {
            totalBalance: 61310.75,
            totalAccounts: 3,
            totalChecking: 15420.50,
            totalSavings: 45890.25
          },
          monthlyIncome: 8500.00,
          monthlyExpenses: 4200.00
        });
      }
    };

    if (token) {
      fetchAccountSummary();
    }
  }, [token]);

  if (!comprehensiveData || !accountSummary) {
    return (
      <div className="dashboard">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <h2>🚀 Initializing Comprehensive Banking Services...</h2>
          <p>Loading market data, credit monitoring, budget planning, and more...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="enhanced-dashboard">
      <div className="dashboard-grid">
        {/* Account Balance Overview */}
        <div className="dashboard-card account-overview">
          <h3>🏦 Account Overview</h3>
          <div className="account-summary">
            <div className="total-balance">
              <span className="amount">
                ${(accountSummary?.summary?.totalBalance || accountSummary?.totalBalance)?.toLocaleString() || '0'}
              </span>
              <span className="label">Total Balance</span>
            </div>
            <div className="account-items">
              {accountSummary.accounts?.slice(0, 3).map((account: any) => (
                <div key={account.id} className="account-item">
                  <span className="account-name">{account.name}</span>
                  <span className={`account-balance ${account.balance < 0 ? 'negative' : 'positive'}`}>
                    ${Math.abs(account.balance).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
            <Link to="/accounts" className="view-all-link">
              Go to Accounts →
            </Link>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="dashboard-card transactions-preview">
          <h3>💳 Recent Transactions</h3>
          <div className="transaction-items">
            <div className="transaction-item">
              <span className="merchant">Amazon Purchase</span>
              <span className="amount negative">-$89.99</span>
            </div>
            <div className="transaction-item">
              <span className="merchant">Salary Deposit</span>
              <span className="amount positive">+$4,250.00</span>
            </div>
            <div className="transaction-item">
              <span className="merchant">Grocery Store</span>
              <span className="amount negative">-$156.42</span>
            </div>
          </div>
          <Link to="/transactions" className="view-all-link">View All Transactions →</Link>
        </div>

        {/* Loans Summary */}
        <div className="dashboard-card loans-preview">
          <h3>💰 Loan Summary</h3>
          <div className="loans-stats">
            <div className="loan-stat">
              <span className="amount">$297,500</span>
              <span className="label">Total Outstanding</span>
            </div>
            <div className="loan-stat">
              <span className="amount">$3,656</span>
              <span className="label">Monthly Payments</span>
            </div>
          </div>
          <Link to="/loans" className="view-all-link">View All Loans →</Link>
        </div>

        {/* System Status Overview */}
        <div className="dashboard-card system-overview">
          <h3>🎯 System Status</h3>
          <div className="system-stats">
            <div className="stat">
              <span className="stat-value">{comprehensiveData.systemStatus.activeServices.length}</span>
              <span className="stat-label">Active Services</span>
            </div>
            <div className="stat">
              <span className="stat-value">
                {comprehensiveData.systemStatus.allServicesActive ? '✅' : '⚠️'}
              </span>
              <span className="stat-label">System Status</span>
            </div>
            <div className="stat">
              <span className="stat-value">
                {new Date(comprehensiveData.lastUpdated).toLocaleTimeString()}
              </span>
              <span className="stat-label">Last Update</span>
            </div>
          </div>
        </div>

        {/* Market Data Preview */}
        {comprehensiveData.marketData && (
          <div className="dashboard-card market-preview">
            <h3>📈 Market Highlights</h3>
            <div className="market-highlights">
              {comprehensiveData.marketData.stocks.slice(0, 3).map((stock) => (
                <div key={stock.symbol} className="market-item">
                  <span className="symbol">{stock.symbol}</span>
                  <span className="price">${stock.price}</span>
                  <span className={`change ${stock.changePercent >= 0 ? 'positive' : 'negative'}`}>
                    {stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
                  </span>
                </div>
              ))}
            </div>
            <Link to="/market" className="view-all-link">View All Markets →</Link>
          </div>
        )}

        {/* Credit Score Preview */}
        {comprehensiveData.creditScore && (
          <div className="dashboard-card credit-preview">
            <h3>📊 Credit Score</h3>
            <div className="credit-display">
              <div className="credit-score-large">{comprehensiveData.creditScore.currentScore}</div>
              <div className="credit-range">{comprehensiveData.creditScore.scoreRange}</div>
              {comprehensiveData.creditScore.change !== 0 && (
                <div className={`credit-change ${comprehensiveData.creditScore.change > 0 ? 'positive' : 'negative'}`}>
                  {comprehensiveData.creditScore.change > 0 ? '+' : ''}{comprehensiveData.creditScore.change} pts
                </div>
              )}
            </div>
            <Link to="/credit" className="view-all-link">View Details →</Link>
          </div>
        )}

        {/* Budget Overview */}
        {comprehensiveData.budget && (
          <div className="dashboard-card budget-preview">
            <h3>💰 Budget Status</h3>
            <div className="budget-stats">
              <div className="budget-stat">
                <span className="amount">${comprehensiveData.budget.totalSpent.toLocaleString()}</span>
                <span className="label">Spent This Month</span>
              </div>
              <div className="budget-stat">
                <span className="amount">${comprehensiveData.budget.totalRemaining.toLocaleString()}</span>
                <span className="label">Remaining</span>
              </div>
              <div className="budget-progress">
                <div 
                  className="progress-bar" 
                  style={{ 
                    width: `${(comprehensiveData.budget.totalSpent / comprehensiveData.budget.totalBudget) * 100}%` 
                  }}
                ></div>
              </div>
            </div>
            <Link to="/budget" className="view-all-link">Manage Budget →</Link>
          </div>
        )}

        {/* Investment Portfolio Preview */}
        {comprehensiveData.portfolio && (
          <div className="dashboard-card portfolio-preview">
            <h3>📊 Portfolio</h3>
            <div className="portfolio-stats">
              <div className="portfolio-value">
                ${comprehensiveData.portfolio.summary.totalValue.toLocaleString()}
              </div>
              <div className={`day-change ${comprehensiveData.portfolio.summary.dayChange >= 0 ? 'positive' : 'negative'}`}>
                {comprehensiveData.portfolio.summary.dayChange >= 0 ? '+' : ''}
                ${Math.abs(comprehensiveData.portfolio.summary.dayChange).toFixed(2)} 
                ({comprehensiveData.portfolio.summary.dayChangePercent >= 0 ? '+' : ''}
                {comprehensiveData.portfolio.summary.dayChangePercent.toFixed(2)}%)
              </div>
            </div>
            <Link to="/investments" className="view-all-link">View Portfolio →</Link>
          </div>
        )}

        {/* Security Alerts */}
        {comprehensiveData.fraudDetection && (
          <div className="dashboard-card security-preview">
            <h3>🛡️ Security Status</h3>
            <div className="security-stats">
              <div className="security-score">
                Risk Level: 
                <span className={`risk-level ${
                  comprehensiveData.fraudDetection.securityMetrics.riskScore < 30 ? 'low' :
                  comprehensiveData.fraudDetection.securityMetrics.riskScore < 70 ? 'medium' : 'high'
                }`}>
                  {comprehensiveData.fraudDetection.securityMetrics.riskScore < 30 ? 'Low' :
                   comprehensiveData.fraudDetection.securityMetrics.riskScore < 70 ? 'Medium' : 'High'}
                </span>
              </div>
              <div className="active-alerts">
                {comprehensiveData.fraudDetection.alerts.filter(a => a.status === 'Active').length} Active Alerts
              </div>
            </div>
            <Link to="/security" className="view-all-link">Security Center →</Link>
          </div>
        )}
      </div>
    </div>
  );
}

// System Status Bar Component
function SystemStatusBar({ 
  comprehensiveData, 
  lastUpdate, 
  criticalAlerts 
}: {
  comprehensiveData: ComprehensiveBankingData | null;
  lastUpdate: number;
  criticalAlerts: number;
}) {
  return (
    <div className={`system-status-bar ${criticalAlerts > 0 ? 'critical-alerts' : ''}`}>
      <div className="status-section">
        <div className="status-dot active"></div>
        <span>Real-Time Services Active</span>
      </div>
      
      {comprehensiveData?.systemStatus && (
        <div className="status-section">
          <span>{comprehensiveData.systemStatus.activeServices.length}/{comprehensiveData.systemStatus.activeServices.length + comprehensiveData.systemStatus.inactiveServices.length} Services Online</span>
        </div>
      )}

      <div className="status-section">
        <span>Last Update: {lastUpdate ? new Date(lastUpdate).toLocaleTimeString() : 'Never'}</span>
      </div>

      {criticalAlerts > 0 && (
        <div className="status-section critical">
          <span>🚨 {criticalAlerts} Critical Alert{criticalAlerts > 1 ? 's' : ''}</span>
        </div>
      )}

      <div className="status-actions">
        <button 
          onClick={() => realTimeService.simulateLiveTransaction()}
          className="btn-simulate"
          title="Simulate Live Transaction (Demo)"
        >
          ⚡ Demo Transaction
        </button>
        <button 
          onClick={() => realTimeService.refresh()}
          className="btn-refresh"
          title="Refresh All Data"
        >
          🔄 Refresh
        </button>
      </div>
    </div>
  );
}

// Placeholder components for other features
function BudgetPlanningDashboard({ comprehensiveData: _comprehensiveData }: { comprehensiveData: ComprehensiveBankingData | null }) {
  return <div className="feature-dashboard">Budget Planning Dashboard - Coming Soon</div>;
}

function InvestmentPortfolioDashboard({ comprehensiveData: _comprehensiveData }: { comprehensiveData: ComprehensiveBankingData | null }) {
  return <div className="feature-dashboard">Investment Portfolio Dashboard - Coming Soon</div>;
}

function BillPayDashboard({ comprehensiveData: _comprehensiveData }: { comprehensiveData: ComprehensiveBankingData | null }) {
  return <div className="feature-dashboard">Bill Pay Dashboard - Coming Soon</div>;
}

function FraudDetectionDashboard({ comprehensiveData: _comprehensiveData }: { comprehensiveData: ComprehensiveBankingData | null }) {
  return <div className="feature-dashboard">Fraud Detection Dashboard - Coming Soon</div>;
}

export default App;
