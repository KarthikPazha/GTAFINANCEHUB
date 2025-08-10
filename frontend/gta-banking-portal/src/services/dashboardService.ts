import api from './apiClient';

export interface DashboardSummary {
  totalBalance: number;
  accounts: number;
  recentTransactions: Array<{ id: number; amount: number; description: string }>;
}

export async function getDashboardSummary() {
  console.log('getDashboardSummary: Starting API call to /dashboard/summary');
  console.log('API base URL:', api.defaults.baseURL);
  
  try {
    const response = await api.get<DashboardSummary>('/dashboard/summary');
    console.log('getDashboardSummary: Response status:', response.status);
    console.log('getDashboardSummary: Response data:', response.data);
    return response.data;
  } catch (err: any) {
    console.error('getDashboardSummary failed:', err);
    console.error('Error response:', err.response);
    console.error('Error config:', err.config);
    throw err;
  }
}
