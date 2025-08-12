export interface FraudAlert {
  id: string;
  type: 'suspicious_transaction' | 'location_anomaly' | 'spending_pattern' | 'account_access' | 'card_activity' | 'identity_verification';
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'Active' | 'Investigating' | 'Resolved' | 'False Positive';
  title: string;
  description: string;
  amount?: number;
  location?: string;
  merchant?: string;
  timestamp: string;
  detectionMethod: string;
  riskScore: number;
  recommendedAction: string;
  affectedAccounts: string[];
  similarIncidents: number;
  autoBlocked: boolean;
}

export interface SecurityMetrics {
  totalAlerts: number;
  criticalAlerts: number;
  resolvedAlerts: number;
  falsePositiveRate: number;
  averageResponseTime: number; // in minutes
  blockedTransactions: number;
  riskScore: number; // Overall account risk score
  lastSecurityScan: string;
  monitoringStatus: 'Active' | 'Maintenance' | 'Limited';
}

export interface SuspiciousActivity {
  id: string;
  type: 'login_attempt' | 'transaction_attempt' | 'account_change' | 'password_reset' | 'device_recognition';
  timestamp: string;
  details: string;
  ipAddress: string;
  location: string;
  device: string;
  blocked: boolean;
  riskLevel: number;
}

export interface TravelNotice {
  id: string;
  destination: string;
  startDate: string;
  endDate: string;
  status: 'Active' | 'Expired' | 'Pending';
  createdDate: string;
}

export interface AccountProtection {
  twoFactorEnabled: boolean;
  biometricEnabled: boolean;
  deviceRecognition: boolean;
  transactionLimits: {
    daily: number;
    monthly: number;
    perTransaction: number;
  };
  alertPreferences: {
    email: boolean;
    sms: boolean;
    push: boolean;
    instantAlerts: boolean;
  };
  trustedDevices: number;
  trustedLocations: string[];
}

export interface FraudData {
  alerts: FraudAlert[];
  securityMetrics: SecurityMetrics;
  suspiciousActivities: SuspiciousActivity[];
  travelNotices: TravelNotice[];
  accountProtection: AccountProtection;
  lastUpdated: string;
}

class FraudDetectionService {
  private fraudData: FraudData | null = null;
  private listeners: ((data: FraudData) => void)[] = [];
  private updateInterval: number | null = null;

  private generateFraudAlerts(): FraudAlert[] {
    const alerts: FraudAlert[] = [];
    const currentTime = new Date();

    // Generate various types of fraud alerts
    const alertTypes = [
      {
        type: 'suspicious_transaction' as const,
        title: 'Unusual Large Transaction',
        description: 'Transaction of $2,847.50 at "ONLINE MERCHANT XYZ" detected outside normal spending pattern',
        amount: 2847.50,
        merchant: 'ONLINE MERCHANT XYZ',
        location: 'Unknown Location',
        severity: 'High' as const,
        riskScore: 85,
        detectionMethod: 'ML Pattern Analysis',
        recommendedAction: 'Verify transaction authenticity'
      },
      {
        type: 'location_anomaly' as const,
        title: 'Transaction from New Location',
        description: 'Card used in Miami, FL while last transaction was in Toronto, ON 2 hours ago',
        amount: 156.75,
        merchant: 'GAS STATION MIAMI',
        location: 'Miami, FL',
        severity: 'Critical' as const,
        riskScore: 95,
        detectionMethod: 'Geolocation Analysis',
        recommendedAction: 'Immediate card block recommended'
      },
      {
        type: 'spending_pattern' as const,
        title: 'Abnormal Spending Velocity',
        description: '8 transactions totaling $3,245.67 in the last 15 minutes across different merchants',
        amount: 3245.67,
        location: 'Multiple Locations',
        severity: 'High' as const,
        riskScore: 78,
        detectionMethod: 'Velocity Monitoring',
        recommendedAction: 'Contact customer for verification'
      },
      {
        type: 'account_access' as const,
        title: 'Suspicious Login Activity',
        description: 'Multiple failed login attempts from IP address in foreign country',
        location: 'Eastern Europe',
        severity: 'Medium' as const,
        riskScore: 65,
        detectionMethod: 'Access Pattern Analysis',
        recommendedAction: 'Enable additional security measures'
      },
      {
        type: 'card_activity' as const,
        title: 'Card Testing Activity',
        description: 'Multiple small transactions detected, possibly testing card validity',
        amount: 23.47,
        merchant: 'Various Online Merchants',
        severity: 'Medium' as const,
        riskScore: 72,
        detectionMethod: 'Card Testing Detection',
        recommendedAction: 'Monitor for additional activity'
      }
    ];

    // Randomly generate 2-5 alerts
    const numAlerts = Math.floor(Math.random() * 4) + 2;
    
    for (let i = 0; i < numAlerts; i++) {
      const alertType = alertTypes[Math.floor(Math.random() * alertTypes.length)];
      const hoursAgo = Math.floor(Math.random() * 72); // Up to 3 days ago
      
      alerts.push({
        id: `fraud-alert-${i + 1}`,
        ...alertType,
        status: Math.random() > 0.3 ? 'Active' : 
                Math.random() > 0.5 ? 'Investigating' : 'Resolved',
        timestamp: new Date(currentTime.getTime() - hoursAgo * 60 * 60 * 1000).toISOString(),
        affectedAccounts: ['****1234', '****5678'].slice(0, Math.floor(Math.random() * 2) + 1),
        similarIncidents: Math.floor(Math.random() * 5),
        autoBlocked: alertType.severity === 'Critical' || Math.random() > 0.7
      });
    }

    return alerts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  private generateSecurityMetrics(alerts: FraudAlert[]): SecurityMetrics {
    const totalAlerts = alerts.length;
    const criticalAlerts = alerts.filter(a => a.severity === 'Critical' || a.severity === 'High').length;
    const resolvedAlerts = alerts.filter(a => a.status === 'Resolved').length;
    const falsePositives = alerts.filter(a => a.status === 'False Positive').length;
    
    return {
      totalAlerts,
      criticalAlerts,
      resolvedAlerts,
      falsePositiveRate: totalAlerts > 0 ? Math.round((falsePositives / totalAlerts) * 100) : 0,
      averageResponseTime: Math.floor(Math.random() * 120) + 30, // 30-150 minutes
      blockedTransactions: Math.floor(Math.random() * 15) + 5,
      riskScore: Math.max(20, 100 - (resolvedAlerts / Math.max(1, totalAlerts)) * 80),
      lastSecurityScan: new Date(Date.now() - Math.random() * 3600000).toISOString(),
      monitoringStatus: 'Active' as const
    };
  }

  private generateSuspiciousActivities(): SuspiciousActivity[] {
    const activities: SuspiciousActivity[] = [];
    const currentTime = new Date();

    const activityTypes = [
      {
        type: 'login_attempt' as const,
        details: 'Failed login attempt with incorrect password',
        ipAddress: '185.234.217.12',
        location: 'Moscow, Russia',
        device: 'Chrome on Windows',
        blocked: true,
        riskLevel: 85
      },
      {
        type: 'transaction_attempt' as const,
        details: 'Attempted transaction above daily limit',
        ipAddress: '203.145.67.89',
        location: 'Bangkok, Thailand',
        device: 'Mobile Safari on iPhone',
        blocked: true,
        riskLevel: 72
      },
      {
        type: 'account_change' as const,
        details: 'Attempt to change email address',
        ipAddress: '94.142.56.123',
        location: 'Berlin, Germany',
        device: 'Firefox on Linux',
        blocked: false,
        riskLevel: 58
      },
      {
        type: 'password_reset' as const,
        details: 'Password reset requested from unknown device',
        ipAddress: '167.89.234.45',
        location: 'New York, NY',
        device: 'Chrome on Android',
        blocked: false,
        riskLevel: 45
      }
    ];

    // Generate 3-8 activities
    const numActivities = Math.floor(Math.random() * 6) + 3;
    
    for (let i = 0; i < numActivities; i++) {
      const activity = activityTypes[Math.floor(Math.random() * activityTypes.length)];
      const hoursAgo = Math.floor(Math.random() * 168); // Up to 1 week ago
      
      activities.push({
        id: `activity-${i + 1}`,
        ...activity,
        timestamp: new Date(currentTime.getTime() - hoursAgo * 60 * 60 * 1000).toISOString()
      });
    }

    return activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  private generateTravelNotices(): TravelNotice[] {
    const currentDate = new Date();
    
    return [
      {
        id: 'travel-1',
        destination: 'United Kingdom',
        startDate: new Date(currentDate.getTime() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        endDate: new Date(currentDate.getTime() + 17 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'Pending',
        createdDate: new Date().toISOString().split('T')[0]
      },
      {
        id: 'travel-2',
        destination: 'Japan',
        startDate: new Date(currentDate.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        endDate: new Date(currentDate.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'Active',
        createdDate: new Date(currentDate.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      }
    ];
  }

  private generateAccountProtection(): AccountProtection {
    return {
      twoFactorEnabled: true,
      biometricEnabled: true,
      deviceRecognition: true,
      transactionLimits: {
        daily: 5000,
        monthly: 25000,
        perTransaction: 2500
      },
      alertPreferences: {
        email: true,
        sms: true,
        push: true,
        instantAlerts: true
      },
      trustedDevices: 3,
      trustedLocations: ['Toronto, ON', 'New York, NY']
    };
  }

  private updateFraudData() {
    const alerts = this.generateFraudAlerts();
    const securityMetrics = this.generateSecurityMetrics(alerts);
    const suspiciousActivities = this.generateSuspiciousActivities();
    const travelNotices = this.generateTravelNotices();
    const accountProtection = this.generateAccountProtection();

    this.fraudData = {
      alerts,
      securityMetrics,
      suspiciousActivities,
      travelNotices,
      accountProtection,
      lastUpdated: new Date().toISOString()
    };

    this.notifyListeners(this.fraudData);
  }

  startFraudMonitoring() {
    console.log('🔄 Starting fraud detection monitoring...');
    
    // Initial data generation
    this.updateFraudData();
    
    // Update every 25 seconds for demo
    this.updateInterval = window.setInterval(() => {
      this.updateFraudData();
    }, 25000);
  }

  stopFraudMonitoring() {
    console.log('⏹️ Stopping fraud detection monitoring...');
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  subscribe(callback: (data: FraudData) => void) {
    this.listeners.push(callback);
    
    // Send current data immediately if available
    if (this.fraudData) {
      callback(this.fraudData);
    }
    
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }

  private notifyListeners(data: FraudData) {
    this.listeners.forEach(listener => listener(data));
  }

  getFraudData(): FraudData | null {
    return this.fraudData;
  }

  // Resolve fraud alert
  resolveAlert(alertId: string, resolution: 'resolved' | 'false_positive') {
    if (!this.fraudData) return;

    const alert = this.fraudData.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.status = resolution === 'resolved' ? 'Resolved' : 'False Positive';
      this.notifyListeners(this.fraudData);
    }
  }

  // Block/unblock transactions
  blockTransactions(alertId: string, block: boolean) {
    if (!this.fraudData) return;

    const alert = this.fraudData.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.autoBlocked = block;
      if (block) {
        alert.recommendedAction = 'Transactions blocked - contact customer';
      }
      this.notifyListeners(this.fraudData);
    }
  }

  // Add travel notice
  addTravelNotice(destination: string, startDate: string, endDate: string) {
    if (!this.fraudData) return;

    const newNotice: TravelNotice = {
      id: `travel-${Date.now()}`,
      destination,
      startDate,
      endDate,
      status: 'Pending',
      createdDate: new Date().toISOString().split('T')[0]
    };

    this.fraudData.travelNotices.push(newNotice);
    this.notifyListeners(this.fraudData);
  }

  // Update security settings
  updateSecuritySettings(settings: Partial<AccountProtection>) {
    if (!this.fraudData) return;

    this.fraudData.accountProtection = {
      ...this.fraudData.accountProtection,
      ...settings
    };

    this.notifyListeners(this.fraudData);
  }

  // Simulate new fraud alert
  simulateFraudAlert(type: FraudAlert['type'], severity: FraudAlert['severity']) {
    if (!this.fraudData) return;

    const newAlert: FraudAlert = {
      id: `fraud-alert-sim-${Date.now()}`,
      type,
      severity,
      status: 'Active',
      title: `Simulated ${type.replace('_', ' ')} Alert`,
      description: 'This is a simulated alert for demonstration purposes',
      timestamp: new Date().toISOString(),
      detectionMethod: 'Real-time Monitoring',
      riskScore: Math.floor(Math.random() * 40) + 60,
      recommendedAction: 'Immediate investigation required',
      affectedAccounts: ['****1234'],
      similarIncidents: 0,
      autoBlocked: severity === 'Critical'
    };

    this.fraudData.alerts.unshift(newAlert);
    this.fraudData.securityMetrics = this.generateSecurityMetrics(this.fraudData.alerts);
    
    this.notifyListeners(this.fraudData);
  }

  // Get risk assessment
  getRiskAssessment(): {
    overall: 'Low' | 'Medium' | 'High' | 'Critical';
    factors: string[];
    recommendations: string[];
  } {
    if (!this.fraudData) {
      return {
        overall: 'Medium',
        factors: [],
        recommendations: []
      };
    }

    const criticalAlerts = this.fraudData.alerts.filter(a => a.severity === 'Critical' && a.status === 'Active').length;
    const highAlerts = this.fraudData.alerts.filter(a => a.severity === 'High' && a.status === 'Active').length;
    const riskScore = this.fraudData.securityMetrics.riskScore;

    let overall: 'Low' | 'Medium' | 'High' | 'Critical';
    const factors: string[] = [];
    const recommendations: string[] = [];

    if (criticalAlerts > 0 || riskScore > 80) {
      overall = 'Critical';
      factors.push('Active critical fraud alerts', 'High risk score');
      recommendations.push('Immediate security review', 'Consider temporary account restrictions');
    } else if (highAlerts > 1 || riskScore > 60) {
      overall = 'High';
      factors.push('Multiple high-risk alerts', 'Elevated risk score');
      recommendations.push('Enhanced monitoring', 'Review security settings');
    } else if (riskScore > 40) {
      overall = 'Medium';
      factors.push('Some security alerts present');
      recommendations.push('Regular monitoring', 'Update security preferences');
    } else {
      overall = 'Low';
      factors.push('No active high-risk alerts');
      recommendations.push('Maintain current security settings');
    }

    return { overall, factors, recommendations };
  }
}

export const fraudDetectionService = new FraudDetectionService();
