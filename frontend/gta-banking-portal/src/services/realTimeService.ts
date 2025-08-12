import { getDashboardSummary } from './dashboardService';
import { getTransactions } from './transactionService';
import { getLoans } from './loanService';
import { comprehensiveBankingService, type ComprehensiveBankingData, type SystemNotification } from './comprehensiveBankingService';

export interface RealTimeData {
  timestamp: number;
  dashboardSummary?: any;
  recentTransactions?: any[];
  loans?: any[];
  notifications?: Notification[];
  comprehensiveData?: ComprehensiveBankingData;
  systemNotifications?: SystemNotification[];
}

export interface Notification {
  id: string;
  type: 'info' | 'warning' | 'success' | 'error';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
}

class RealTimeService {
  private listeners: ((data: RealTimeData) => void)[] = [];
  private intervalId: number | null = null;
  private lastUpdate = 0;
  private comprehensiveDataUnsubscribe: (() => void) | null = null;
  private systemNotificationsUnsubscribe: (() => void) | null = null;
  private currentComprehensiveData: ComprehensiveBankingData | null = null;
  private currentSystemNotifications: SystemNotification[] = [];

  startRealTimeUpdates() {
    if (this.intervalId) return;

    console.log('🔄 Starting enhanced real-time updates...');
    
    // Start comprehensive banking service
    comprehensiveBankingService.startAllServices();

    // Subscribe to comprehensive banking data
    this.comprehensiveDataUnsubscribe = comprehensiveBankingService.subscribe((data) => {
      this.currentComprehensiveData = data;
      this.notifyListeners();
    });

    // Subscribe to system notifications
    this.systemNotificationsUnsubscribe = comprehensiveBankingService.subscribeToNotifications((notifications) => {
      this.currentSystemNotifications = notifications;
      this.notifyListeners();
    });

    // Update traditional data every 30 seconds
    this.updateData();
    this.intervalId = window.setInterval(() => {
      this.updateData();
    }, 30000);
  }

  stopRealTimeUpdates() {
    if (this.intervalId) {
      console.log('⏹️ Stopping enhanced real-time updates...');
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    // Unsubscribe from comprehensive banking service
    if (this.comprehensiveDataUnsubscribe) {
      this.comprehensiveDataUnsubscribe();
      this.comprehensiveDataUnsubscribe = null;
    }

    if (this.systemNotificationsUnsubscribe) {
      this.systemNotificationsUnsubscribe();
      this.systemNotificationsUnsubscribe = null;
    }

    // Stop comprehensive banking service
    comprehensiveBankingService.stopAllServices();
  }

  subscribe(callback: (data: RealTimeData) => void) {
    this.listeners.push(callback);
    
    // Start updates when first subscriber joins
    if (this.listeners.length === 1) {
      this.startRealTimeUpdates();
    }
    
    // Send current data immediately if available
    this.notifyListeners();
    
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
      
      // Stop updates if no more subscribers
      if (this.listeners.length === 0) {
        this.stopRealTimeUpdates();
      }
    };
  }

  private async updateData() {
    try {
      const [dashboardSummary, recentTransactions, loans] = await Promise.all([
        getDashboardSummary().catch(() => null),
        getTransactions().catch(() => []),
        getLoans().catch(() => [])
      ]);

      this.lastUpdate = Date.now();
      this.notifyListeners({
        dashboardSummary,
        recentTransactions,
        loans,
        notifications: this.generateMockNotifications()
      });
    } catch (error) {
      console.error('Failed to fetch real-time data:', error);
    }
  }

  private notifyListeners(additionalData?: Partial<RealTimeData>) {
    const data: RealTimeData = {
      timestamp: this.lastUpdate || Date.now(),
      comprehensiveData: this.currentComprehensiveData || undefined,
      systemNotifications: this.currentSystemNotifications,
      notifications: this.generateMockNotifications(),
      ...additionalData
    };

    this.listeners.forEach(listener => {
      try {
        listener(data);
      } catch (error) {
        console.error('Error notifying real-time listener:', error);
      }
    });
  }

  private async fetchLatestData(): Promise<RealTimeData> {
    try {
      const [dashboardSummary, recentTransactions, loans] = await Promise.all([
        getDashboardSummary().catch(() => null),
        getTransactions().catch(() => []),
        getLoans().catch(() => [])
      ]);

      return {
        timestamp: Date.now(),
        dashboardSummary,
        recentTransactions,
        loans,
        notifications: this.generateMockNotifications(),
        comprehensiveData: this.currentComprehensiveData || undefined,
        systemNotifications: this.currentSystemNotifications
      };
    } catch (error) {
      console.error('Failed to fetch real-time data:', error);
      return {
        timestamp: Date.now(),
        notifications: [],
        comprehensiveData: this.currentComprehensiveData || undefined,
        systemNotifications: this.currentSystemNotifications
      };
    }
  }

  private generateMockNotifications(): Notification[] {
    const notifications = [
      {
        id: `notif-${Date.now()}-1`,
        type: 'info' as const,
        title: 'Account Update',
        message: 'Your monthly statement is ready for review.',
        timestamp: Date.now() - 300000, // 5 minutes ago
        read: false
      },
      {
        id: `notif-${Date.now()}-2`,
        type: 'success' as const,
        title: 'Payment Processed',
        message: 'Your loan payment of $1,250.75 has been processed successfully.',
        timestamp: Date.now() - 3600000, // 1 hour ago
        read: false
      },
      {
        id: `notif-${Date.now()}-3`,
        type: 'warning' as const,
        title: 'Upcoming Payment',
        message: 'Your auto loan payment of $356.89 is due on Aug 15, 2025.',
        timestamp: Date.now() - 7200000, // 2 hours ago
        read: false
      }
    ];

    return notifications;
  }

  // Manual refresh method
  async refresh() {
    const data = await this.fetchLatestData();
    this.notifyListeners(data);
    return data;
  }

  // Get time since last update
  getLastUpdateTime(): number {
    return this.lastUpdate;
  }

  // Get current comprehensive banking data
  getComprehensiveData(): ComprehensiveBankingData | null {
    return this.currentComprehensiveData;
  }

  // Get system notifications
  getSystemNotifications(): SystemNotification[] {
    return this.currentSystemNotifications;
  }

  // Simulate live transaction (for demo purposes)
  simulateLiveTransaction() {
    const mockTransaction = {
      id: Date.now(),
      accountId: 1,
      date: new Date().toISOString().split('T')[0],
      amount: Math.round((Math.random() - 0.5) * 1000 * 100) / 100,
      description: this.generateRandomTransactionDescription()
    };

    console.log('🚀 Simulating live transaction:', mockTransaction);
    
    // Notify listeners of the new transaction
    this.notifyListeners({
      timestamp: Date.now(),
      recentTransactions: [mockTransaction],
      notifications: [{
        id: `live-tx-${Date.now()}`,
        type: mockTransaction.amount > 0 ? 'success' : 'info',
        title: 'New Transaction',
        message: `${mockTransaction.amount > 0 ? 'Received' : 'Spent'} $${Math.abs(mockTransaction.amount).toFixed(2)} - ${mockTransaction.description}`,
        timestamp: Date.now(),
        read: false
      }]
    });
  }

  private generateRandomTransactionDescription(): string {
    const descriptions = [
      'Online Purchase', 'ATM Withdrawal', 'Direct Deposit', 'Coffee Shop',
      'Gas Station', 'Grocery Store', 'Restaurant', 'Utility Payment',
      'Transfer Received', 'Subscription Fee', 'Mobile Payment', 'Interest Credit'
    ];
    return descriptions[Math.floor(Math.random() * descriptions.length)];
  }
}

export const realTimeService = new RealTimeService();
