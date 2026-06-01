import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: string; // matches product id
  name: string;
  slug: string;
  price: number;
  salePrice?: number | null;
  imageUrl: string;
  quantity: number;
  sku?: string;
  collection?: string;
}

export interface WishlistItem {
  id: string; // matches product id
  name: string;
  slug: string;
  price: number;
  imageUrl: string;
}

interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'staff' | 'customer';
  phone?: string;
  avatarUrl?: string;
}

interface SkincareStore {
  // Cart State
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  
  // Coupon State
  activeCoupon: {
    code: string;
    discountType: 'percentage' | 'fixed';
    discountValue: number;
    minPurchaseAmount: number;
  } | null;
  setActiveCoupon: (coupon: SkincareStore['activeCoupon']) => void;
  clearCoupon: () => void;

  // Wishlist State
  wishlist: WishlistItem[];
  toggleWishlist: (item: WishlistItem) => void;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;

  // Profile Cache
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
}

export const useSkincareStore = create<SkincareStore>()(
  persist(
    (set, get) => ({
      // Cart
      cart: [],
      addToCart: (item, quantity = 1) => {
        const currentCart = get().cart;
        const existingItem = currentCart.find((i) => i.id === item.id);

        if (existingItem) {
          set({
            cart: currentCart.map((i) =>
              i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i
            ),
          });
        } else {
          set({ cart: [...currentCart, { ...item, quantity }] });
        }
      },
      removeFromCart: (productId) => {
        set({ cart: get().cart.filter((i) => i.id !== productId) });
      },
      updateCartQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(productId);
          return;
        }
        set({
          cart: get().cart.map((i) =>
            i.id === productId ? { ...i, quantity } : i
          ),
        });
      },
      clearCart: () => set({ cart: [], activeCoupon: null }),

      // Coupons
      activeCoupon: null,
      setActiveCoupon: (coupon) => set({ activeCoupon: coupon }),
      clearCoupon: () => set({ activeCoupon: null }),

      // Wishlist
      wishlist: [],
      toggleWishlist: (item) => {
        const currentWishlist = get().wishlist;
        const exists = currentWishlist.some((i) => i.id === item.id);

        if (exists) {
          set({ wishlist: currentWishlist.filter((i) => i.id !== item.id) });
        } else {
          set({ wishlist: [...currentWishlist, item] });
        }
      },
      isInWishlist: (productId) => {
        return get().wishlist.some((i) => i.id === productId);
      },
      clearWishlist: () => set({ wishlist: [] }),

      // User
      user: null,
      setUser: (user) => set({ user }),
    }),
    {
      name: 'epiphany-skincare-storage', // key in localStorage
      partialize: (state) => ({
        cart: state.cart,
        wishlist: state.wishlist,
        activeCoupon: state.activeCoupon,
      }), // only persist cart, wishlist, and coupons
    }
  )
);
