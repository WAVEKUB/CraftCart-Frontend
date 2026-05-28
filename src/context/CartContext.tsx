"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { cartItemsApi, cartsApi } from "@/lib/api";
import type { CartItem as ApiCartItem, Product as ApiProduct } from "@/lib/api";
import { PLACEHOLDER_IMAGE, adaptProductToCartProduct } from "@/lib/products";

interface FrontendCartItem {
  id: number;
  product: {
    id: number;
    name: string;
    category: string;
    price: number;
    description: string;
    images: string[];
    options: { name: string; values: string[] }[];
    details: string[];
  };
  quantity: number;
  selectedOptions: Record<string, string>;
}

interface CartContextType {
  items: FrontendCartItem[];
  cartId: number | null;
  addToCart: (product: ApiProduct, quantity: number, selectedOptions: Record<string, string>) => void;
  removeFromCart: (itemId: number) => void;
  updateQuantity: (itemId: number, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  loading: boolean;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<FrontendCartItem[]>([]);
  const [cartId, setCartId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const loadCart = useCallback(async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
    
    if (!token) {
      setItems([]);
      setCartId(null);
      return;
    }

    setLoading(true);
    try {
      const cart = await cartsApi.getCart();
      setCartId(cart.id);
      if (typeof window !== "undefined" && cart.id) {
        localStorage.setItem("cart_id", String(cart.id));
      }
      const frontendItems: FrontendCartItem[] = cart.items
        .map((item: ApiCartItem) => ({
          id: item.id,
          product: adaptProductToCartProduct(item.product),
          quantity: item.quantity,
          selectedOptions: {},
        }))
        .sort((a, b) => a.product.name.localeCompare(b.product.name));
      setItems(frontendItems);
    } catch {
      setItems([]);
      setCartId(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const addToCart = useCallback(
    async (product: ApiProduct, quantity: number, _selectedOptions: Record<string, string>) => {
      try {
        const result = await cartItemsApi.addItem(product.id, quantity);
        if (result && result.cartId != null) {
          setCartId(result.cartId);
          if (typeof window !== "undefined") {
            localStorage.setItem("cart_id", String(result.cartId));
          }
        }
        await loadCart();
      } catch (error) {
        console.error("Failed to add to cart:", error);
      }
    },
    [loadCart]
  );

  const removeFromCart = useCallback(async (itemId: number) => {
    if (!cartId) return;
    const prevItems = [...items];
    setItems((prev) => prev.filter((item) => item.id !== itemId));
    try {
      await cartItemsApi.removeItem(cartId, itemId);
      await loadCart();
    } catch (error) {
      console.error("Failed to remove from cart:", error);
      setItems(prevItems);
    }
  }, [cartId, items, loadCart]);

  const updateQuantity = useCallback(async (itemId: number, quantity: number) => {
    if (!cartId) return;
    if (quantity <= 0) {
      await removeFromCart(itemId);
      return;
    }
    const prevItems = [...items];
    setItems((prev) => prev.map((item) => item.id === itemId ? { ...item, quantity } : item));
    try {
      await cartItemsApi.updateItem(cartId, itemId, quantity);
    } catch (error) {
      console.error("Failed to update cart item:", error);
      setItems(prevItems);
    }
  }, [cartId, items, removeFromCart]);

  const clearCart = useCallback(async () => {
    if (!cartId) return;
    try {
      await cartsApi.clearCart();
      setItems([]);
    } catch (error) {
      if (error instanceof Error && error.message.includes("404")) {
        setItems([]);
        setCartId(null);
        return;
      }
      console.error("Failed to clear cart:", error);
    }
  }, [cartId]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        cartId,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
        loading,
        refreshCart: loadCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
