"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  role: "CUSTOMER" | "ADMIN";
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  stock: number;
  quantity: number;
}

interface ToastState {
  message: string;
  type: "success" | "error" | "info";
}

interface StoreContextValue {
  user: AuthUser | null;
  authLoading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => Promise<void>;
  showToast: (message: string, type?: "success" | "error" | "info") => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_STORAGE_KEY = "saz_enterprises_cart_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback(
    (message: string, type: "success" | "error" | "info" = "success") => {
      setToast({ message, type });
      setTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
      }, 3200);
    },
    []
  );

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      setUser(data.user ?? null);

      if (data.user) {
        const wRes = await fetch("/api/wishlist", { cache: "no-store" });
        if (wRes.ok) {
          const wData = await wRes.json();
          setWishlistIds(
            (wData.items ?? []).map((i: { productId: string }) => i.productId)
          );
        }
      } else {
        setWishlistIds([]);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCart(parsed);
      }
    } catch {
      // ignore invalid storage
    }
  }, [refreshUser]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setWishlistIds([]);
    showToast("Signed out successfully", "info");
  }, [showToast]);

  const addToCart = useCallback(
    (item: Omit<CartItem, "quantity">, qty = 1) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.productId === item.productId);
        if (existing) {
          const nextQty = Math.min(item.stock, existing.quantity + qty);
          return prev.map((i) =>
            i.productId === item.productId ? { ...i, quantity: nextQty } : i
          );
        }
        return [...prev, { ...item, quantity: Math.min(item.stock, qty) }];
      });
      setCartOpen(true);
      showToast(`${item.name} added to cart`);
    },
    [showToast]
  );

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId
          ? { ...i, quantity: Math.min(i.stock, quantity) }
          : i
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!user) {
        showToast("Please sign in to save items to your wishlist", "error");
        return;
      }
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      if (res.ok) {
        const data = await res.json();
        setWishlistIds((prev) =>
          data.wishlisted
            ? [...prev, productId]
            : prev.filter((id) => id !== productId)
        );
        showToast(
          data.wishlisted ? "Saved to wishlist" : "Removed from wishlist",
          "info"
        );
      }
    },
    [user, showToast]
  );

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        refreshUser,
        logout,
        cart,
        cartOpen,
        setCartOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartSubtotal,
        wishlistIds,
        toggleWishlist,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[100] animate-in fade-in slide-in-from-bottom-4">
          <div
            className={`rounded-xl border px-4 py-3 text-sm font-medium shadow-xl backdrop-blur-md ${
              toast.type === "error"
                ? "border-rose-300 bg-rose-950/95 text-rose-100"
                : toast.type === "info"
                  ? "border-gold-400/50 bg-navy-900/95 text-gold-300"
                  : "border-emerald-400/40 bg-navy-900/95 text-white"
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
