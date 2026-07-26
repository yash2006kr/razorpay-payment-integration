/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useMemo, useState } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  const value = useMemo(() => ({
    cart,
    addToCart: (product) => {
      setCart((items) => {
        const existing = items.find((item) => item._id === product._id || item.id === product.id);
        if (existing) {
          return items.map((item) =>
            item._id === product._id || item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          );
        }
        return [...items, { ...product, quantity: 1 }];
      });
    },
    removeFromCart: (productId) => {
      setCart((items) => items.filter((item) => item._id !== productId && item.id !== productId));
    },
    clearCart: () => setCart([]),
    getTotalItems: () => cart.reduce((total, item) => total + item.quantity, 0),
  }), [cart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    return {
      cart: [],
      addToCart: () => {},
      removeFromCart: () => {},
      clearCart: () => {},
      getTotalItems: () => 0,
    };
  }
  return context;
};
