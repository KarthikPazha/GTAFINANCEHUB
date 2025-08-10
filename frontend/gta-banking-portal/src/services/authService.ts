import api from './apiClient';

export async function login(username: string, password: string) {
  const { data } = await api.post('/auth/login', { username, password });
  if (data?.token) {
    localStorage.setItem('auth_token', data.token);
  }
  return data;
}

export function logout() {
  localStorage.removeItem('auth_token');
}
