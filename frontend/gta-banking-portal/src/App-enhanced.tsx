import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import './App-enhanced.css';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { realTimeService, type RealTimeData, type Notification } from './services/realTimeService';
import type { ComprehensiveBankingData, SystemNotification } from './services/comprehensiveBankingService';
import Login from './components/Login';
import MarketDataDashboard from './components/MarketDataDashboard';
import CreditScoreMonitor from './components/CreditScoreMonitor';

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
          <Route path="/accounts" element={<Accounts />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/loans" element={<Loans />} />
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
  showNotifications, 
  setShowNotifications, 
  comprehensiveData,
  unreadCount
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

  // Calculate critical alerts - placeholder for now
  const criticalAlerts = 0;

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
      case '/dashboard':
        return '🏦 GTA Finance Hub - Enhanced Banking Dashboard';
      case '/market':
        return '📈 Live Market Data';
      case '/credit':
        return '📊 Credit Score Monitor';
      case '/budget':
        return '💰 Smart Budget Planning';
      case '/investments':
        return '📊 Investment Portfolio';
      case '/bills':
        return '💳 Bill Pay Automation';
      case '/security':
        return '🛡️ Fraud Detection';
      case '/accounts':
        return 'Account Overview';
      case '/transactions':
        return 'Transaction History';
      case '/loans':
        return 'Loan Management';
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
        <Link to="/dashboard" className={location.pathname === '/dashboard' ? 'active' : ''}>
          🏠 Dashboard
        </Link>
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
  if (!comprehensiveData) {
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
        {/* System Status Overview */}
        <div className="dashboard-card system-overview">
          <h3>🎯 System Overview</h3>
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
function BudgetPlanningDashboard(_props: { comprehensiveData: ComprehensiveBankingData | null }) {
  return <div className="feature-dashboard">Budget Planning Dashboard - Coming Soon</div>;
}

function InvestmentPortfolioDashboard(_props: { comprehensiveData: ComprehensiveBankingData | null }) {
  return <div className="feature-dashboard">Investment Portfolio Dashboard - Coming Soon</div>;
}

function BillPayDashboard(_props: { comprehensiveData: ComprehensiveBankingData | null }) {
  return <div className="feature-dashboard">Bill Pay Dashboard - Coming Soon</div>;
}

function FraudDetectionDashboard(_props: { comprehensiveData: ComprehensiveBankingData | null }) {
  return <div className="feature-dashboard">Fraud Detection Dashboard - Coming Soon</div>;
}

function Accounts() {
  return <div>Accounts placeholder</div>;
}

function Transactions() {
  return <div>Transactions placeholder</div>;
}

function Loans() {
  return <div>Loans placeholder</div>;
}

export default App;
