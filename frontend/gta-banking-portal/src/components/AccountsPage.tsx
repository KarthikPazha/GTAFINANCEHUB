import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/apiClient';

interface Account {
  id: number;
  type: string;
  name: string;
  accountNumber: string;
  balance: number;
  currency: string;
  status: string;
  interestRate?: number;
  creditLimit?: number;
}

const AccountsPage: FC = () => {
  console.log('🏦 AccountsPage component is rendering!');
  console.log('🔍 Current URL:', window.location.href);
  console.log('🔍 Current pathname:', window.location.pathname);
  
  const { token } = useAuth();
  console.log('🔑 Token exists:', !!token);
  
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const { data } = await api.get('/accounts');
        setAccounts(data.accounts);
      } catch (err) {
        console.error('Error fetching accounts:', err);
        setError('Using offline data');
        // Fallback to mock data immediately
        setAccounts([
          {
            id: 1,
            type: 'checking',
            name: 'Primary Checking',
            accountNumber: '****1234',
            balance: 15420.75,
            currency: 'USD',
            status: 'Active'
          },
          {
            id: 2,
            type: 'savings',
            name: 'High-Yield Savings',
            accountNumber: '****5678',
            balance: 45890.25,
            currency: 'USD',
            status: 'Active',
            interestRate: 4.5
          },
          {
            id: 3,
            type: 'credit',
            name: 'Travel Rewards Card',
            accountNumber: '****9012',
            balance: -2340.75,
            currency: 'USD',
            status: 'Active',
            creditLimit: 10000
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchAccounts();
  }, [token]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getAccountTypeIcon = (type: string) => {
    switch (type) {
      case 'checking': return '💰';
      case 'savings': return '🏦';
      case 'credit': return '💳';
      default: return '📊';
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-spinner">Loading accounts...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="error-message">
          <h2>Error</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  const totalBalance = accounts
    .filter(acc => acc.type !== 'credit')
    .reduce((sum, acc) => sum + acc.balance, 0);

  const totalCredit = accounts
    .filter(acc => acc.type === 'credit')
    .reduce((sum, acc) => sum + Math.abs(acc.balance), 0);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>💰 My Accounts</h1>
        <p>Manage your banking accounts</p>
      </div>

      <div className="accounts-summary">
        <div className="summary-card">
          <h3>Total Balance</h3>
          <div className="amount positive">{formatCurrency(totalBalance)}</div>
        </div>
        <div className="summary-card">
          <h3>Credit Used</h3>
          <div className="amount negative">{formatCurrency(totalCredit)}</div>
        </div>
        <div className="summary-card">
          <h3>Net Worth</h3>
          <div className="amount">{formatCurrency(totalBalance - totalCredit)}</div>
        </div>
      </div>

      <div className="accounts-grid">
        {accounts.map(account => (
          <div key={account.id} className="account-card">
            <div className="account-header">
              <div className="account-icon">{getAccountTypeIcon(account.type)}</div>
              <div className="account-info">
                <h3>{account.name}</h3>
                <p>{account.accountNumber}</p>
              </div>
              <div className={`account-status ${account.status.toLowerCase()}`}>
                {account.status}
              </div>
            </div>
            
            <div className="account-balance">
              <span className="balance-label">Current Balance</span>
              <span className={`balance-amount ${account.balance < 0 ? 'negative' : 'positive'}`}>
                {formatCurrency(account.balance)}
              </span>
            </div>

            {account.interestRate && (
              <div className="account-detail">
                <span>Interest Rate: {account.interestRate}%</span>
              </div>
            )}

            {account.creditLimit && (
              <div className="account-detail">
                <span>Credit Limit: {formatCurrency(account.creditLimit)}</span>
                <span>Available: {formatCurrency(account.creditLimit + account.balance)}</span>
              </div>
            )}

            <div className="account-actions">
              <button className="btn-primary">View Details</button>
              <button className="btn-secondary">Transfer</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AccountsPage;
