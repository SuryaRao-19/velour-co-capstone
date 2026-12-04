import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

const PROMO_RATES = {
  VELOUR10: 0.1,
  WELCOME15: 0.15,
};

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [cartItems, setCartItems] = useState(() => {
    try {
      const stored = localStorage.getItem('velour_cart');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (!user?.token) return;
    let active = true;
    API.get('/api/cart')
      .then(({ data }) => {
        if (active) setCartItems(data.items || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.token]);

  useEffect(() => {
    if (!user?.token) {
      localStorage.setItem('velour_cart', JSON.stringify(cartItems));
    }
  }, [cartItems, user?.token]);

  const addToCart = async (product, qty = 1, selectedColor = '', selectedSize = '', openDrawer = true) => {
    if (user?.token) {
      const { data } = await API.post('/api/cart', {
        productId: product._id,
        quantity: qty,
        selectedColor,
        selectedSize,
      });
      setCartItems(data.items || []);
      if (openDrawer) setDrawerOpen(true);
      return;
    }

    setCartItems((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.product === product._id &&
          item.selectedColor === selectedColor &&
          item.selectedSize === selectedSize
      );
      if (idx > -1) {
        const updated = [...prev];
        updated[idx].quantity = Math.min(updated[idx].quantity + qty, product.stock);
        return updated;
      }
      return [
        ...prev,
        {
          product: product._id,
          title: product.title,
          price: product.price,
          image: product.images?.[0] || '',
          stock: product.stock,
          quantity: Math.min(qty, product.stock),
          selectedColor,
          selectedSize,
        },
      ];
    });
    if (openDrawer) setDrawerOpen(true);
  };

  const updateQuantity = async (item, newQty) => {
    if (user?.token && item._id) {
      const { data } = await API.put(`/api/cart/${item._id}`, { quantity: newQty });
      setCartItems(data.items || []);
      return;
    }

    if (newQty <= 0) {
      removeFromCart(item);
      return;
    }
    setCartItems((prev) =>
      prev.map((it) =>
        it.product === item.product &&
        it.selectedColor === item.selectedColor &&
        it.selectedSize === item.selectedSize
          ? { ...it, quantity: Math.min(newQty, it.stock || 99) }
          : it
      )
    );
  };

  const removeFromCart = async (item) => {
    if (user?.token && item._id) {
      const { data } = await API.delete(`/api/cart/${item._id}`);
      setCartItems(data.items || []);
      return;
    }

    setCartItems((prev) =>
      prev.filter(
        (it) =>
          !(
            it.product === item.product &&
            it.selectedColor === item.selectedColor &&
            it.selectedSize === item.selectedSize
          )
      )
    );
  };

  const clearCart = async () => {
    setCartItems([]);
    setPromoCode('');
    localStorage.removeItem('velour_cart');
    if (user?.token) {
      try {
        await API.delete('/api/cart');
      } catch {
        /* ignore */
      }
    }
  };

  const applyPromoCode = (code) => {
    const clean = (code || '').trim().toUpperCase();
    if (!clean) {
      setPromoCode('');
      return { valid: true, message: 'Promo code cleared' };
    }
    if (PROMO_RATES[clean]) {
      setPromoCode(clean);
      return { valid: true, message: `${clean} applied (${PROMO_RATES[clean] * 100}% off)` };
    }
    return { valid: false, message: 'Invalid promo code. Try VELOUR10 or WELCOME15.' };
  };

  const itemsPrice = Number(
    cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0).toFixed(2)
  );
  const discountRate = PROMO_RATES[promoCode] || 0;
  const discountPrice = Number((itemsPrice * discountRate).toFixed(2));
  const discountedSubtotal = Math.max(0, itemsPrice - discountPrice);
  const shippingPrice = discountedSubtotal >= 150 || itemsPrice === 0 ? 0 : 15;
  const taxPrice = Number((discountedSubtotal * 0.08).toFixed(2));
  const totalPrice = Number((discountedSubtotal + shippingPrice + taxPrice).toFixed(2));
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        drawerOpen,
        setDrawerOpen,
        promoCode,
        discountPrice,
        applyPromoCode,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        itemsPrice,
        shippingPrice,
        taxPrice,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
