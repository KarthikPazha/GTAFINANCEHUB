import React, { useState, useEffect } from 'react';
import { creditScoreService, type CreditScoreData } from '../services/creditScoreService';

const CreditScoreMonitor: React.FC = () => {
  const [creditData, setCreditData] = useState<CreditScoreData | null>(null);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'factors' | 'history' | 'recommendations'>('overview');

  useEffect(() => {
    const unsubscribe = creditScoreService.subscribe((data) => {
      setCreditData(data);
    });

    return unsubscribe;
  }, []);

  const getScoreColor = (score: number) => {
    if (score >= 800) return '#10B981'; // Excellent - Green
    if (score >= 740) return '#059669'; // Very Good - Dark Green  
    if (score >= 670) return '#F59E0B'; // Good - Yellow
    if (score >= 580) return '#F97316'; // Fair - Orange
    return '#EF4444'; // Poor - Red
  };

  const getScoreRangeColor = (range: string) => {
    switch (range) {
      case 'Excellent': return '#10B981';
      case 'Very Good': return '#059669';
      case 'Good': return '#F59E0B';
      case 'Fair': return '#F97316';
      case 'Poor': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const handleAlertAction = (alertId: string) => {
    creditScoreService.acknowledgeAlert(alertId);
  };

  const handleImprovementAction = (action: 'pay_down_debt' | 'on_time_payment' | 'dispute_error') => {
    creditScoreService.simulateImprovement(action);
  };

  if (!creditData) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/2 mb-6"></div>
          <div className="h-32 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900">📊 Credit Score Monitor</h3>
        <div className="text-sm text-gray-500">
          Last updated: {new Date(creditData.lastUpdated).toLocaleString()}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
        {(['overview', 'factors', 'history', 'recommendations'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setSelectedTab(tab)}
            className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
              selectedTab === tab
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {selectedTab === 'overview' && (
        <div className="space-y-6">
          {/* Credit Score Circle */}
          <div className="flex items-center justify-center">
            <div className="relative">
              <div 
                className="w-48 h-48 rounded-full border-8 flex items-center justify-center"
                style={{ borderColor: getScoreColor(creditData.currentScore) }}
              >
                <div className="text-center">
                  <div 
                    className="text-4xl font-bold"
                    style={{ color: getScoreColor(creditData.currentScore) }}
                  >
                    {creditData.currentScore}
                  </div>
                  <div 
                    className="text-lg font-medium"
                    style={{ color: getScoreRangeColor(creditData.scoreRange) }}
                  >
                    {creditData.scoreRange}
                  </div>
                  {creditData.change !== 0 && (
                    <div className={`text-sm ${creditData.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {creditData.change > 0 ? '+' : ''}{creditData.change} pts
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => handleImprovementAction('pay_down_debt')}
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="text-2xl mb-2">💳</div>
              <div className="font-medium text-gray-900">Pay Down Debt</div>
              <div className="text-sm text-gray-600">Reduce utilization</div>
            </button>
            <button
              onClick={() => handleImprovementAction('on_time_payment')}
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="text-2xl mb-2">⏰</div>
              <div className="font-medium text-gray-900">On-Time Payment</div>
              <div className="text-sm text-gray-600">Improve history</div>
            </button>
            <button
              onClick={() => handleImprovementAction('dispute_error')}
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="text-2xl mb-2">🔍</div>
              <div className="font-medium text-gray-900">Dispute Error</div>
              <div className="text-sm text-gray-600">Fix report issues</div>
            </button>
          </div>

          {/* Alerts */}
          {creditData.alerts.filter(alert => !alert.acknowledged).length > 0 && (
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-900">Credit Alerts</h4>
              {creditData.alerts.filter(alert => !alert.acknowledged).map((alert) => (
                <div 
                  key={alert.id}
                  className={`p-4 rounded-lg border-l-4 ${
                    alert.severity === 'Critical' ? 'bg-red-50 border-red-400' :
                    alert.severity === 'Warning' ? 'bg-yellow-50 border-yellow-400' :
                    'bg-blue-50 border-blue-400'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-medium text-gray-900">{alert.title}</div>
                      <div className="text-sm text-gray-600 mt-1">{alert.message}</div>
                    </div>
                    <button
                      onClick={() => handleAlertAction(alert.id)}
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      Acknowledge
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Factors Tab */}
      {selectedTab === 'factors' && (
        <div className="space-y-4">
          {creditData.factors.map((factor, index) => (
            <div key={index} className="p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="font-medium text-gray-900">{factor.factor}</div>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 text-xs font-medium rounded ${
                    factor.status === 'Positive' ? 'bg-green-100 text-green-800' :
                    factor.status === 'Negative' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {factor.status}
                  </span>
                  <span className="text-sm text-gray-500">{factor.weight}%</span>
                </div>
              </div>
              <div className="text-sm text-gray-600">{factor.description}</div>
              <div className="mt-2">
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-gray-500">Impact:</span>
                  <span className={`px-2 py-1 text-xs rounded ${
                    factor.impact === 'High' ? 'bg-red-100 text-red-800' :
                    factor.impact === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {factor.impact}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* History Tab */}
      {selectedTab === 'history' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-1 text-sm font-medium text-gray-500 border-b pb-2">
            <span>Date</span>
            <span>Score</span>
            <span>Change</span>
            <span>Reason</span>
          </div>
          {creditData.history.map((entry, index) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-1 py-2 border-b border-gray-100 last:border-b-0">
              <div className="text-sm text-gray-900">{entry.date}</div>
              <div className="text-sm font-medium text-gray-900">{entry.score}</div>
              <div className={`text-sm font-medium ${
                entry.change > 0 ? 'text-green-600' : 
                entry.change < 0 ? 'text-red-600' : 'text-gray-500'
              }`}>
                {entry.change > 0 ? '+' : ''}{entry.change}
              </div>
              <div className="text-sm text-gray-600">{entry.reason || '-'}</div>
            </div>
          ))}
        </div>
      )}

      {/* Recommendations Tab */}
      {selectedTab === 'recommendations' && (
        <div className="space-y-4">
          {creditData.recommendations.map((recommendation) => (
            <div key={recommendation.id} className="p-4 border border-gray-200 rounded-lg">
              <div className="flex items-start justify-between mb-2">
                <div className="font-medium text-gray-900">{recommendation.title}</div>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 text-xs font-medium rounded ${
                    recommendation.priority === 'High' ? 'bg-red-100 text-red-800' :
                    recommendation.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {recommendation.priority}
                  </span>
                  <span className="text-xs text-gray-500">+{recommendation.potentialImpact} pts</span>
                </div>
              </div>
              <div className="text-sm text-gray-600 mb-3">{recommendation.description}</div>
              <div className="text-sm">
                <span className="font-medium text-gray-900">Action needed: </span>
                <span className="text-gray-600">{recommendation.actionRequired}</span>
              </div>
              <div className="mt-2">
                <span className={`px-2 py-1 text-xs rounded ${
                  recommendation.category === 'Payment' ? 'bg-blue-100 text-blue-800' :
                  recommendation.category === 'Utilization' ? 'bg-purple-100 text-purple-800' :
                  recommendation.category === 'History' ? 'bg-green-100 text-green-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {recommendation.category}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CreditScoreMonitor;
