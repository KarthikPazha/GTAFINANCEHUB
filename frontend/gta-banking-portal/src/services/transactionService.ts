import api from './apiClient';

export interface Transaction {
  id: number;
  accountId: number;
  date: string;
  amount: number;
  description: string;
}

export interface TransferRequest {
  fromAccountId: number;
  toAccountId: number;
  amount: number;
  description?: string;
}

export interface TransferResponse {
  status: string;
  transfer: TransferRequest;
}

export async function getTransactions() {
  try {
    const { data } = await api.get<Transaction[]>('/transactions');
    return data;
  } catch (err) {
    console.error('getTransactions failed', err);
    throw err;
  }
}

export async function getTransactionsByAccount(accountId: number) {
  try {
    const { data } = await api.get<Transaction[]>(`/transactions/account/${accountId}`);
    return data;
  } catch (err) {
    console.error('getTransactionsByAccount failed', err);
    throw err;
  }
}

export async function transfer(payload: TransferRequest) {
  try {
    const { data } = await api.post<TransferResponse>('/transactions/transfer', payload);
    return data;
  } catch (err) {
    console.error('transfer failed', err);
    throw err;
  }
}
