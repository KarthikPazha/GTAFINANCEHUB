export interface CreditScoreData {
  currentScore: number;
  previousScore: number;
  change: number;
  scoreRange: 'Poor' | 'Fair' | 'Good' | 'Very Good' | 'Excellent';
  factors: CreditFactor[];
  history: CreditHistoryEntry[];
  recommendations: CreditRecommendation[];
  alerts: CreditAlert[];
  lastUpdated: string;
}

export interface CreditFactor {
  factor: string;
  impact: 'High' | 'Medium' | 'Low';
  status: 'Positive' | 'Negative' | 'Neutral';
  description: string;
  weight: number;
}

export interface CreditHistoryEntry {
  date: string;
  score: number;
  change: number;
  reason?: string;
}

export interface CreditRecommendation {
  id: string;
  title: string;
  description: string;
  category: 'Payment' | 'Utilization' | 'History' | 'Accounts' | 'Inquiries';
  priority: 'High' | 'Medium' | 'Low';
  potentialImpact: number;
  actionRequired: string;
}

export interface CreditAlert {
  id: string;
  type: 'score_change' | 'new_account' | 'payment_missed' | 'utilization_high' | 'inquiry_detected';
  severity: 'Critical' | 'Warning' | 'Info';
  title: string;
  message: string;
  timestamp: string;
  acknowledged: boolean;
}

class CreditScoreService {
  private creditData: CreditScoreData | null = null;
  private listeners: ((data: CreditScoreData) => void)[] = [];
  private updateInterval: number | null = null;
  private baseScore: number = 720; // Starting credit score

  private getScoreRange(score: number): 'Poor' | 'Fair' | 'Good' | 'Very Good' | 'Excellent' {
    if (score < 580) return 'Poor';
    if (score < 670) return 'Fair';
    if (score < 740) return 'Good';
    if (score < 800) return 'Very Good';
    return 'Excellent';
  }

  private generateCreditFactors(score: number): CreditFactor[] {
    return [
      {
        factor: 'Payment History',
        impact: 'High',
        status: score > 700 ? 'Positive' : score > 650 ? 'Neutral' : 'Negative',
        description: score > 700 ? 'Excellent payment history with no late payments' : 
                    score > 650 ? 'Good payment history with occasional late payment' :
                    'Multiple late payments affecting score',
        weight: 35
      },
      {
        factor: 'Credit Utilization',
        impact: 'High',
        status: score > 720 ? 'Positive' : score > 680 ? 'Neutral' : 'Negative',
        description: score > 720 ? 'Low credit utilization under 30%' :
                    score > 680 ? 'Moderate credit utilization around 40%' :
                    'High credit utilization above 50%',
        weight: 30
      },
      {
        factor: 'Length of Credit History',
        impact: 'Medium',
        status: 'Positive',
        description: 'Well-established credit history over 10 years',
        weight: 15
      },
      {
        factor: 'Credit Mix',
        impact: 'Low',
        status: score > 700 ? 'Positive' : 'Neutral',
        description: score > 700 ? 'Good variety of credit accounts' : 'Limited credit mix',
        weight: 10
      },
      {
        factor: 'New Credit Inquiries',
        impact: 'Low',
        status: Math.random() > 0.7 ? 'Negative' : 'Positive',
        description: Math.random() > 0.7 ? 'Recent hard inquiries detected' : 'No recent hard inquiries',
        weight: 10
      }
    ];
  }

  private generateCreditHistory(): CreditHistoryEntry[] {
    const history: CreditHistoryEntry[] = [];
    const currentDate = new Date();
    
    for (let i = 11; i >= 0; i--) {
      const date = new Date(currentDate);
      date.setMonth(date.getMonth() - i);
      
      const baseScore = 720 + (Math.random() - 0.5) * 60;
      const change = i === 0 ? 0 : (Math.random() - 0.5) * 20;
      
      history.push({
        date: date.toISOString().split('T')[0],
        score: Math.round(baseScore),
        change: Math.round(change),
        reason: Math.abs(change) > 10 ? (change > 0 ? 'Payment improvement' : 'Utilization increase') : undefined
      });
    }
    
    return history;
  }

  private generateRecommendations(score: number): CreditRecommendation[] {
    const recommendations: CreditRecommendation[] = [];
    
    if (score < 700) {
      recommendations.push({
        id: '1',
        title: 'Reduce Credit Utilization',
        description: 'Keep credit card balances below 30% of credit limits to improve your score.',
        category: 'Utilization',
        priority: 'High',
        potentialImpact: 25,
        actionRequired: 'Pay down existing balances'
      });
    }
    
    if (score < 750) {
      recommendations.push({
        id: '2',
        title: 'Set Up Automatic Payments',
        description: 'Ensure all payments are made on time by setting up automatic payments.',
        category: 'Payment',
        priority: 'High',
        potentialImpact: 35,
        actionRequired: 'Configure auto-pay for all accounts'
      });
    }
    
    recommendations.push({
      id: '3',
      title: 'Monitor Credit Report',
      description: 'Check your credit report regularly for errors and dispute any inaccuracies.',
      category: 'History',
      priority: 'Medium',
      potentialImpact: 15,
      actionRequired: 'Review credit report monthly'
    });
    
    if (score > 750) {
      recommendations.push({
        id: '4',
        title: 'Consider Premium Credit Cards',
        description: 'Your excellent credit qualifies you for premium rewards credit cards.',
        category: 'Accounts',
        priority: 'Low',
        potentialImpact: 5,
        actionRequired: 'Research premium card offers'
      });
    }
    
    return recommendations;
  }

  private generateAlerts(): CreditAlert[] {
    const alerts: CreditAlert[] = [];
    
    // Simulate random alerts
    if (Math.random() > 0.8) {
      alerts.push({
        id: Date.now().toString(),
        type: 'score_change',
        severity: 'Info',
        title: 'Credit Score Updated',
        message: 'Your credit score has been updated with the latest information.',
        timestamp: new Date().toISOString(),
        acknowledged: false
      });
    }
    
    if (Math.random() > 0.9) {
      alerts.push({
        id: (Date.now() + 1).toString(),
        type: 'utilization_high',
        severity: 'Warning',
        title: 'High Credit Utilization Detected',
        message: 'Your credit utilization is above 50% on one or more accounts.',
        timestamp: new Date().toISOString(),
        acknowledged: false
      });
    }
    
    return alerts;
  }

  private updateCreditScore() {
    const previousScore = this.creditData?.currentScore || this.baseScore;
    
    // Simulate small random changes
    const change = (Math.random() - 0.5) * 10;
    const newScore = Math.max(300, Math.min(850, previousScore + change));
    
    this.creditData = {
      currentScore: Math.round(newScore),
      previousScore: Math.round(previousScore),
      change: Math.round(newScore - previousScore),
      scoreRange: this.getScoreRange(newScore),
      factors: this.generateCreditFactors(newScore),
      history: this.generateCreditHistory(),
      recommendations: this.generateRecommendations(newScore),
      alerts: this.generateAlerts(),
      lastUpdated: new Date().toISOString()
    };
    
    this.notifyListeners(this.creditData);
  }

  startMonitoring() {
    console.log('🔄 Starting credit score monitoring...');
    
    // Initial data generation
    this.updateCreditScore();
    
    // Update every 30 seconds for demo
    this.updateInterval = window.setInterval(() => {
      this.updateCreditScore();
    }, 30000);
  }

  stopMonitoring() {
    console.log('⏹️ Stopping credit score monitoring...');
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  subscribe(callback: (data: CreditScoreData) => void) {
    this.listeners.push(callback);
    
    // Send current data immediately if available
    if (this.creditData) {
      callback(this.creditData);
    }
    
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }

  private notifyListeners(data: CreditScoreData) {
    this.listeners.forEach(listener => listener(data));
  }

  getCreditScore(): CreditScoreData | null {
    return this.creditData;
  }

  acknowledgeAlert(alertId: string) {
    if (this.creditData) {
      const alert = this.creditData.alerts.find(a => a.id === alertId);
      if (alert) {
        alert.acknowledged = true;
        this.notifyListeners(this.creditData);
      }
    }
  }

  // Simulate credit improvement actions
  simulateImprovement(action: 'pay_down_debt' | 'on_time_payment' | 'dispute_error') {
    if (this.creditData) {
      let improvement = 0;
      
      switch (action) {
        case 'pay_down_debt':
          improvement = 15;
          break;
        case 'on_time_payment':
          improvement = 10;
          break;
        case 'dispute_error':
          improvement = 25;
          break;
      }
      
      this.creditData.currentScore = Math.min(850, this.creditData.currentScore + improvement);
      this.creditData.change = improvement;
      this.creditData.scoreRange = this.getScoreRange(this.creditData.currentScore);
      this.creditData.factors = this.generateCreditFactors(this.creditData.currentScore);
      this.creditData.lastUpdated = new Date().toISOString();
      
      this.notifyListeners(this.creditData);
    }
  }
}

export const creditScoreService = new CreditScoreService();
