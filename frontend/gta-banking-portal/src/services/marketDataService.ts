export interface MarketData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  lastUpdated: string;
}

export interface CurrencyRate {
  from: string;
  to: string;
  rate: number;
  change: number;
  changePercent: number;
  lastUpdated: string;
}

export interface CommodityPrice {
  commodity: string;
  price: number;
  unit: string;
  change: number;
  changePercent: number;
  lastUpdated: string;
}

class MarketDataService {
  private marketData: MarketData[] = [];
  private currencyRates: CurrencyRate[] = [];
  private commodities: CommodityPrice[] = [];
  private listeners: ((data: any) => void)[] = [];
  private updateInterval: number | null = null;

  // Simulate real market data
  private generateMarketData(): MarketData[] {
    const stocks = [
      { symbol: 'AAPL', name: 'Apple Inc.', basePrice: 175.50 },
      { symbol: 'GOOGL', name: 'Alphabet Inc.', basePrice: 2745.30 },
      { symbol: 'MSFT', name: 'Microsoft Corp.', basePrice: 338.20 },
      { symbol: 'TSLA', name: 'Tesla Inc.', basePrice: 243.84 },
      { symbol: 'AMZN', name: 'Amazon.com Inc.', basePrice: 144.25 },
      { symbol: 'META', name: 'Meta Platforms', basePrice: 319.45 },
      { symbol: 'NFLX', name: 'Netflix Inc.', basePrice: 445.67 },
      { symbol: 'NVDA', name: 'NVIDIA Corp.', basePrice: 467.89 },
      { symbol: 'JPM', name: 'JPMorgan Chase', basePrice: 147.32 },
      { symbol: 'BAC', name: 'Bank of America', basePrice: 29.85 }
    ];

    return stocks.map(stock => {
      const volatility = 0.03; // 3% volatility
      const randomChange = (Math.random() - 0.5) * 2 * volatility;
      const newPrice = stock.basePrice * (1 + randomChange);
      const change = newPrice - stock.basePrice;
      const changePercent = (change / stock.basePrice) * 100;

      return {
        symbol: stock.symbol,
        name: stock.name,
        price: Number(newPrice.toFixed(2)),
        change: Number(change.toFixed(2)),
        changePercent: Number(changePercent.toFixed(2)),
        volume: Math.floor(Math.random() * 50000000) + 1000000,
        lastUpdated: new Date().toISOString()
      };
    });
  }

  private generateCurrencyRates(): CurrencyRate[] {
    const currencies = [
      { from: 'USD', to: 'EUR', baseRate: 0.85 },
      { from: 'USD', to: 'GBP', baseRate: 0.78 },
      { from: 'USD', to: 'JPY', baseRate: 147.5 },
      { from: 'USD', to: 'CAD', baseRate: 1.35 },
      { from: 'USD', to: 'AUD', baseRate: 1.52 },
      { from: 'USD', to: 'CHF', baseRate: 0.88 },
      { from: 'EUR', to: 'GBP', baseRate: 0.92 },
      { from: 'EUR', to: 'JPY', baseRate: 173.2 }
    ];

    return currencies.map(currency => {
      const volatility = 0.01; // 1% volatility for currencies
      const randomChange = (Math.random() - 0.5) * 2 * volatility;
      const newRate = currency.baseRate * (1 + randomChange);
      const change = newRate - currency.baseRate;
      const changePercent = (change / currency.baseRate) * 100;

      return {
        from: currency.from,
        to: currency.to,
        rate: Number(newRate.toFixed(4)),
        change: Number(change.toFixed(4)),
        changePercent: Number(changePercent.toFixed(2)),
        lastUpdated: new Date().toISOString()
      };
    });
  }

  private generateCommodities(): CommodityPrice[] {
    const commodities = [
      { commodity: 'Gold', basePrice: 1987.50, unit: 'USD/oz' },
      { commodity: 'Silver', basePrice: 24.35, unit: 'USD/oz' },
      { commodity: 'Crude Oil', basePrice: 81.25, unit: 'USD/bbl' },
      { commodity: 'Natural Gas', basePrice: 2.45, unit: 'USD/MMBtu' },
      { commodity: 'Copper', basePrice: 3.85, unit: 'USD/lb' },
      { commodity: 'Bitcoin', basePrice: 29450.00, unit: 'USD' },
      { commodity: 'Ethereum', basePrice: 1845.50, unit: 'USD' }
    ];

    return commodities.map(commodity => {
      const volatility = commodity.commodity === 'Bitcoin' || commodity.commodity === 'Ethereum' ? 0.05 : 0.02;
      const randomChange = (Math.random() - 0.5) * 2 * volatility;
      const newPrice = commodity.basePrice * (1 + randomChange);
      const change = newPrice - commodity.basePrice;
      const changePercent = (change / commodity.basePrice) * 100;

      return {
        commodity: commodity.commodity,
        price: Number(newPrice.toFixed(2)),
        unit: commodity.unit,
        change: Number(change.toFixed(2)),
        changePercent: Number(changePercent.toFixed(2)),
        lastUpdated: new Date().toISOString()
      };
    });
  }

  startLiveUpdates() {
    console.log('🔄 Starting live market data updates...');
    
    // Initial data generation
    this.updateMarketData();
    
    // Update every 5 seconds
    this.updateInterval = window.setInterval(() => {
      this.updateMarketData();
    }, 5000);
  }

  stopLiveUpdates() {
    console.log('⏹️ Stopping live market data updates...');
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  private updateMarketData() {
    this.marketData = this.generateMarketData();
    this.currencyRates = this.generateCurrencyRates();
    this.commodities = this.generateCommodities();
    
    this.notifyListeners({
      stocks: this.marketData,
      currencies: this.currencyRates,
      commodities: this.commodities,
      timestamp: Date.now()
    });
  }

  subscribe(callback: (data: any) => void) {
    this.listeners.push(callback);
    
    // Send current data immediately
    if (this.marketData.length > 0) {
      callback({
        stocks: this.marketData,
        currencies: this.currencyRates,
        commodities: this.commodities,
        timestamp: Date.now()
      });
    }
    
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }

  private notifyListeners(data: any) {
    this.listeners.forEach(listener => listener(data));
  }

  getStocks(): MarketData[] {
    return this.marketData;
  }

  getCurrencyRates(): CurrencyRate[] {
    return this.currencyRates;
  }

  getCommodities(): CommodityPrice[] {
    return this.commodities;
  }

  // Get specific stock data
  getStock(symbol: string): MarketData | undefined {
    return this.marketData.find(stock => stock.symbol === symbol);
  }

  // Get currency conversion
  convertCurrency(amount: number, from: string, to: string): number {
    if (from === to) return amount;
    
    const rate = this.currencyRates.find(r => r.from === from && r.to === to);
    if (rate) {
      return amount * rate.rate;
    }
    
    // Try reverse rate
    const reverseRate = this.currencyRates.find(r => r.from === to && r.to === from);
    if (reverseRate) {
      return amount / reverseRate.rate;
    }
    
    return amount; // Default to same amount if no rate found
  }
}

export const marketDataService = new MarketDataService();
