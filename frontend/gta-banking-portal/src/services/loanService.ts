import api from './apiClient';

export interface Loan {
  id: number;
  type: string;
  balance: number;
  rate: number;
}

export async function getLoans() {
  try {
    const { data } = await api.get<Loan[]>('/loans');
    return data;
  } catch (err) {
    console.error('getLoans failed', err);
    throw err;
  }
}
