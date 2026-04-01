import axios from 'axios';

import { env } from '@/config/env';
import { registerInterceptors } from '@/services/api/interceptors';

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15000,
});

registerInterceptors(apiClient);
