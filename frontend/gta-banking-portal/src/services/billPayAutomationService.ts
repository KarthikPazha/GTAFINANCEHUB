export interface Bill {
  id: string;
  payee: string;
  category: 'Utilities' | 'Insurance' | 'Loans' | 'Subscriptions' | 'Credit Cards' | 'Rent/Mortgage' | 'Other';
  amount: number;
  dueDate: string;
  status: 'Pending' | 'Scheduled' | 'Paid' | 'Overdue' | 'Failed';
  isRecurring: boolean;
  frequency?: 'Weekly' | 'Bi-weekly' | 'Monthly' | 'Quarterly' | 'Annually';
  autopayEnabled: boolean;
  accountFrom: string;
  confirmationNumber?: string;
  paymentDate?: string;
  icon: string;
  color: string;
  priority: 'High' | 'Medium' | 'Low';
  minimumAmount?: number;
  lastPaid?: string;
  nextDueDate?: string;
}

export interface AutopayRule {
  id: string;
  billId: string;
  enabled: boolean;
  paymentMethod: 'full_amount' | 'minimum_payment' | 'custom_amount';
  customAmount?: number;
  daysBefore: number;
  maxAmount?: number;
  conditions: AutopayCondition[];
}

export interface AutopayCondition {
  type: 'account_balance' | 'bill_amount' | 'date_range';
  operator: 'greater_than' | 'less_than' | 'equals' | 'between';
  value: number;
  secondValue?: number;
}

export interface PaymentSchedule {
  id: string;
  billId: string;
  amount: number;
  scheduledDate: string;
  status: 'Scheduled' | 'Processing' | 'Completed' | 'Failed' | 'Cancelled';
  paymentMethod: string;
  confirmationCode?: string;
}

export interface BillAlert {
  id: string;
  billId: string;
  type: 'due_soon' | 'overdue' | 'payment_failed' | 'amount_changed' | 'autopay_suspended';
  severity: 'Critical' | 'Warning' | 'Info';
  title: string;
  message: string;
  timestamp: string;
  acknowledged: boolean;
  actionRequired: boolean;
}

export interface BillPayData {
  bills: Bill[];
  schedules: PaymentSchedule[];
  autopayRules: AutopayRule[];
  alerts: BillAlert[];
  summary: {
    totalUpcoming: number;
    totalOverdue: number;
    autopayEnabled: number;
    nextPaymentDate: string;
    monthlyTotal: number;
  };
  lastUpdated: string;
}

class BillPayAutomationService {
  private billPayData: BillPayData | null = null;
  private listeners: ((data: BillPayData) => void)[] = [];
  private updateInterval: number | null = null;

  private generateBills(): Bill[] {
    const currentDate = new Date();
    
    return [
      {
        id: 'bill-1',
        payee: 'Electric Company',
        category: 'Utilities',
        amount: 125.50,
        dueDate: new Date(currentDate.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'Pending',
        isRecurring: true,
        frequency: 'Monthly',
        autopayEnabled: true,
        accountFrom: 'Checking Account ****1234',
        icon: '⚡',
        color: '#FFD93D',
        priority: 'High',
        lastPaid: new Date(currentDate.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      },
      {
        id: 'bill-2',
        payee: 'Internet Service Provider',
        category: 'Utilities',
        amount: 89.99,
        dueDate: new Date(currentDate.getTime() + 12 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'Scheduled',
        isRecurring: true,
        frequency: 'Monthly',
        autopayEnabled: true,
        accountFrom: 'Checking Account ****1234',
        icon: '🌐',
        color: '#4ECDC4',
        priority: 'Medium',
        paymentDate: new Date(currentDate.getTime() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      },
      {
        id: 'bill-3',
        payee: 'Credit Card - Visa',
        category: 'Credit Cards',
        amount: 2350.75,
        dueDate: new Date(currentDate.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'Pending',
        isRecurring: true,
        frequency: 'Monthly',
        autopayEnabled: false,
        accountFrom: 'Checking Account ****1234',
        icon: '💳',
        color: '#FF6B6B',
        priority: 'High',
        minimumAmount: 85.00
      },
      {
        id: 'bill-4',
        payee: 'Car Insurance',
        category: 'Insurance',
        amount: 186.25,
        dueDate: new Date(currentDate.getTime() + 8 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'Scheduled',
        isRecurring: true,
        frequency: 'Monthly',
        autopayEnabled: true,
        accountFrom: 'Checking Account ****1234',
        icon: '🚗',
        color: '#45B7D1',
        priority: 'High'
      },
      {
        id: 'bill-5',
        payee: 'Netflix',
        category: 'Subscriptions',
        amount: 15.99,
        dueDate: new Date(currentDate.getTime() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'Scheduled',
        isRecurring: true,
        frequency: 'Monthly',
        autopayEnabled: true,
        accountFrom: 'Credit Card ****5678',
        icon: '📺',
        color: '#E74C3C',
        priority: 'Low'
      },
      {
        id: 'bill-6',
        payee: 'Spotify',
        category: 'Subscriptions',
        amount: 9.99,
        dueDate: new Date(currentDate.getTime() + 18 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'Scheduled',
        isRecurring: true,
        frequency: 'Monthly',
        autopayEnabled: true,
        accountFrom: 'Credit Card ****5678',
        icon: '🎵',
        color: '#1DB954',
        priority: 'Low'
      },
      {
        id: 'bill-7',
        payee: 'Mortgage Payment',
        category: 'Rent/Mortgage',
        amount: 2850.00,
        dueDate: new Date(currentDate.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'Pending',
        isRecurring: true,
        frequency: 'Monthly',
        autopayEnabled: true,
        accountFrom: 'Checking Account ****1234',
        icon: '🏠',
        color: '#9B59B6',
        priority: 'High'
      },
      {
        id: 'bill-8',
        payee: 'Phone Bill',
        category: 'Utilities',
        amount: 95.00,
        dueDate: new Date(currentDate.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'Overdue',
        isRecurring: true,
        frequency: 'Monthly',
        autopayEnabled: false,
        accountFrom: 'Checking Account ****1234',
        icon: '📱',
        color: '#E67E22',
        priority: 'High'
      }
    ];
  }

  private generateAutopayRules(bills: Bill[]): AutopayRule[] {
    return bills
      .filter(bill => bill.autopayEnabled)
      .map(bill => ({
        id: `autopay-${bill.id}`,
        billId: bill.id,
        enabled: true,
        paymentMethod: bill.category === 'Credit Cards' ? 'minimum_payment' : 'full_amount',
        customAmount: bill.category === 'Credit Cards' ? bill.minimumAmount : undefined,
        daysBefore: 2,
        maxAmount: 5000,
        conditions: [
          {
            type: 'account_balance',
            operator: 'greater_than',
            value: bill.amount + 100 // Ensure sufficient balance
          },
          {
            type: 'bill_amount',
            operator: 'less_than',
            value: 5000 // Safety limit
          }
        ]
      }));
  }

  private generatePaymentSchedules(bills: Bill[]): PaymentSchedule[] {
    return bills
      .filter(bill => bill.status === 'Scheduled')
      .map(bill => ({
        id: `schedule-${bill.id}`,
        billId: bill.id,
        amount: bill.amount,
        scheduledDate: bill.paymentDate || bill.dueDate,
        status: 'Scheduled' as const,
        paymentMethod: bill.accountFrom,
        confirmationCode: `SCH${Math.random().toString(36).substr(2, 8).toUpperCase()}`
      }));
  }

  private generateAlerts(bills: Bill[]): BillAlert[] {
    const alerts: BillAlert[] = [];
    const currentDate = new Date();

    bills.forEach(bill => {
      const dueDate = new Date(bill.dueDate);
      const daysDiff = Math.ceil((dueDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));

      // Due soon alerts
      if (daysDiff <= 3 && daysDiff > 0 && bill.status === 'Pending') {
        alerts.push({
          id: `alert-due-${bill.id}`,
          billId: bill.id,
          type: 'due_soon',
          severity: daysDiff <= 1 ? 'Critical' : 'Warning',
          title: `${bill.payee} Due Soon`,
          message: `Payment of $${bill.amount} is due in ${daysDiff} day${daysDiff === 1 ? '' : 's'}.`,
          timestamp: new Date().toISOString(),
          acknowledged: false,
          actionRequired: !bill.autopayEnabled
        });
      }

      // Overdue alerts
      if (bill.status === 'Overdue') {
        alerts.push({
          id: `alert-overdue-${bill.id}`,
          billId: bill.id,
          type: 'overdue',
          severity: 'Critical',
          title: `${bill.payee} Payment Overdue`,
          message: `Payment of $${bill.amount} is overdue. Pay immediately to avoid late fees.`,
          timestamp: new Date().toISOString(),
          acknowledged: false,
          actionRequired: true
        });
      }

      // Random payment failed alerts
      if (Math.random() > 0.95) {
        alerts.push({
          id: `alert-failed-${bill.id}`,
          billId: bill.id,
          type: 'payment_failed',
          severity: 'Critical',
          title: `${bill.payee} Payment Failed`,
          message: `Automatic payment failed due to insufficient funds. Please update payment method.`,
          timestamp: new Date().toISOString(),
          acknowledged: false,
          actionRequired: true
        });
      }
    });

    return alerts;
  }

  private calculateSummary(bills: Bill[]): BillPayData['summary'] {
    const currentDate = new Date();
    const upcomingBills = bills.filter(bill => {
      const dueDate = new Date(bill.dueDate);
      return dueDate >= currentDate && bill.status !== 'Paid';
    });

    const overdueBills = bills.filter(bill => bill.status === 'Overdue');
    const autopayBills = bills.filter(bill => bill.autopayEnabled);

    const totalUpcoming = upcomingBills.reduce((sum, bill) => sum + bill.amount, 0);
    const totalOverdue = overdueBills.reduce((sum, bill) => sum + bill.amount, 0);
    
    const nextBill = upcomingBills.sort((a, b) => 
      new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    )[0];

    const monthlyTotal = bills
      .filter(bill => bill.isRecurring && bill.frequency === 'Monthly')
      .reduce((sum, bill) => sum + bill.amount, 0);

    return {
      totalUpcoming,
      totalOverdue,
      autopayEnabled: autopayBills.length,
      nextPaymentDate: nextBill ? nextBill.dueDate : '',
      monthlyTotal
    };
  }

  private updateBillPayData() {
    const bills = this.generateBills();
    const autopayRules = this.generateAutopayRules(bills);
    const schedules = this.generatePaymentSchedules(bills);
    const alerts = this.generateAlerts(bills);
    const summary = this.calculateSummary(bills);

    this.billPayData = {
      bills,
      autopayRules,
      schedules,
      alerts,
      summary,
      lastUpdated: new Date().toISOString()
    };

    this.notifyListeners(this.billPayData);
  }

  startBillPayTracking() {
    console.log('🔄 Starting bill pay automation tracking...');
    
    // Initial data generation
    this.updateBillPayData();
    
    // Update every 15 seconds for demo
    this.updateInterval = window.setInterval(() => {
      this.updateBillPayData();
    }, 15000);
  }

  stopBillPayTracking() {
    console.log('⏹️ Stopping bill pay automation tracking...');
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  subscribe(callback: (data: BillPayData) => void) {
    this.listeners.push(callback);
    
    // Send current data immediately if available
    if (this.billPayData) {
      callback(this.billPayData);
    }
    
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }

  private notifyListeners(data: BillPayData) {
    this.listeners.forEach(listener => listener(data));
  }

  getBillPayData(): BillPayData | null {
    return this.billPayData;
  }

  // Pay bill manually
  payBill(billId: string, amount?: number) {
    if (!this.billPayData) return;

    const bill = this.billPayData.bills.find(b => b.id === billId);
    if (bill) {
      bill.status = 'Paid';
      bill.paymentDate = new Date().toISOString().split('T')[0];
      bill.confirmationNumber = `PAY${Math.random().toString(36).substr(2, 8).toUpperCase()}`;
      
      if (amount && amount !== bill.amount) {
        bill.amount = amount;
      }

      this.notifyListeners(this.billPayData);
    }
  }

  // Enable/disable autopay
  toggleAutopay(billId: string, enabled: boolean) {
    if (!this.billPayData) return;

    const bill = this.billPayData.bills.find(b => b.id === billId);
    if (bill) {
      bill.autopayEnabled = enabled;
      
      if (enabled) {
        // Create autopay rule
        const rule: AutopayRule = {
          id: `autopay-${billId}`,
          billId,
          enabled: true,
          paymentMethod: 'full_amount',
          daysBefore: 2,
          maxAmount: 5000,
          conditions: [
            {
              type: 'account_balance',
              operator: 'greater_than',
              value: bill.amount + 100
            }
          ]
        };
        this.billPayData.autopayRules.push(rule);
      } else {
        // Remove autopay rule
        this.billPayData.autopayRules = this.billPayData.autopayRules.filter(
          rule => rule.billId !== billId
        );
      }

      this.notifyListeners(this.billPayData);
    }
  }

  // Schedule a payment
  schedulePayment(billId: string, date: string, amount?: number) {
    if (!this.billPayData) return;

    const bill = this.billPayData.bills.find(b => b.id === billId);
    if (bill) {
      const schedule: PaymentSchedule = {
        id: `schedule-${Date.now()}`,
        billId,
        amount: amount || bill.amount,
        scheduledDate: date,
        status: 'Scheduled',
        paymentMethod: bill.accountFrom,
        confirmationCode: `SCH${Math.random().toString(36).substr(2, 8).toUpperCase()}`
      };

      this.billPayData.schedules.push(schedule);
      bill.status = 'Scheduled';
      bill.paymentDate = date;

      this.notifyListeners(this.billPayData);
    }
  }

  // Acknowledge alert
  acknowledgeAlert(alertId: string) {
    if (!this.billPayData) return;

    const alert = this.billPayData.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.acknowledged = true;
      this.notifyListeners(this.billPayData);
    }
  }

  // Simulate autopay processing
  processAutopay() {
    if (!this.billPayData) return;

    const currentDate = new Date();
    
    this.billPayData.bills.forEach(bill => {
      if (bill.autopayEnabled && bill.status === 'Pending') {
        const dueDate = new Date(bill.dueDate);
        const daysToDue = Math.ceil((dueDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
        
        // Process autopay 2 days before due date
        if (daysToDue <= 2) {
          bill.status = 'Scheduled';
          bill.paymentDate = new Date(currentDate.getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        }
      }
    });

    this.updateBillPayData();
  }
}

export const billPayAutomationService = new BillPayAutomationService();
