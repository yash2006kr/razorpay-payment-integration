import axios from 'axios';

const defaultApiUrl =
  typeof window === 'undefined' ? 'http://localhost:5000' : `${window.location.protocol}//${window.location.hostname}:5000`;
const API_BASE_URL = import.meta.env.VITE_API_URL || defaultApiUrl;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

export const fetchProducts = async () => {
  try {
    const response = await api.get('/api/products');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch products');
  }
};

export const createOrder = async (orderData) => {
  try {
    const response = await api.post('/api/orders', orderData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to create order');
  }
};

export const createRazorpayOrder = async (orderId, amount) => {
  try {
    const response = await api.post('/api/payments/create', { orderId, amount });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to create payment order');
  }
};

export const verifyPayment = async (paymentData) => {
  try {
    const response = await api.post('/api/payments/verify', paymentData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Payment verification failed');
  }
};

export const fetchPaymentConfig = async () => {
  try {
    const response = await api.get('/api/payments/config');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch payment configuration');
  }
};

export const createUpiIntent = async (paymentData) => {
  try {
    const response = await api.post('/api/payments/upi-intent', paymentData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to create UPI QR');
  }
};

export const markManualPayment = async (paymentData) => {
  try {
    const response = await api.post('/api/payments/manual', paymentData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to save manual payment');
  }
};

export default api;
