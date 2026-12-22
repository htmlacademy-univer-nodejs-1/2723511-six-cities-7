import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import { toast } from 'react-toastify';
import { Token } from './utils';

const BACKEND_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000';
const REQUEST_TIMEOUT = 10000;

export const createAPI = (): AxiosInstance => {
  const api = axios.create({ baseURL: BACKEND_URL, timeout: REQUEST_TIMEOUT });
  api.interceptors.request.use((config: AxiosRequestConfig) => {
    const token = Token.get();
    if (token) {
      config.headers = config.headers || {};
      config.headers['x-token'] = token;
    }
    return config;
  });
  api.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      toast.dismiss();
      const responseData = error.response?.data as { error?: string; message?: string } | undefined;
      toast.warn(responseData?.error || responseData?.message || error.message);
      return Promise.reject(error);
    }
  );
  return api;
};
