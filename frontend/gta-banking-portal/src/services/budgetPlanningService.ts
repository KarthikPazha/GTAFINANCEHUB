export interface BudgetCategory {
  id: string;
  name: string;
  budgeted: number;
  spent: number;
  remaining: number;
  percentage: number;
  status: 'On Track' | 'Over Budget' | 'Under Budget';
  trend: 'increasing' | 'decreasing' | 'stable';
  color: string;
  icon: string;
}

export interface BudgetInsight {
  id: string;
  type: 'overspending' | 'saving' | 'trend' | 'recommendation';
  category: string;
  title: string;
  description: string;
  impact: 'High' | 'Medium' | 'Low';
  amount: number;
  actionable: boolean;
}

export interface SpendingPattern {
  category: string;
  dailyAverage: number;
  weeklyTrend: number[];
  monthlyComparison: number;
  predictedMonthEnd: number;
}

export interface BudgetGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  priority: 'High' | 'Medium' | 'Low';
  category: string;
  progress: number;
  onTrack: boolean;
}

export interface BudgetData {
  totalBudget: number;
  totalSpent: number;
  totalRemaining: number;
  categories: BudgetCategory[];
  insights: BudgetInsight[];
  spendingPatterns: SpendingPattern[];
  goals: BudgetGoal[];
  lastUpdated: string;
  projectedMonthEnd: number;
  savingsRate: number;
}

class BudgetPlanningService {
  private budgetData: BudgetData | null = null;
  private listeners: ((data: BudgetData) => void)[] = [];
  private updateInterval: number | null = null;

  private generateBudgetCategories(): BudgetCategory[] {
    const categories = [
      { name: 'Housing', budgeted: 2000, icon: '🏠', color: '#FF6B6B' },
      { name: 'Food & Dining', budgeted: 800, icon: '🍕', color: '#4ECDC4' },
      { name: 'Transportation', budgeted: 600, icon: '🚗', color: '#45B7D1' },
      { name: 'Utilities', budgeted: 300, icon: '⚡', color: '#96CEB4' },
      { name: 'Entertainment', budgeted: 400, icon: '🎬', color: '#FFEAA7' },
      { name: 'Healthcare', budgeted: 250, icon: '🏥', color: '#DDA0DD' },
      { name: 'Shopping', budgeted: 500, icon: '🛍️', color: '#98D8C8' },
      { name: 'Insurance', budgeted: 350, icon: '🛡️', color: '#F7DC6F' },
      { name: 'Savings', budgeted: 1000, icon: '💰', color: '#82E0AA' },
      { name: 'Miscellaneous', budgeted: 200, icon: '📦', color: '#F8C8DC' }
    ];

    return categories.map((cat, index) => {
      // Simulate realistic spending patterns
      const spentPercentage = 0.4 + (Math.random() * 0.5); // 40-90% spent
      const spent = Math.round(cat.budgeted * spentPercentage);
      const remaining = cat.budgeted - spent;
      const percentage = (spent / cat.budgeted) * 100;

      let status: 'On Track' | 'Over Budget' | 'Under Budget';
      if (percentage > 100) status = 'Over Budget';
      else if (percentage > 80) status = 'On Track';
      else status = 'Under Budget';

      const trends = ['increasing', 'decreasing', 'stable'] as const;
      const trend = trends[Math.floor(Math.random() * trends.length)];

      return {
        id: `category-${index}`,
        name: cat.name,
        budgeted: cat.budgeted,
        spent,
        remaining,
        percentage: Math.round(percentage),
        status,
        trend,
        color: cat.color,
        icon: cat.icon
      };
    });
  }

  private generateBudgetInsights(categories: BudgetCategory[]): BudgetInsight[] {
    const insights: BudgetInsight[] = [];

    // Find overspending categories
    const overspentCategories = categories.filter(cat => cat.status === 'Over Budget');
    overspentCategories.forEach((cat, index) => {
      insights.push({
        id: `insight-overspend-${index}`,
        type: 'overspending',
        category: cat.name,
        title: `${cat.name} Over Budget`,
        description: `You've exceeded your ${cat.name} budget by $${Math.abs(cat.remaining)}.`,
        impact: 'High',
        amount: Math.abs(cat.remaining),
        actionable: true
      });
    });

    // Find saving opportunities
    const underBudgetCategories = categories.filter(cat => cat.status === 'Under Budget' && cat.percentage < 60);
    if (underBudgetCategories.length > 0) {
      const totalSavings = underBudgetCategories.reduce((sum, cat) => sum + cat.remaining, 0);
      insights.push({
        id: 'insight-savings',
        type: 'saving',
        category: 'Multiple',
        title: 'Great Savings This Month!',
        description: `You're under budget in ${underBudgetCategories.length} categories, saving $${totalSavings} total.`,
        impact: 'Medium',
        amount: totalSavings,
        actionable: false
      });
    }

    // Trending insights
    const increasingCategories = categories.filter(cat => cat.trend === 'increasing');
    if (increasingCategories.length > 0) {
      const category = increasingCategories[0];
      insights.push({
        id: 'insight-trend',
        type: 'trend',
        category: category.name,
        title: `${category.name} Spending Increasing`,
        description: `Your ${category.name} spending has been trending upward recently.`,
        impact: 'Medium',
        amount: 0,
        actionable: true
      });
    }

    // Recommendations
    insights.push({
      id: 'insight-recommendation',
      type: 'recommendation',
      category: 'General',
      title: 'Automatic Savings Setup',
      description: 'Consider setting up automatic transfers to your savings account.',
      impact: 'High',
      amount: 0,
      actionable: true
    });

    return insights;
  }

  private generateSpendingPatterns(categories: BudgetCategory[]): SpendingPattern[] {
    return categories.slice(0, 5).map(category => ({
      category: category.name,
      dailyAverage: Math.round(category.spent / 30),
      weeklyTrend: Array.from({ length: 7 }, () => Math.round(Math.random() * category.spent * 0.2)),
      monthlyComparison: Math.round((Math.random() - 0.5) * 0.3 * 100), // -15% to +15%
      predictedMonthEnd: Math.round(category.spent * (1 + Math.random() * 0.2))
    }));
  }

  private generateBudgetGoals(): BudgetGoal[] {
    return [
      {
        id: 'goal-emergency',
        name: 'Emergency Fund',
        targetAmount: 10000,
        currentAmount: 6500,
        deadline: '2025-12-31',
        priority: 'High',
        category: 'Savings',
        progress: 65,
        onTrack: true
      },
      {
        id: 'goal-vacation',
        name: 'Summer Vacation',
        targetAmount: 5000,
        currentAmount: 2800,
        deadline: '2025-06-01',
        priority: 'Medium',
        category: 'Travel',
        progress: 56,
        onTrack: true
      },
      {
        id: 'goal-car',
        name: 'New Car Down Payment',
        targetAmount: 15000,
        currentAmount: 4200,
        deadline: '2026-01-01',
        priority: 'Medium',
        category: 'Transportation',
        progress: 28,
        onTrack: false
      },
      {
        id: 'goal-home',
        name: 'Home Improvement',
        targetAmount: 8000,
        currentAmount: 5600,
        deadline: '2025-09-01',
        priority: 'Low',
        category: 'Housing',
        progress: 70,
        onTrack: true
      }
    ];
  }

  private updateBudgetData() {
    const categories = this.generateBudgetCategories();
    const totalBudget = categories.reduce((sum, cat) => sum + cat.budgeted, 0);
    const totalSpent = categories.reduce((sum, cat) => sum + cat.spent, 0);
    const totalRemaining = totalBudget - totalSpent;
    const savingsCategory = categories.find(cat => cat.name === 'Savings');
    const savingsRate = savingsCategory ? (savingsCategory.spent / totalSpent) * 100 : 0;

    this.budgetData = {
      totalBudget,
      totalSpent,
      totalRemaining,
      categories,
      insights: this.generateBudgetInsights(categories),
      spendingPatterns: this.generateSpendingPatterns(categories),
      goals: this.generateBudgetGoals(),
      lastUpdated: new Date().toISOString(),
      projectedMonthEnd: Math.round(totalSpent * 1.15), // Project 15% more spending
      savingsRate: Math.round(savingsRate)
    };

    this.notifyListeners(this.budgetData);
  }

  startBudgetTracking() {
    console.log('🔄 Starting budget tracking...');
    
    // Initial data generation
    this.updateBudgetData();
    
    // Update every 20 seconds for demo
    this.updateInterval = window.setInterval(() => {
      this.updateBudgetData();
    }, 20000);
  }

  stopBudgetTracking() {
    console.log('⏹️ Stopping budget tracking...');
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  subscribe(callback: (data: BudgetData) => void) {
    this.listeners.push(callback);
    
    // Send current data immediately if available
    if (this.budgetData) {
      callback(this.budgetData);
    }
    
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }

  private notifyListeners(data: BudgetData) {
    this.listeners.forEach(listener => listener(data));
  }

  getBudgetData(): BudgetData | null {
    return this.budgetData;
  }

  // Add transaction and auto-categorize
  addTransaction(amount: number, description: string, merchantCategory?: string) {
    if (!this.budgetData) return;

    // Simple auto-categorization based on keywords
    const category = this.categorizeTransaction(description, merchantCategory);
    const budgetCategory = this.budgetData.categories.find(cat => 
      cat.name.toLowerCase().includes(category.toLowerCase())
    );

    if (budgetCategory) {
      budgetCategory.spent += amount;
      budgetCategory.remaining -= amount;
      budgetCategory.percentage = (budgetCategory.spent / budgetCategory.budgeted) * 100;

      if (budgetCategory.percentage > 100) budgetCategory.status = 'Over Budget';
      else if (budgetCategory.percentage > 80) budgetCategory.status = 'On Track';
      else budgetCategory.status = 'Under Budget';

      // Update totals
      this.budgetData.totalSpent += amount;
      this.budgetData.totalRemaining -= amount;
      this.budgetData.insights = this.generateBudgetInsights(this.budgetData.categories);
      this.budgetData.lastUpdated = new Date().toISOString();

      this.notifyListeners(this.budgetData);
    }
  }

  private categorizeTransaction(description: string, merchantCategory?: string): string {
    const desc = description.toLowerCase();
    
    if (merchantCategory) {
      const category = merchantCategory.toLowerCase();
      if (category.includes('grocery') || category.includes('food')) return 'Food & Dining';
      if (category.includes('gas') || category.includes('transport')) return 'Transportation';
      if (category.includes('retail') || category.includes('shopping')) return 'Shopping';
      if (category.includes('entertainment')) return 'Entertainment';
      if (category.includes('medical') || category.includes('health')) return 'Healthcare';
    }

    // Keyword-based categorization
    if (desc.includes('grocery') || desc.includes('restaurant') || desc.includes('food')) return 'Food & Dining';
    if (desc.includes('gas') || desc.includes('uber') || desc.includes('parking')) return 'Transportation';
    if (desc.includes('electric') || desc.includes('water') || desc.includes('internet')) return 'Utilities';
    if (desc.includes('movie') || desc.includes('netflix') || desc.includes('spotify')) return 'Entertainment';
    if (desc.includes('pharmacy') || desc.includes('doctor') || desc.includes('hospital')) return 'Healthcare';
    if (desc.includes('amazon') || desc.includes('target') || desc.includes('store')) return 'Shopping';
    if (desc.includes('rent') || desc.includes('mortgage') || desc.includes('insurance')) return 'Housing';
    
    return 'Miscellaneous';
  }

  // Update budget for a category
  updateCategoryBudget(categoryId: string, newBudget: number) {
    if (!this.budgetData) return;

    const category = this.budgetData.categories.find(cat => cat.id === categoryId);
    if (category) {
      const difference = newBudget - category.budgeted;
      category.budgeted = newBudget;
      category.remaining += difference;
      category.percentage = (category.spent / category.budgeted) * 100;

      // Update status
      if (category.percentage > 100) category.status = 'Over Budget';
      else if (category.percentage > 80) category.status = 'On Track';
      else category.status = 'Under Budget';

      // Update total budget
      this.budgetData.totalBudget += difference;
      this.budgetData.totalRemaining += difference;
      this.budgetData.lastUpdated = new Date().toISOString();

      this.notifyListeners(this.budgetData);
    }
  }
}

export const budgetPlanningService = new BudgetPlanningService();
