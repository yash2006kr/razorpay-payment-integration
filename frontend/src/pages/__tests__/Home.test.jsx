// src/pages/__tests__/Home.test.jsx
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import Home from '../Home';

// Mock the fetch API
global.fetch = jest.fn();

// Mock the CartContext
jest.mock('../../context/CartContext', () => ({
  useCart: () => ({
    getTotalItems: jest.fn().mockReturnValue(0),
    addToCart: jest.fn(),
    removeFromCart: jest.fn(),
    clearCart: jest.fn(),
  }),
}));

describe('Home Component', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  it('renders loading state initially', () => {
    render(
      <Router>
        <Home />
      </Router>
    );
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('displays products after loading', async () => {
    const mockProducts = [{
      id: 1,
      name: 'Test Product',
      price: 29.99,
      description: 'Test description',
      image: 'test.jpg'
    }];

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockProducts),
    });

    render(
      <Router>
        <Home />
      </Router>
    );

    // Wait for the loading to finish and check if the product is displayed
    await waitFor(() => {
      expect(screen.getByText('Test Product')).toBeInTheDocument();
      expect(screen.getByText('$29.99')).toBeInTheDocument();
    });
  });

  it('handles fetch error and shows fallback data', async () => {
    // Mock a failed fetch
    global.fetch.mockRejectedValueOnce(new Error('Failed to fetch'));

    render(
      <Router>
        <Home />
      </Router>
    );

    // Check if fallback products are displayed
    await waitFor(() => {
      expect(screen.getByText('Sample Product 1')).toBeInTheDocument();
    });
  });
});