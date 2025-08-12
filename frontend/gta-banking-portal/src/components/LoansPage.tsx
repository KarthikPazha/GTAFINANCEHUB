import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/apiClient';

interface Loan {
  id: number;
  type: string;
  lender: string;
  principalAmount: number;
  currentBalance: number;
  interestRate: number;
  monthlyPayment: number;
  nextPaymentDate: string;
  remainingTerm: number;
  status: string;
  originationDate: string;
  paymentHistory?: PaymentRecord[];
}

interface PaymentRecord {
  date: string;
  amount: number;
  principal: number;
  interest: number;
  status: string;
}

const LoansPage: FC = () => {
  const { token } = useAuth();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);

  useEffect(() => {
    const fetchLoans = async () => {
      try {
        const { data } = await api.get('/loans');
        setLoans(data.loans);
      } catch (err) {
        console.error('Error fetching loans:', err);
        setError('Using offline data');
        // Fallback to mock data
        const mockLoans: Loan[] = [
          {
            id: 1,
            type: 'Mortgage',
            lender: 'GTA Finance Bank',
            principalAmount: 350000,
            currentBalance: 285000,
            interestRate: 3.5,
            monthlyPayment: 2850.00,
            nextPaymentDate: '2025-09-01',
            remainingTerm: 240,
            status: 'Current',
            originationDate: '2020-03-15'
          },
          {
            id: 2,
            type: 'Auto Loan',
            lender: 'Auto Finance Corp',
            principalAmount: 25000,
            currentBalance: 12500,
            interestRate: 4.2,
            monthlyPayment: 356.89,
            nextPaymentDate: '2025-08-25',
            remainingTerm: 36,
            status: 'Current',
            originationDate: '2022-08-10'
          },
          {
            id: 3,
            type: 'Personal Loan',
            lender: 'GTA Finance Bank',
            principalAmount: 15000,
            currentBalance: 5600,
            interestRate: 8.9,
            monthlyPayment: 450.00,
            nextPaymentDate: '2025-08-20',
            remainingTerm: 12,
            status: 'Current',
            originationDate: '2023-05-20'
          }
        ];
        setLoans(mockLoans);
      } finally {
        setLoading(false);
      }
    };

    fetchLoans();
  }, [token]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getLoanTypeIcon = (type: string) => {
    const icons: { [key: string]: string } = {
      'Mortgage': '🏠',
      'Auto Loan': '🚗',
      'Personal Loan': '👤',
      'Student Loan': '🎓',
      'Business Loan': '💼'
    };
    return icons[type] || '💰';
  };

  const calculateLoanProgress = (principal: number, current: number) => {
    const paidOff = principal - current;
    return (paidOff / principal) * 100;
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'current': return 'success';
      case 'late': return 'warning';
      case 'delinquent': return 'danger';
      default: return 'neutral';
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-spinner">Loading loans...</div>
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

  const totalBalance = loans.reduce((sum, loan) => sum + loan.currentBalance, 0);
  const totalMonthlyPayments = loans.reduce((sum, loan) => sum + loan.monthlyPayment, 0);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🏦 My Loans</h1>
        <p>Manage your loan accounts and payments</p>
      </div>

      <div className="loans-summary">
        <div className="summary-card">
          <h3>Total Loan Balance</h3>
          <div className="amount negative">{formatCurrency(totalBalance)}</div>
        </div>
        <div className="summary-card">
          <h3>Monthly Payments</h3>
          <div className="amount">{formatCurrency(totalMonthlyPayments)}</div>
        </div>
        <div className="summary-card">
          <h3>Active Loans</h3>
          <div className="amount">{loans.length}</div>
        </div>
      </div>

      <div className="loans-grid">
        {loans.map(loan => (
          <div key={loan.id} className="loan-card">
            <div className="loan-header">
              <div className="loan-icon">{getLoanTypeIcon(loan.type)}</div>
              <div className="loan-info">
                <h3>{loan.type}</h3>
                <p>{loan.lender}</p>
              </div>
              <div className={`loan-status ${getStatusColor(loan.status)}`}>
                {loan.status}
              </div>
            </div>

            <div className="loan-balance">
              <div className="balance-info">
                <span className="current-balance">
                  Current Balance: {formatCurrency(loan.currentBalance)}
                </span>
                <span className="original-amount">
                  Original: {formatCurrency(loan.principalAmount)}
                </span>
              </div>
              
              <div className="loan-progress">
                <div className="progress-bar">
                  <div 
                    className="progress-fill"
                    style={{ 
                      width: `${calculateLoanProgress(loan.principalAmount, loan.currentBalance)}%` 
                    }}
                  ></div>
                </div>
                <span className="progress-text">
                  {calculateLoanProgress(loan.principalAmount, loan.currentBalance).toFixed(1)}% paid off
                </span>
              </div>
            </div>

            <div className="loan-details">
              <div className="detail-row">
                <span>Monthly Payment:</span>
                <strong>{formatCurrency(loan.monthlyPayment)}</strong>
              </div>
              <div className="detail-row">
                <span>Interest Rate:</span>
                <strong>{loan.interestRate}%</strong>
              </div>
              <div className="detail-row">
                <span>Next Payment:</span>
                <strong>{formatDate(loan.nextPaymentDate)}</strong>
              </div>
              <div className="detail-row">
                <span>Remaining Term:</span>
                <strong>{loan.remainingTerm} months</strong>
              </div>
            </div>

            <div className="loan-actions">
              <button 
                className="btn-primary"
                onClick={() => setSelectedLoan(loan)}
              >
                View Details
              </button>
              <button className="btn-secondary">Make Payment</button>
            </div>
          </div>
        ))}
      </div>

      {loans.length === 0 && (
        <div className="empty-state">
          <h3>No loans found</h3>
          <p>You don't have any active loans at this time.</p>
        </div>
      )}

      {/* Loan Details Modal */}
      {selectedLoan && (
        <div className="modal-overlay" onClick={() => setSelectedLoan(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedLoan.type} Details</h2>
              <button className="close-button" onClick={() => setSelectedLoan(null)}>×</button>
            </div>
            
            <div className="modal-body">
              <div className="loan-detail-grid">
                <div className="detail-item">
                  <label>Lender</label>
                  <span>{selectedLoan.lender}</span>
                </div>
                <div className="detail-item">
                  <label>Origination Date</label>
                  <span>{formatDate(selectedLoan.originationDate)}</span>
                </div>
                <div className="detail-item">
                  <label>Original Amount</label>
                  <span>{formatCurrency(selectedLoan.principalAmount)}</span>
                </div>
                <div className="detail-item">
                  <label>Current Balance</label>
                  <span>{formatCurrency(selectedLoan.currentBalance)}</span>
                </div>
                <div className="detail-item">
                  <label>Interest Rate</label>
                  <span>{selectedLoan.interestRate}%</span>
                </div>
                <div className="detail-item">
                  <label>Monthly Payment</label>
                  <span>{formatCurrency(selectedLoan.monthlyPayment)}</span>
                </div>
                <div className="detail-item">
                  <label>Remaining Term</label>
                  <span>{selectedLoan.remainingTerm} months</span>
                </div>
                <div className="detail-item">
                  <label>Next Payment Due</label>
                  <span>{formatDate(selectedLoan.nextPaymentDate)}</span>
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button className="btn-primary">Make Payment</button>
              <button className="btn-secondary" onClick={() => setSelectedLoan(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoansPage;
