import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://127.0.0.1:3000',
});

// Автоматически подставляем JWT-токен в каждый запрос
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export type UserRole = 'admin' | 'storekeeper' | 'purchaser';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Администратор',
  storekeeper: 'Кладовщик',
  purchaser: 'Закупщик',
};