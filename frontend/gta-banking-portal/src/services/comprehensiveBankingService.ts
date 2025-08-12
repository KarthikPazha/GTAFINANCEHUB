import { marketDataService, type MarketData, type CurrencyRate, type CommodityPrice } from './marketDataService';
import { creditScoreService, type CreditScoreData } from './creditScoreService';
import { budgetPlanningService, type BudgetData } from './budgetPlanningService';
import { investmentPortfolioService, type PortfolioData } from './investmentPortfolioService';
import { billPayAutomationService, type BillPayData } from './billPayAutomationService';
import { fraudDetectionService, type FraudData } from './fraudDetectionService';
import api from './apiClient';

export interface ComprehensiveBankingData {
  marketData: {
    stocks: MarketData[];
    currencies: CurrencyRate[];
    commodities: CommodityPrice[];
    timestamp: number;
  } | null;
  creditScore: CreditScoreData | null;
  budget: BudgetData | null;
  portfolio: PortfolioData | null;
  billPay: BillPayData | null;
  fraudDetection: FraudData | null;
  accounts: any[];
  transactions: any[];
  loans: any[];
  lastUpdated: string;
  systemStatus: {
    allServicesActive: boolean;
    activeServices: string[];
    inactiveServices: string[];
    errorCount: number;
  };
}

export interface SystemNotification {
  id: string;
  type: 'market_alert' | 'credit_update' | 'budget_warning' | 'investment_alert' | 'bill_reminder' | 'fraud_alert' | 'system_update';
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  title: string;
  message: string;
  timestamp: string;
  category: string;
  actionRequired: boolean;
  dismissed: boolean;
  data?: any;
}

class ComprehensiveBankingService {
  private bankingData: ComprehensiveBankingData | null = null;
  private notifications: SystemNotification[] = [];
  private listeners: ((data: ComprehensiveBankingData) => void)[] = [];
  private notificationListeners: ((notifications: SystemNotification[]) => void)[] = [];
  private unsubscribeCallbacks: (() => void)[] = [];
  private isStarted: boolean = false;

  async startAllServices() {
    if (this.isStarted) return;
    
    console.log('🚀 Starting Comprehensive Banking Services...');
    this.isStarted = true;

    try {
      // Start all individual services
      marketDataService.startLiveUpdates();
      creditScoreService.startMonitoring();
      budgetPlanningService.startBudgetTracking();
      investmentPortfolioService.startPortfolioTracking();
      billPayAutomationService.startBillPayTracking();
      fraudDetectionService.startFraudMonitoring();

      // Subscribe to all services
      this.subscribeToServices();

      // Load backend data
      await this.loadBackendData();

      console.log('✅ All banking services started successfully!');
      
      // Generate welcome notification
      this.addNotification({
        type: 'system_update',
        priority: 'High',
        title: 'Banking Services Activated',
        message: 'All real-time banking features are now active and monitoring your accounts.',
        category: 'System',
        actionRequired: false
      });

    } catch (error) {
      console.error('❌ Error starting banking services:', error);
      this.addNotification({
        type: 'system_update',
        priority: 'Critical',
        title: 'Service Startup Error',
        message: 'Some banking services failed to start. Please refresh the page.',
        category: 'System',
        actionRequired: true
      });
    }
  }

  private subscribeToServices() {
    // Market Data subscription
    const unsubMarket = marketDataService.subscribe((data) => {
      this.updateBankingData({ marketData: data });
      this.checkMarketAlerts(data);
    });
    this.unsubscribeCallbacks.push(unsubMarket);

    // Credit Score subscription  
    const unsubCredit = creditScoreService.subscribe((data) => {
      this.updateBankingData({ creditScore: data });
      this.checkCreditAlerts(data);
    });
    this.unsubscribeCallbacks.push(unsubCredit);

    // Budget subscription
    const unsubBudget = budgetPlanningService.subscribe((data) => {
      this.updateBankingData({ budget: data });
      this.checkBudgetAlerts(data);
    });
    this.unsubscribeCallbacks.push(unsubBudget);

    // Portfolio subscription
    const unsubPortfolio = investmentPortfolioService.subscribe((data) => {
      this.updateBankingData({ portfolio: data });
      this.checkInvestmentAlerts(data);
    });
    this.unsubscribeCallbacks.push(unsubPortfolio);

    // Bill Pay subscription
    const unsubBillPay = billPayAutomationService.subscribe((data) => {
      this.updateBankingData({ billPay: data });
      this.checkBillAlerts(data);
    });
    this.unsubscribeCallbacks.push(unsubBillPay);

    // Fraud Detection subscription
    const unsubFraud = fraudDetectionService.subscribe((data) => {
      this.updateBankingData({ fraudDetection: data });
      this.checkFraudAlerts(data);
    });
    this.unsubscribeCallbacks.push(unsubFraud);
  }

  private async loadBackendData() {
    try {
      console.log('📡 Loading backend data...');
      
      // Load accounts, transactions, and loans from backend
      const [accountsResponse, transactionsResponse, loansResponse] = await Promise.allSettled([
        api.get('/accounts'),
        api.get('/transactions'),
        api.get('/loans')
      ]);

      const accounts = accountsResponse.status === 'fulfilled' ? accountsResponse.value.data : [];
      const transactions = transactionsResponse.status === 'fulfilled' ? transactionsResponse.value.data : [];
      const loans = loansResponse.status === 'fulfilled' ? loansResponse.value.data : [];

      console.log('✅ Backend data loaded successfully');
      
      this.updateBankingData({ accounts, transactions, loans });

    } catch (error) {
      console.error('❌ Error loading backend data:', error);
      // Continue with empty data - services will still work
      this.updateBankingData({ accounts: [], transactions: [], loans: [] });
    }
  }

  private updateBankingData(updates: Partial<ComprehensiveBankingData>) {
    if (!this.bankingData) {
      this.bankingData = {
        marketData: null,
        creditScore: null,
        budget: null,
        portfolio: null,
        billPay: null,
        fraudDetection: null,
        accounts: [],
        transactions: [],
        loans: [],
        lastUpdated: new Date().toISOString(),
        systemStatus: {
          allServicesActive: false,
          activeServices: [],
          inactiveServices: [],
          errorCount: 0
        }
      };
    }

    // Update data
    this.bankingData = {
      ...this.bankingData,
      ...updates,
      lastUpdated: new Date().toISOString()
    };

    // Update system status
    this.updateSystemStatus();

    // Notify listeners
    this.notifyListeners(this.bankingData);
  }

  private updateSystemStatus() {
    if (!this.bankingData) return;

    const activeServices: string[] = [];
    const inactiveServices: string[] = [];

    // Check which services have data
    if (this.bankingData.marketData) activeServices.push('Market Data');
    else inactiveServices.push('Market Data');

    if (this.bankingData.creditScore) activeServices.push('Credit Monitoring');
    else inactiveServices.push('Credit Monitoring');

    if (this.bankingData.budget) activeServices.push('Budget Planning');
    else inactiveServices.push('Budget Planning');

    if (this.bankingData.portfolio) activeServices.push('Investment Portfolio');
    else inactiveServices.push('Investment Portfolio');

    if (this.bankingData.billPay) activeServices.push('Bill Pay Automation');
    else inactiveServices.push('Bill Pay Automation');

    if (this.bankingData.fraudDetection) activeServices.push('Fraud Detection');
    else inactiveServices.push('Fraud Detection');

    this.bankingData.systemStatus = {
      allServicesActive: inactiveServices.length === 0,
      activeServices,
      inactiveServices,
      errorCount: 0 // Can be enhanced with actual error tracking
    };
  }

  // Alert checking methods
  private checkMarketAlerts(data: any) {
    if (!data.stocks) return;

    data.stocks.forEach((stock: MarketData) => {
      if (Math.abs(stock.changePercent) > 5) {
        this.addNotification({
          type: 'market_alert',
          priority: Math.abs(stock.changePercent) > 10 ? 'High' : 'Medium',
          title: `${stock.symbol} Price Alert`,
          message: `${stock.symbol} is ${stock.changePercent > 0 ? 'up' : 'down'} ${Math.abs(stock.changePercent).toFixed(1)}% today`,
          category: 'Market Data',
          actionRequired: false,
          data: stock
        });
      }
    });
  }

  private checkCreditAlerts(data: CreditScoreData) {
    if (Math.abs(data.change) >= 10) {
      this.addNotification({
        type: 'credit_update',
        priority: 'High',
        title: 'Credit Score Updated',
        message: `Your credit score has ${data.change > 0 ? 'increased' : 'decreased'} by ${Math.abs(data.change)} points`,
        category: 'Credit Monitoring',
        actionRequired: data.change < 0,
        data
      });
    }

    // Check for alerts
    const unacknowledgedAlerts = data.alerts.filter(alert => !alert.acknowledged);
    unacknowledgedAlerts.forEach(alert => {
      if (alert.severity === 'Critical' || alert.severity === 'Warning') {
        this.addNotification({
          type: 'credit_update',
          priority: alert.severity === 'Critical' ? 'Critical' : 'High',
          title: alert.title,
          message: alert.message,
          category: 'Credit Monitoring',
          actionRequired: alert.severity === 'Critical',
          data: alert
        });
      }
    });
  }

  private checkBudgetAlerts(data: BudgetData) {
    // Check for overspending
    const overspentCategories = data.categories.filter(cat => cat.status === 'Over Budget');
    overspentCategories.forEach(category => {
      this.addNotification({
        type: 'budget_warning',
        priority: 'High',
        title: `${category.name} Over Budget`,
        message: `You've exceeded your ${category.name} budget by $${Math.abs(category.remaining)}`,
        category: 'Budget Planning',
        actionRequired: true,
        data: category
      });
    });

    // Check insights for actionable items
    const actionableInsights = data.insights.filter(insight => insight.actionable && insight.impact === 'High');
    actionableInsights.forEach(insight => {
      this.addNotification({
        type: 'budget_warning',
        priority: 'Medium',
        title: insight.title,
        message: insight.description,
        category: 'Budget Planning',
        actionRequired: true,
        data: insight
      });
    });
  }

  private checkInvestmentAlerts(data: PortfolioData) {
    // Check for significant portfolio changes
    if (Math.abs(data.summary.dayChangePercent) > 3) {
      this.addNotification({
        type: 'investment_alert',
        priority: Math.abs(data.summary.dayChangePercent) > 5 ? 'High' : 'Medium',
        title: 'Portfolio Alert',
        message: `Your portfolio is ${data.summary.dayChangePercent > 0 ? 'up' : 'down'} ${Math.abs(data.summary.dayChangePercent).toFixed(1)}% today`,
        category: 'Investment Portfolio',
        actionRequired: false,
        data: data.summary
      });
    }

    // Check for high-priority recommendations
    const urgentRecommendations = data.recommendations.filter(rec => rec.priority === 'High');
    urgentRecommendations.forEach(rec => {
      this.addNotification({
        type: 'investment_alert',
        priority: 'Medium',
        title: rec.title,
        message: rec.description,
        category: 'Investment Portfolio',
        actionRequired: true,
        data: rec
      });
    });
  }

  private checkBillAlerts(data: BillPayData) {
    // Process bill pay alerts
    data.alerts.filter(alert => !alert.acknowledged).forEach(alert => {
      this.addNotification({
        type: 'bill_reminder',
        priority: alert.severity === 'Critical' ? 'Critical' : 'High',
        title: alert.title,
        message: alert.message,
        category: 'Bill Pay',
        actionRequired: alert.actionRequired,
        data: alert
      });
    });
  }

  private checkFraudAlerts(data: FraudData) {
    // Process fraud alerts
    const activeAlerts = data.alerts.filter(alert => alert.status === 'Active');
    activeAlerts.forEach(alert => {
      this.addNotification({
        type: 'fraud_alert',
        priority: alert.severity === 'Critical' ? 'Critical' : 'High',
        title: alert.title,
        message: alert.description,
        category: 'Security',
        actionRequired: true,
        data: alert
      });
    });
  }

  private addNotification(notification: Omit<SystemNotification, 'id' | 'timestamp' | 'dismissed'>) {
    // Check for duplicate notifications (same title and type in last 5 minutes)
    const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
    const isDuplicate = this.notifications.some(existing => 
      existing.title === notification.title &&
      existing.type === notification.type &&
      new Date(existing.timestamp).getTime() > fiveMinutesAgo
    );

    if (isDuplicate) return;

    const newNotification: SystemNotification = {
      id: `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      ...notification,
      timestamp: new Date().toISOString(),
      dismissed: false
    };

    this.notifications.unshift(newNotification);
    
    // Keep only last 50 notifications
    if (this.notifications.length > 50) {
      this.notifications = this.notifications.slice(0, 50);
    }

    this.notifyNotificationListeners(this.notifications);
  }

  // Public methods
  subscribe(callback: (data: ComprehensiveBankingData) => void) {
    this.listeners.push(callback);
    
    // Send current data immediately if available
    if (this.bankingData) {
      callback(this.bankingData);
    }
    
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }

  subscribeToNotifications(callback: (notifications: SystemNotification[]) => void) {
    this.notificationListeners.push(callback);
    
    // Send current notifications immediately
    callback(this.notifications);
    
    return () => {
      this.notificationListeners = this.notificationListeners.filter(listener => listener !== callback);
    };
  }

  private notifyListeners(data: ComprehensiveBankingData) {
    this.listeners.forEach(listener => listener(data));
  }

  private notifyNotificationListeners(notifications: SystemNotification[]) {
    this.notificationListeners.forEach(listener => listener(notifications));
  }

  getBankingData(): ComprehensiveBankingData | null {
    return this.bankingData;
  }

  getNotifications(): SystemNotification[] {
    return this.notifications;
  }

  dismissNotification(notificationId: string) {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.dismissed = true;
      this.notifyNotificationListeners(this.notifications);
    }
  }

  clearAllNotifications() {
    this.notifications = this.notifications.map(n => ({ ...n, dismissed: true }));
    this.notifyNotificationListeners(this.notifications);
  }

  async stopAllServices() {
    if (!this.isStarted) return;

    console.log('⏹️ Stopping all banking services...');
    
    // Unsubscribe from all services
    this.unsubscribeCallbacks.forEach(unsubscribe => unsubscribe());
    this.unsubscribeCallbacks = [];

    // Stop individual services
    marketDataService.stopLiveUpdates();
    creditScoreService.stopMonitoring();
    budgetPlanningService.stopBudgetTracking();
    investmentPortfolioService.stopPortfolioTracking();
    billPayAutomationService.stopBillPayTracking();
    fraudDetectionService.stopFraudMonitoring();

    this.isStarted = false;
    console.log('✅ All banking services stopped');
  }

  // Additional utility methods
  getSystemHealthStatus(): {
    status: 'Excellent' | 'Good' | 'Fair' | 'Poor';
    activeServices: number;
    totalServices: number;
    uptime: string;
    lastUpdate: string;
  } {
    if (!this.bankingData) {
      return {
        status: 'Poor',
        activeServices: 0,
        totalServices: 6,
        uptime: '0%',
        lastUpdate: 'Never'
      };
    }

    const { activeServices, inactiveServices } = this.bankingData.systemStatus;
    const totalServices = activeServices.length + inactiveServices.length;
    const activeCount = activeServices.length;
    
    let status: 'Excellent' | 'Good' | 'Fair' | 'Poor';
    if (activeCount === totalServices) status = 'Excellent';
    else if (activeCount >= totalServices * 0.8) status = 'Good';
    else if (activeCount >= totalServices * 0.6) status = 'Fair';
    else status = 'Poor';

    const uptime = `${Math.round((activeCount / totalServices) * 100)}%`;

    return {
      status,
      activeServices: activeCount,
      totalServices,
      uptime,
      lastUpdate: this.bankingData.lastUpdated
    };
  }

  // Force refresh all data
  async forceRefresh() {
    console.log('🔄 Force refreshing all services...');
    
    if (this.isStarted) {
      // Reload backend data
      await this.loadBackendData();
      
      // Services will automatically update on their next cycle
      this.addNotification({
        type: 'system_update',
        priority: 'Low',
        title: 'Data Refreshed',
        message: 'All banking data has been refreshed successfully.',
        category: 'System',
        actionRequired: false
      });
    }
  }
}

export const comprehensiveBankingService = new ComprehensiveBankingService();
