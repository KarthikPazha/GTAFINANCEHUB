import api from './apiClient';

export interface Account {
  id: number;
  accountNumber: string;
  type: string;
  balance: number;
}

export async function getAccounts() {
  try {
    const { data } = await api.get<Account[]>('/accounts');
    return data;
  } catch (err) {
    console.error('getAccounts failed', err);
    throw err;
  }
}

export async function getAccount(id: number) {
  try {
    const { data } = await api.get<Account>(`/accounts/${id}`);
    return data;
  } catch (err) {
    console.error('getAccount failed', err);
    throw err;
  }
}
