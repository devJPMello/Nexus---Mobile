import type { AxiosError, AxiosInstance } from 'axios';

export function registerInterceptors(client: AxiosInstance) {
  client.interceptors.request.use((config) => config);

  client.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => Promise.reject(error),
  );
}
