import axios, { AxiosResponse } from 'axios';

export type ResponseConfig<T> = AxiosResponse<T>;

const axiosInstance = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export function client<TData = unknown, TError = unknown>(config: any): Promise<ResponseConfig<TData>> {
  return axiosInstance.request<TData, ResponseConfig<TData>>(config);
}

export default client; 