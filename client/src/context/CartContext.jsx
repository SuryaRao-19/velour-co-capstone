import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../services/api';
import { useAuth } from './AuthContext';
import { FREE_SHIPPING_THRESHOLD, STANDARD_DELIVERY_FEE, GST_RATE } from '../utils/currency';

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
    const handleLogout = () => {
      setCartItems([]);
      setPromoCode('');
      setDrawerOpen(false);
    };
    window.addEventListener('velour:logout', handleLogout);
    return () => window.removeEventListener('velour:logout', handleLogout);
  }, []);

  useEffect(() => {
    if (!user?.token) return;
    let active = true;

    const syncCart = async () => {
      try {
        const guestRaw = localStorage.getItem('velour_cart');
        const guestItems = guestRaw ? JSON.parse(guestRaw) : [];

        if (Array.isArray(guestItems) && guestItems.length > 0) {
          for (const item of guestItems) {
            try {
              await API.post('/api/cart', {
                productId: item.product,
                quantity: item.quantity || 1,
                selectedColor: item.selectedColor || '',
                selectedSize: item.selectedSize || '',
              });
            } catch {
              /* ignore out-of-stock guest items */
            }
          }
          localStorage.removeItem('velour_cart');
        }

        const { data } = await API.get('/api/cart');
        if (active) setCartItems(data.items || []);
      } catch {
        /* ignore fetch failures */
      }
    };

    syncCart();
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
        updated[idx] = {
          ...updated[idx],
          quantity: Math.min(updated[idx].quantity + qty, product.stock),
        };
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
      return { valid: true, message: 'Promo code removed' };
    }
    if (PROMO_RATES[clean]) {
      setPromoCode(clean);
      return { valid: true, message: `${clean} applied (${PROMO_RATES[clean] * 100}% off)` };
    }
    return { valid: false, message: 'Invalid promo code. Try VELOUR10 or WELCOME15.' };
  };

  const itemsPrice = Math.round(
    cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0)
  );
  const discountRate = PROMO_RATES[promoCode] || 0;
  const discountPrice = Math.round(itemsPrice * discountRate);
  const discountedSubtotal = Math.max(0, itemsPrice - discountPrice);
  const shippingPrice =
    discountedSubtotal >= FREE_SHIPPING_THRESHOLD || itemsPrice === 0 ? 0 : STANDARD_DELIVERY_FEE;
  const taxPrice = Math.round(discountedSubtotal * GST_RATE);
  const totalPrice = discountedSubtotal + shippingPrice + taxPrice;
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
