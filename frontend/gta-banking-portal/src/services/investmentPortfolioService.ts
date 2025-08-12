export interface Investment {
  id: string;
  symbol: string;
  name: string;
  type: 'stock' | 'bond' | 'etf' | 'mutual_fund' | 'crypto' | 'real_estate';
  shares: number;
  purchasePrice: number;
  currentPrice: number;
  totalValue: number;
  gainLoss: number;
  gainLossPercent: number;
  dividendYield?: number;
  lastDividend?: string;
  sector?: string;
  riskLevel: 'Low' | 'Medium' | 'High';
}

export interface PortfolioSummary {
  totalValue: number;
  totalGainLoss: number;
  totalGainLossPercent: number;
  dayChange: number;
  dayChangePercent: number;
  diversificationScore: number;
  dividendIncome: number;
  annualReturn: number;
}

export interface AssetAllocation {
  type: string;
  value: number;
  percentage: number;
  color: string;
  target?: number;
  status: 'Balanced' | 'Overweight' | 'Underweight';
}

export interface PortfolioRecommendation {
  id: string;
  type: 'rebalance' | 'diversify' | 'buy' | 'sell' | 'dividend';
  title: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
  expectedImpact: string;
  actionRequired: string;
  riskLevel: 'Low' | 'Medium' | 'High';
}

export interface PerformanceMetrics {
  sharpeRatio: number;
  beta: number;
  alpha: number;
  volatility: number;
  maxDrawdown: number;
  winRate: number;
}

export interface PortfolioData {
  summary: PortfolioSummary;
  investments: Investment[];
  assetAllocation: AssetAllocation[];
  recommendations: PortfolioRecommendation[];
  performanceMetrics: PerformanceMetrics;
  historicalData: { date: string; value: number }[];
  lastUpdated: string;
}

class InvestmentPortfolioService {
  private portfolioData: PortfolioData | null = null;
  private listeners: ((data: PortfolioData) => void)[] = [];
  private updateInterval: number | null = null;

  private generateInvestments(): Investment[] {
    const investments = [
      { symbol: 'AAPL', name: 'Apple Inc.', type: 'stock' as const, shares: 50, purchasePrice: 150.00, sector: 'Technology', dividendYield: 0.5 },
      { symbol: 'GOOGL', name: 'Alphabet Inc.', type: 'stock' as const, shares: 25, purchasePrice: 2500.00, sector: 'Technology', dividendYield: 0 },
      { symbol: 'MSFT', name: 'Microsoft Corp.', type: 'stock' as const, shares: 40, purchasePrice: 300.00, sector: 'Technology', dividendYield: 0.8 },
      { symbol: 'TSLA', name: 'Tesla Inc.', type: 'stock' as const, shares: 30, purchasePrice: 200.00, sector: 'Automotive', dividendYield: 0 },
      { symbol: 'SPY', name: 'SPDR S&P 500 ETF', type: 'etf' as const, shares: 100, purchasePrice: 400.00, sector: 'Diversified', dividendYield: 1.8 },
      { symbol: 'VTI', name: 'Vanguard Total Stock Market ETF', type: 'etf' as const, shares: 80, purchasePrice: 220.00, sector: 'Diversified', dividendYield: 1.5 },
      { symbol: 'VFIAX', name: 'Vanguard S&P 500 Index Fund', type: 'mutual_fund' as const, shares: 120, purchasePrice: 350.00, sector: 'Diversified', dividendYield: 1.6 },
      { symbol: 'BTC', name: 'Bitcoin', type: 'crypto' as const, shares: 2, purchasePrice: 25000.00, sector: 'Cryptocurrency', dividendYield: 0 },
      { symbol: 'VGSLX', name: 'Vanguard REIT Index Fund', type: 'real_estate' as const, shares: 200, purchasePrice: 100.00, sector: 'Real Estate', dividendYield: 3.2 },
      { symbol: 'AGG', name: 'iShares Core US Aggregate Bond ETF', type: 'bond' as const, shares: 150, purchasePrice: 110.00, sector: 'Fixed Income', dividendYield: 2.1 },
      { symbol: 'QQQ', name: 'Invesco QQQ Trust', type: 'etf' as const, shares: 60, purchasePrice: 350.00, sector: 'Technology', dividendYield: 0.6 }
    ];

    return investments.map((inv, index) => {
      // Simulate current price changes
      const volatility = inv.type === 'crypto' ? 0.08 : inv.type === 'stock' ? 0.03 : 0.02;
      const priceChange = (Math.random() - 0.5) * 2 * volatility;
      const currentPrice = inv.purchasePrice * (1 + priceChange);
      const totalValue = inv.shares * currentPrice;
      const totalCost = inv.shares * inv.purchasePrice;
      const gainLoss = totalValue - totalCost;
      const gainLossPercent = (gainLoss / totalCost) * 100;

      let riskLevel: 'Low' | 'Medium' | 'High';
      switch (inv.type) {
        case 'bond':
          riskLevel = 'Low';
          break;
        case 'etf':
        case 'mutual_fund':
          riskLevel = 'Medium';
          break;
        case 'crypto':
          riskLevel = 'High';
          break;
        default: // stock or real_estate
          riskLevel = Math.random() > 0.5 ? 'Medium' : 'High';
          break;
      }

      return {
        id: `investment-${index}`,
        symbol: inv.symbol,
        name: inv.name,
        type: inv.type,
        shares: inv.shares,
        purchasePrice: inv.purchasePrice,
        currentPrice: Number(currentPrice.toFixed(2)),
        totalValue: Number(totalValue.toFixed(2)),
        gainLoss: Number(gainLoss.toFixed(2)),
        gainLossPercent: Number(gainLossPercent.toFixed(2)),
        dividendYield: inv.dividendYield,
        lastDividend: inv.dividendYield > 0 ? new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : undefined,
        sector: inv.sector,
        riskLevel
      };
    });
  }

  private calculatePortfolioSummary(investments: Investment[]): PortfolioSummary {
    const totalValue = investments.reduce((sum, inv) => sum + inv.totalValue, 0);
    const totalCost = investments.reduce((sum, inv) => sum + (inv.shares * inv.purchasePrice), 0);
    const totalGainLoss = totalValue - totalCost;
    const totalGainLossPercent = (totalGainLoss / totalCost) * 100;
    
    // Simulate day change
    const dayChange = totalValue * (Math.random() - 0.5) * 0.02; // ±2% daily change
    const dayChangePercent = (dayChange / totalValue) * 100;
    
    // Calculate diversification score (simplified)
    const sectors = new Set(investments.map(inv => inv.sector).filter(Boolean));
    const diversificationScore = Math.min(100, (sectors.size / 8) * 100); // 8 max sectors
    
    const dividendIncome = investments.reduce((sum, inv) => 
      sum + (inv.dividendYield ? inv.totalValue * (inv.dividendYield / 100) : 0), 0
    );
    
    const annualReturn = 8.5 + (Math.random() - 0.5) * 10; // 3.5% to 13.5%

    return {
      totalValue: Number(totalValue.toFixed(2)),
      totalGainLoss: Number(totalGainLoss.toFixed(2)),
      totalGainLossPercent: Number(totalGainLossPercent.toFixed(2)),
      dayChange: Number(dayChange.toFixed(2)),
      dayChangePercent: Number(dayChangePercent.toFixed(2)),
      diversificationScore: Number(diversificationScore.toFixed(1)),
      dividendIncome: Number(dividendIncome.toFixed(2)),
      annualReturn: Number(annualReturn.toFixed(2))
    };
  }

  private calculateAssetAllocation(investments: Investment[]): AssetAllocation[] {
    const totalValue = investments.reduce((sum, inv) => sum + inv.totalValue, 0);
    const allocation: { [key: string]: { value: number; color: string; target: number } } = {
      'Stocks': { value: 0, color: '#4A90E2', target: 60 },
      'ETFs': { value: 0, color: '#7ED321', target: 25 },
      'Bonds': { value: 0, color: '#F5A623', target: 10 },
      'Crypto': { value: 0, color: '#D0021B', target: 3 },
      'Real Estate': { value: 0, color: '#9013FE', target: 2 }
    };

    investments.forEach(inv => {
      const key = inv.type === 'stock' ? 'Stocks' :
                  inv.type === 'etf' ? 'ETFs' :
                  inv.type === 'bond' ? 'Bonds' :
                  inv.type === 'crypto' ? 'Crypto' :
                  inv.type === 'real_estate' ? 'Real Estate' : 'Stocks';
      allocation[key].value += inv.totalValue;
    });

    return Object.entries(allocation).map(([type, data]) => {
      const percentage = (data.value / totalValue) * 100;
      let status: 'Balanced' | 'Overweight' | 'Underweight';
      
      if (percentage > data.target * 1.2) status = 'Overweight';
      else if (percentage < data.target * 0.8) status = 'Underweight';
      else status = 'Balanced';

      return {
        type,
        value: Number(data.value.toFixed(2)),
        percentage: Number(percentage.toFixed(1)),
        color: data.color,
        target: data.target,
        status
      };
    }).filter(item => item.value > 0);
  }

  private generateRecommendations(investments: Investment[], allocation: AssetAllocation[]): PortfolioRecommendation[] {
    const recommendations: PortfolioRecommendation[] = [];

    // Rebalancing recommendations
    const overweight = allocation.find(a => a.status === 'Overweight');
    const underweight = allocation.find(a => a.status === 'Underweight');
    
    if (overweight && underweight) {
      recommendations.push({
        id: 'rebalance-1',
        type: 'rebalance',
        title: 'Portfolio Rebalancing Needed',
        description: `Your ${overweight.type} allocation is ${overweight.percentage}%, above target of ${overweight.target}%. Consider rebalancing to ${underweight.type}.`,
        priority: 'High',
        expectedImpact: 'Reduced portfolio risk and improved diversification',
        actionRequired: `Sell some ${overweight.type} and buy ${underweight.type}`,
        riskLevel: 'Low'
      });
    }

    // Performance-based recommendations
    const poorPerformers = investments.filter(inv => inv.gainLossPercent < -10);
    if (poorPerformers.length > 0) {
      recommendations.push({
        id: 'sell-1',
        type: 'sell',
        title: 'Review Underperforming Assets',
        description: `${poorPerformers.length} investments are down more than 10%. Consider reviewing these positions.`,
        priority: 'Medium',
        expectedImpact: 'Potential loss reduction',
        actionRequired: 'Analyze fundamentals and consider selling',
        riskLevel: 'Medium'
      });
    }

    // Diversification recommendations
    const sectors = new Set(investments.map(inv => inv.sector).filter(Boolean));
    if (sectors.size < 5) {
      recommendations.push({
        id: 'diversify-1',
        type: 'diversify',
        title: 'Increase Sector Diversification',
        description: 'Your portfolio could benefit from exposure to more sectors for better risk management.',
        priority: 'Medium',
        expectedImpact: 'Reduced portfolio volatility',
        actionRequired: 'Consider adding investments in healthcare, consumer goods, or utilities',
        riskLevel: 'Low'
      });
    }

    // Dividend recommendations
    const dividendStocks = investments.filter(inv => inv.dividendYield && inv.dividendYield > 2);
    if (dividendStocks.length < 3) {
      recommendations.push({
        id: 'dividend-1',
        type: 'dividend',
        title: 'Consider Dividend-Paying Assets',
        description: 'Adding dividend-paying stocks can provide steady income and reduce volatility.',
        priority: 'Low',
        expectedImpact: 'Increased passive income',
        actionRequired: 'Research high-quality dividend stocks or REITs',
        riskLevel: 'Low'
      });
    }

    return recommendations;
  }

  private generatePerformanceMetrics(): PerformanceMetrics {
    return {
      sharpeRatio: Number((Math.random() * 2 + 0.5).toFixed(2)), // 0.5 to 2.5
      beta: Number((Math.random() * 0.6 + 0.7).toFixed(2)), // 0.7 to 1.3
      alpha: Number(((Math.random() - 0.5) * 4).toFixed(2)), // -2% to +2%
      volatility: Number((Math.random() * 10 + 15).toFixed(1)), // 15% to 25%
      maxDrawdown: Number((Math.random() * 15 + 5).toFixed(1)), // 5% to 20%
      winRate: Number((Math.random() * 20 + 50).toFixed(1)) // 50% to 70%
    };
  }

  private generateHistoricalData(): { date: string; value: number }[] {
    const data: { date: string; value: number }[] = [];
    const startValue = 80000;
    const currentDate = new Date();
    
    for (let i = 30; i >= 0; i--) {
      const date = new Date(currentDate);
      date.setDate(date.getDate() - i);
      
      const trend = 0.001; // Slight upward trend
      const volatility = 0.02; // 2% daily volatility
      const randomChange = (Math.random() - 0.5) * 2 * volatility;
      const value = startValue * Math.pow(1 + trend + randomChange, 30 - i);
      
      data.push({
        date: date.toISOString().split('T')[0],
        value: Number(value.toFixed(2))
      });
    }
    
    return data;
  }

  private updatePortfolioData() {
    const investments = this.generateInvestments();
    const summary = this.calculatePortfolioSummary(investments);
    const assetAllocation = this.calculateAssetAllocation(investments);
    const recommendations = this.generateRecommendations(investments, assetAllocation);
    const performanceMetrics = this.generatePerformanceMetrics();
    const historicalData = this.generateHistoricalData();

    this.portfolioData = {
      summary,
      investments,
      assetAllocation,
      recommendations,
      performanceMetrics,
      historicalData,
      lastUpdated: new Date().toISOString()
    };

    this.notifyListeners(this.portfolioData);
  }

  startPortfolioTracking() {
    console.log('🔄 Starting investment portfolio tracking...');
    
    // Initial data generation
    this.updatePortfolioData();
    
    // Update every 10 seconds for demo
    this.updateInterval = window.setInterval(() => {
      this.updatePortfolioData();
    }, 10000);
  }

  stopPortfolioTracking() {
    console.log('⏹️ Stopping investment portfolio tracking...');
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  subscribe(callback: (data: PortfolioData) => void) {
    this.listeners.push(callback);
    
    // Send current data immediately if available
    if (this.portfolioData) {
      callback(this.portfolioData);
    }
    
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }

  private notifyListeners(data: PortfolioData) {
    this.listeners.forEach(listener => listener(data));
  }

  getPortfolioData(): PortfolioData | null {
    return this.portfolioData;
  }

  // Simulate trading actions
  buyInvestment(symbol: string, shares: number, price: number) {
    if (!this.portfolioData) return;

    const existingInvestment = this.portfolioData.investments.find(inv => inv.symbol === symbol);
    if (existingInvestment) {
      // Add to existing position
      const totalCost = (existingInvestment.shares * existingInvestment.purchasePrice) + (shares * price);
      const totalShares = existingInvestment.shares + shares;
      existingInvestment.purchasePrice = totalCost / totalShares;
      existingInvestment.shares = totalShares;
      existingInvestment.totalValue = totalShares * existingInvestment.currentPrice;
      
      const newGainLoss = existingInvestment.totalValue - totalCost;
      existingInvestment.gainLoss = Number(newGainLoss.toFixed(2));
      existingInvestment.gainLossPercent = Number(((newGainLoss / totalCost) * 100).toFixed(2));
    }

    this.updatePortfolioData();
  }

  sellInvestment(symbol: string, shares: number) {
    if (!this.portfolioData) return;

    const investment = this.portfolioData.investments.find(inv => inv.symbol === symbol);
    if (investment && investment.shares >= shares) {
      investment.shares -= shares;
      if (investment.shares === 0) {
        // Remove investment if all shares sold
        this.portfolioData.investments = this.portfolioData.investments.filter(inv => inv.symbol !== symbol);
      } else {
        investment.totalValue = investment.shares * investment.currentPrice;
        const totalCost = investment.shares * investment.purchasePrice;
        const newGainLoss = investment.totalValue - totalCost;
        investment.gainLoss = Number(newGainLoss.toFixed(2));
        investment.gainLossPercent = Number(((newGainLoss / totalCost) * 100).toFixed(2));
      }

      this.updatePortfolioData();
    }
  }
}

export const investmentPortfolioService = new InvestmentPortfolioService();
