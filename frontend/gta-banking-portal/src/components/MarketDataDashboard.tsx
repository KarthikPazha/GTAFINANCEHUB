import React, { useState, useEffect } from 'react';
import { marketDataService, type MarketData, type CurrencyRate, type CommodityPrice } from '../services/marketDataService';

const MarketDataDashboard: React.FC = () => {
  const [marketData, setMarketData] = useState<{
    stocks: MarketData[];
    currencies: CurrencyRate[];
    commodities: CommodityPrice[];
    timestamp: number;
  } | null>(null);
  const [selectedView, setSelectedView] = useState<'stocks' | 'currencies' | 'commodities'>('stocks');

  useEffect(() => {
    const unsubscribe = marketDataService.subscribe((data) => {
      setMarketData(data);
    });

    return unsubscribe;
  }, []);

  const formatPrice = (price: number, symbol?: string) => {
    if (symbol && (symbol === 'BTC' || symbol === 'ETH')) {
      return `$${price.toLocaleString()}`;
    }
    return `$${price.toFixed(2)}`;
  };

  const getChangeColor = (change: number) => {
    if (change > 0) return '#10B981'; // Green
    if (change < 0) return '#EF4444'; // Red
    return '#6B7280'; // Gray
  };

  const formatPercentage = (percent: number) => {
    const sign = percent >= 0 ? '+' : '';
    return `${sign}${percent.toFixed(2)}%`;
  };

  if (!marketData) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900">📈 Live Market Data</h3>
        <div className="flex space-x-2">
          {(['stocks', 'currencies', 'commodities'] as const).map((view) => (
            <button
              key={view}
              onClick={() => setSelectedView(view)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedView === view
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {view.charAt(0).toUpperCase() + view.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {selectedView === 'stocks' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm font-medium text-gray-500 border-b pb-2">
            <span>Symbol</span>
            <span>Price</span>
            <span>Change</span>
            <span>Volume</span>
          </div>
          {marketData.stocks.map((stock) => (
            <div key={stock.symbol} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="flex flex-col">
                <span className="font-semibold text-gray-900">{stock.symbol}</span>
                <span className="text-xs text-gray-600">{stock.name}</span>
              </div>
              <div className="font-semibold text-gray-900">
                {formatPrice(stock.price)}
              </div>
              <div className="text-center">
                <div className="font-medium" style={{ color: getChangeColor(stock.change) }}>
                  {formatPercentage(stock.changePercent)}
                </div>
                <div className="text-xs text-gray-500">
                  ${stock.change.toFixed(2)}
                </div>
              </div>
              <div className="text-sm text-gray-600">
                {(stock.volume / 1000000).toFixed(1)}M
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedView === 'currencies' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm font-medium text-gray-500 border-b pb-2">
            <span>Pair</span>
            <span>Rate</span>
            <span>Change</span>
            <span>Updated</span>
          </div>
          {marketData.currencies.map((currency) => (
            <div key={`${currency.from}-${currency.to}`} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="font-semibold text-gray-900">
                {currency.from}/{currency.to}
              </div>
              <div className="font-semibold text-gray-900">
                {currency.rate.toFixed(4)}
              </div>
              <div className="text-center">
                <div className="font-medium" style={{ color: getChangeColor(currency.change) }}>
                  {formatPercentage(currency.changePercent)}
                </div>
                <div className="text-xs text-gray-500">
                  {currency.change.toFixed(4)}
                </div>
              </div>
              <div className="text-xs text-gray-600">
                {new Date(currency.lastUpdated).toLocaleTimeString()}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedView === 'commodities' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm font-medium text-gray-500 border-b pb-2">
            <span>Commodity</span>
            <span>Price</span>
            <span>Change</span>
            <span>Unit</span>
          </div>
          {marketData.commodities.map((commodity) => (
            <div key={commodity.commodity} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="font-semibold text-gray-900">
                {commodity.commodity}
              </div>
              <div className="font-semibold text-gray-900">
                {formatPrice(commodity.price, commodity.commodity)}
              </div>
              <div className="text-center">
                <div className="font-medium" style={{ color: getChangeColor(commodity.change) }}>
                  {formatPercentage(commodity.changePercent)}
                </div>
                <div className="text-xs text-gray-500">
                  ${commodity.change.toFixed(2)}
                </div>
              </div>
              <div className="text-sm text-gray-600">
                {commodity.unit}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 pt-4 border-t">
        <p className="text-xs text-gray-500">
          Last updated: {new Date(marketData.timestamp).toLocaleString()}
        </p>
      </div>
    </div>
  );
};

export default MarketDataDashboard;
