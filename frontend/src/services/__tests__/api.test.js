// src/services/__tests__/api.test.js
import { fetchProducts, createOrder, createRazorpayOrder, verifyPayment } from '../api';

// Mock axios
jest.mock('axios', () => ({
  create: jest.fn(() => ({
    get: jest.fn(),
    post: jest.fn(),
    interceptors: {
      response: { use: jest.fn() }
    }
  }))
}));

// Import the mocked axios
import axios from 'axios';

describe('API Service', () => {
  const mockAxios = axios.create();
  
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('fetchProducts', () => {
    it('should fetch products successfully', async () => {
      const mockProducts = [{ id: 1, name: 'Test Product', price: 29.99 }];
      mockAxios.get.mockResolvedValueOnce({ data: mockProducts });

      const products = await fetchProducts();
      expect(products).toEqual(mockProducts);
      expect(mockAxios.get).toHaveBeenCalledWith('/api/products');
    });

    it('should throw an error when fetch fails', async () => {
      const errorMessage = 'Network Error';
      mockAxios.get.mockRejectedValueOnce(new Error(errorMessage));

      await expect(fetchProducts()).rejects.toThrow('Failed to fetch products');
    });
  });

  describe('createOrder', () => {
    it('should create an order successfully', async () => {
      const orderData = { items: [{ id: 1, quantity: 2 }] };
      const mockResponse = { orderId: '123', status: 'created' };
      mockAxios.post.mockResolvedValueOnce({ data: mockResponse });

      const result = await createOrder(orderData);
      expect(result).toEqual(mockResponse);
      expect(mockAxios.post).toHaveBeenCalledWith('/api/orders', orderData);
    });
  });

  describe('createRazorpayOrder', () => {
    it('should create a Razorpay order successfully', async () => {
      const orderData = { orderId: '123', amount: 1000 };
      const mockResponse = { id: 'rzp_order_123', amount: 1000 };
      mockAxios.post.mockResolvedValueOnce({ data: mockResponse });

      const result = await createRazorpayOrder('123', 1000);
      expect(result).toEqual(mockResponse);
      expect(mockAxios.post).toHaveBeenCalledWith('/api/payments/create', orderData);
    });
  });

  describe('verifyPayment', () => {
    it('should verify payment successfully', async () => {
      const paymentData = { 
        razorpay_payment_id: 'pay_123', 
        razorpay_order_id: 'order_123', 
        razorpay_signature: 'signature_123' 
      };
      const mockResponse = { success: true, message: 'Payment verified' };
      mockAxios.post.mockResolvedValueOnce({ data: mockResponse });

      const result = await verifyPayment(paymentData);
      expect(result).toEqual(mockResponse);
      expect(mockAxios.post).toHaveBeenCalledWith('/api/payments/verify', paymentData);
    });
  });
});