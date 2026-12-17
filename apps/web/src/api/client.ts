import axios from 'axios';
import type { ApiError } from './types';

export const api = axios.create({ baseURL: '/api' });

export function getErrorMessage(error: unknown) {
  if (axios.isAxiosError<ApiError>(error)) {
    return error.response?.data?.error?.message ?? 'Could not reach the server.';
  }
  return 'Something went wrong.';
}
