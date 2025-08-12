import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/apiClient';

interface Transaction {
  id: number;
  accountId: number;
  date: string;
  amount: number;
  description: string;
  category: string;
  type: 'credit' | 'debit';
  status?: string;
  merchant?: string;
  location?: string;
}

const TransactionsPage: FC = () => {
  const { token } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const { data } = await api.get('/transactions');
        setTransactions(data.transactions);
      } catch (err) {
        console.error('Error fetching transactions:', err);
        setError('Using offline data');
        // Fallback to mock data immediately
        const mockTransactions = [
          {
            id: 1,
            accountId: 1,
            date: '2025-08-11',
            amount: -125.50,
            description: 'Electric Company',
            category: 'Utilities',
            type: 'debit' as const,
            status: 'completed',
            merchant: 'ConEd Electric'
          },
          {
            id: 2,
            accountId: 1,
            date: '2025-08-10',
            amount: -45.20,
            description: 'Grocery Store',
            category: 'Food & Dining',
            type: 'debit' as const,
            status: 'completed',
            merchant: 'Whole Foods Market'
          },
          {
            id: 3,
            accountId: 2,
            date: '2025-08-09',
            amount: 2500.00,
            description: 'Direct Deposit - Salary',
            category: 'Income',
            type: 'credit' as const,
            status: 'completed'
          },
          {
            id: 4,
            accountId: 1,
            date: '2025-08-08',
            amount: -89.99,
            description: 'Internet Service',
            category: 'Utilities',
            type: 'debit' as const,
            status: 'completed',
            merchant: 'Verizon FiOS'
          },
          {
            id: 5,
            accountId: 3,
            date: '2025-08-07',
            amount: -250.75,
            description: 'Credit Card Payment',
            category: 'Transfer',
            type: 'debit' as const,
            status: 'completed'
          }
        ];
        setTransactions(mockTransactions);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [token]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(Math.abs(amount));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getCategoryIcon = (category: string) => {
    const icons: { [key: string]: string } = {
      'Food & Dining': '🍽️',
      'Utilities': '⚡',
      'Income': '💰',
      'Transfer': '↔️',
      'Shopping': '🛒',
      'Transportation': '🚗',
      'Entertainment': '🎬',
      'Healthcare': '🏥',
      'Education': '📚'
    };
    return icons[category] || '📊';
  };

  const filteredTransactions = transactions
    .filter(transaction => {
      if (filter === 'all') return true;
      if (filter === 'credit') return transaction.amount > 0;
      if (filter === 'debit') return transaction.amount < 0;
      return transaction.category.toLowerCase() === filter.toLowerCase();
    })
    .sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
      if (sortBy === 'amount') {
        return Math.abs(b.amount) - Math.abs(a.amount);
      }
      return 0;
    });

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-spinner">Loading transactions...</div>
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

  const totalSpent = transactions
    .filter(t => t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const totalReceived = transactions
    .filter(t => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📊 Transactions</h1>
        <p>View your transaction history</p>
      </div>

      <div className="transactions-summary">
        <div className="summary-card">
          <h3>Total Spent</h3>
          <div className="amount negative">{formatCurrency(totalSpent)}</div>
        </div>
        <div className="summary-card">
          <h3>Total Received</h3>
          <div className="amount positive">{formatCurrency(totalReceived)}</div>
        </div>
        <div className="summary-card">
          <h3>Net Flow</h3>
          <div className={`amount ${(totalReceived - totalSpent) >= 0 ? 'positive' : 'negative'}`}>
            {formatCurrency(totalReceived - totalSpent)}
          </div>
        </div>
      </div>

      <div className="transactions-controls">
        <div className="filter-controls">
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All Transactions</option>
            <option value="credit">Income</option>
            <option value="debit">Expenses</option>
            <option value="utilities">Utilities</option>
            <option value="food & dining">Food & Dining</option>
          </select>
          
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="date">Sort by Date</option>
            <option value="amount">Sort by Amount</option>
          </select>
        </div>
      </div>

      <div className="transactions-list">
        {filteredTransactions.map(transaction => (
          <div key={transaction.id} className="transaction-item">
            <div className="transaction-icon">
              {getCategoryIcon(transaction.category)}
            </div>
            
            <div className="transaction-details">
              <div className="transaction-main">
                <h4>{transaction.description}</h4>
                <p className="transaction-category">{transaction.category}</p>
              </div>
              
              <div className="transaction-meta">
                <span className="transaction-date">{formatDate(transaction.date)}</span>
                {transaction.merchant && (
                  <span className="transaction-merchant">{transaction.merchant}</span>
                )}
              </div>
            </div>

            <div className="transaction-amount">
              <span className={`amount ${transaction.amount >= 0 ? 'positive' : 'negative'}`}>
                {transaction.amount >= 0 ? '+' : '-'}{formatCurrency(transaction.amount)}
              </span>
              <span className="transaction-status">{transaction.status || 'pending'}</span>
            </div>
          </div>
        ))}
      </div>

      {filteredTransactions.length === 0 && (
        <div className="empty-state">
          <h3>No transactions found</h3>
          <p>No transactions match your current filter criteria.</p>
        </div>
      )}
    </div>
  );
};

export default TransactionsPage;
