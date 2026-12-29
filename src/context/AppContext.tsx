import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, Store, CartItem, Currency, Country, Order, Complaint, Review } from '../types';
import { MOCK_PRODUCTS, MOCK_STORES, MOCK_ORDERS, MOCK_COMPLAINTS, MOCK_REVIEWS } from '../mockData';
import { DEPARTMENT_PRODUCTS } from '../data/mallDepartments';
import { CURRENCY_META, WORLD_COUNTRIES } from '../data/worldCountries';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
  actionLabel?: string;
  actionPage?: string;
}

interface AppliedPromo {
  code: string;
  rate: number;
}

export type CartDrawerTab = 'bag' | 'saved' | 'orders';
export type ShippingSpeed = 'standard' | 'express';
export type MallPayCardType = 'jazzcash' | 'easypaisa' | 'bank' | 'card';

interface AppContextType {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  selectedStoreId: string | null;
  setSelectedStoreId: (id: string | null) => void;
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
  selectedCategory: string | null;
  setSelectedCategory: (cat: string | null) => void;
  selectedDepartment: 'ground-floor' | 'first-floor' | 'lifestyle' | 'grocery';
  setSelectedDepartment: (dept: 'ground-floor' | 'first-floor' | 'lifestyle' | 'grocery') => void;
  
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartItemCount: number;
  appliedPromo: AppliedPromo | null;
  applyPromoCode: (code: string) => boolean;
  removePromoCode: () => void;
  discountAmount: number;
  shippingSpeed: ShippingSpeed;
  setShippingSpeed: (speed: ShippingSpeed) => void;
  freeShippingThresholdUsd: number;
  shippingFeeUsd: number;
  finalCartTotal: number;

  isCartDrawerOpen: boolean;
  cartDrawerTab: CartDrawerTab;
  openCartDrawer: (tab?: CartDrawerTab) => void;
  closeCartDrawer: () => void;

  isTrackOrderModalOpen: boolean;
  trackedOrderNumber: string;
  openTrackOrderModal: (orderNumber?: string) => void;
  closeTrackOrderModal: () => void;

  isCheckoutModalOpen: boolean;
  openCheckoutModal: () => void;
  closeCheckoutModal: () => void;
  selectedPayCard: MallPayCardType;
  setSelectedPayCard: (card: MallPayCardType) => void;

  wishlist: Product[];
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;

  currency: Currency;
  setCurrency: (c: Currency) => void;
  country: Country;
  setCountry: (c: Country) => void;
  setRegionMode: (region: 'PAK' | 'USA') => void;
  currencySymbol: string;
  convertPrice: (usdAmount: number) => number;
  formatPrice: (usdAmount: number) => string;

  userRole: 'customer' | 'seller' | 'admin' | 'visitor';
  setUserRole: (role: 'customer' | 'seller' | 'admin' | 'visitor') => void;

  products: Product[];
  stores: Store[];
  orders: Order[];
  complaints: Complaint[];
  reviews: Review[];

  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;

  addStore: (store: Omit<Store, 'id'>) => void;
  updateStoreStatus: (storeId: string, status: 'active' | 'pending' | 'suspended') => void;

  addOrder: (order: Omit<Order, 'id' | 'orderNumber' | 'createdAt'>) => string;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;

  addComplaint: (complaint: Omit<Complaint, 'id' | 'ticketNumber' | 'date'>) => void;
  updateComplaintStatus: (id: string, status: Complaint['status']) => void;

  addReview: (review: Omit<Review, 'id' | 'date'>) => void;

  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'error' | 'info', actionLabel?: string, actionPage?: string) => void;

  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const ALL_INITIAL_PRODUCTS: Product[] = [...MOCK_PRODUCTS, ...DEPARTMENT_PRODUCTS];

const isAdminUrlPath = (pathname: string, hash: string): boolean => {
  const p = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  const h = hash.toLowerCase();
  return (
    p === '/admin' ||
    p.endsWith('/admin') ||
    p.startsWith('/admin/') ||
    p === '/adman' ||
    p.endsWith('/adman') ||
    p.startsWith('/adman/') ||
    h === '#admin' ||
    h === '#/admin' ||
    h === '#adman' ||
    h === '#/adman'
  );
};

const getInitialPageFromUrl = (): string => {
  if (typeof window !== 'undefined') {
    const pathname = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    if (isAdminUrlPath(pathname, hash)) {
      return 'admin-login';
    }
    if (pathname === '/login' || hash === '#login') return 'customer-login';
    if (pathname === '/register' || hash === '#register') return 'register';
    if (pathname === '/forgot-password' || hash === '#forgot-password') return 'forgot-password';
    if (pathname === '/shop-login' || hash === '#shop-login') return 'shopkeeper-login';
    if (pathname === '/shop-register' || hash === '#shop-register') return 'shop-register';
  }
  return 'home';
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPageState] = useState<string>(getInitialPageFromUrl);

  const setCurrentPage = React.useCallback((page: string) => {
    setCurrentPageState(page);
    if (typeof window !== 'undefined') {
      const pathname = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      const isAdminUrl = isAdminUrlPath(pathname, hash);

      if (page === 'admin-login' || page === 'admin-dashboard') {
        if (!isAdminUrl) {
          window.history.pushState(null, '', '/admin');
        }
      } else if (page === 'customer-login' || page === 'auth') {
        if (pathname !== '/login') {
          window.history.pushState(null, '', '/login');
        }
      } else if (page === 'register') {
        if (pathname !== '/register') {
          window.history.pushState(null, '', '/register');
        }
      } else if (page === 'forgot-password') {
        if (pathname !== '/forgot-password') {
          window.history.pushState(null, '', '/forgot-password');
        }
      } else if (page === 'shopkeeper-login') {
        if (pathname !== '/shop-login') {
          window.history.pushState(null, '', '/shop-login');
        }
      } else if (page === 'shop-register') {
        if (pathname !== '/shop-register') {
          window.history.pushState(null, '', '/shop-register');
        }
      } else if (
        isAdminUrl ||
        pathname === '/login' ||
        pathname === '/register' ||
        pathname === '/forgot-password' ||
        pathname === '/shop-login' ||
        pathname === '/shop-register'
      ) {
        window.history.pushState(null, '', '/');
      }
    }
  }, []);

  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState<'ground-floor' | 'first-floor' | 'lifestyle' | 'grocery'>('ground-floor');

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('alquresh_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [wishlist, setWishlist] = useState<Product[]>(() => {
    const saved = localStorage.getItem('alquresh_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  const [currency, setCurrency] = useState<Currency>(() => {
    const saved = localStorage.getItem('alquresh_currency');
    return saved && CURRENCY_META[saved] ? saved : 'USD';
  });
  const [country, setCountry] = useState<Country>(() => {
    const saved = localStorage.getItem('alquresh_country');
    return saved && WORLD_COUNTRIES.some((c) => c.name === saved) ? saved : 'Pakistan';
  });
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null);
  const [shippingSpeed, setShippingSpeed] = useState<ShippingSpeed>('standard');
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [cartDrawerTab, setCartDrawerTab] = useState<CartDrawerTab>('bag');
  const [isTrackOrderModalOpen, setIsTrackOrderModalOpen] = useState(false);
  const [trackedOrderNumber, setTrackedOrderNumber] = useState('');
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [selectedPayCard, setSelectedPayCard] = useState<MallPayCardType>('easypaisa');
  const [userRole, setUserRole] = useState<'customer' | 'seller' | 'admin' | 'visitor'>('customer');

  const openCartDrawer = React.useCallback((tab: CartDrawerTab = 'bag') => {
    setCartDrawerTab(tab);
    setIsCartDrawerOpen(true);
  }, []);

  const closeCartDrawer = React.useCallback(() => {
    setIsCartDrawerOpen(false);
  }, []);

  const openTrackOrderModal = React.useCallback((orderNumber = '') => {
    setTrackedOrderNumber(orderNumber);
    setIsTrackOrderModalOpen(true);
  }, []);

  const closeTrackOrderModal = React.useCallback(() => {
    setIsTrackOrderModalOpen(false);
  }, []);

  const openCheckoutModal = React.useCallback(() => {
    setIsCartDrawerOpen(false);
    setIsCheckoutModalOpen(true);
  }, []);

  const closeCheckoutModal = React.useCallback(() => {
    setIsCheckoutModalOpen(false);
  }, []);

  const [products, setProducts] = useState<Product[]>(() => {
    const CATALOG_VERSION = 'v3_markaz_sync';
    const savedVersion = localStorage.getItem('alquresh_catalog_version');
    const saved = localStorage.getItem('alquresh_products');
    if (saved) {
      try {
        const parsed: Product[] = JSON.parse(saved);
        if (savedVersion !== CATALOG_VERSION) {
          const initialIds = new Set(ALL_INITIAL_PRODUCTS.map((p) => p.id));
          const customAdded = parsed.filter((p) => !initialIds.has(p.id));
          localStorage.setItem('alquresh_catalog_version', CATALOG_VERSION);
          return [...ALL_INITIAL_PRODUCTS, ...customAdded];
        }
        const existingIds = new Set(parsed.map((p) => p.id));
        const missing = ALL_INITIAL_PRODUCTS.filter((p) => !existingIds.has(p.id));
        return [...parsed, ...missing];
      } catch {
        localStorage.setItem('alquresh_catalog_version', CATALOG_VERSION);
        return ALL_INITIAL_PRODUCTS;
      }
    }
    localStorage.setItem('alquresh_catalog_version', CATALOG_VERSION);
    return ALL_INITIAL_PRODUCTS;
  });

  const [stores, setStores] = useState<Store[]>(MOCK_STORES);

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('alquresh_orders');
    return saved ? JSON.parse(saved) : MOCK_ORDERS;
  });

  const [complaints, setComplaints] = useState<Complaint[]>(() => {
    const saved = localStorage.getItem('alquresh_complaints');
    return saved ? JSON.parse(saved) : MOCK_COMPLAINTS;
  });

  const [reviews, setReviews] = useState<Review[]>(() => {
    const saved = localStorage.getItem('alquresh_reviews');
    return saved ? JSON.parse(saved) : MOCK_REVIEWS;
  });

  const [toasts, setToasts] = useState<Toast[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    localStorage.setItem('alquresh_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('alquresh_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('alquresh_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('alquresh_complaints', JSON.stringify(complaints));
  }, [complaints]);

  useEffect(() => {
    localStorage.setItem('alquresh_reviews', JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem('alquresh_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('alquresh_currency', currency);
  }, [currency]);

  useEffect(() => {
    localStorage.setItem('alquresh_country', country);
  }, [country]);

  const setRegionMode = React.useCallback((region: 'PAK' | 'USA') => {
    if (region === 'PAK') {
      setCountry('Pakistan');
      setCurrency('PKR');
    } else {
      setCountry('United States');
      setCurrency('USD');
    }
  }, []);

  const showToast = (
    message: string,
    type: 'success' | 'error' | 'info' = 'success',
    actionLabel?: string,
    actionPage?: string
  ) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type, actionLabel, actionPage }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const activeCurrencyMeta = CURRENCY_META[currency] || CURRENCY_META.USD;
  const currencySymbol = activeCurrencyMeta.symbol;

  const convertPrice = React.useCallback(
    (usdAmount: number): number => {
      const rate = activeCurrencyMeta.rate || 1;
      if (activeCurrencyMeta.noDecimals) {
        return Math.round(usdAmount * rate);
      }
      return Math.round(usdAmount * rate * 100) / 100;
    },
    [activeCurrencyMeta]
  );

  const formatPrice = React.useCallback(
    (usdAmount: number): string => {
      const converted = convertPrice(usdAmount);
      if (activeCurrencyMeta.noDecimals) {
        return `${currencySymbol}${Math.round(converted).toLocaleString()}`;
      }
      const isWhole = Math.abs(converted - Math.round(converted)) < 0.005;
      return `${currencySymbol}${converted.toLocaleString(undefined, {
        minimumFractionDigits: isWhole ? 0 : 2,
        maximumFractionDigits: 2,
      })}`;
    },
    [convertPrice, activeCurrencyMeta, currencySymbol]
  );

  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    showToast(`Added "${product.name}" to your shopping bag!`, 'success', 'View Bag', 'open-cart-drawer');
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
    showToast('Item removed from cart.', 'info');
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedPromo(null);
  };

  const applyPromoCode = (rawCode: string): boolean => {
    const code = rawCode.trim().toUpperCase();
    if (code === 'GOLD15' || code === 'TECH500') {
      setAppliedPromo({ code, rate: 0.15 });
      showToast(`Promo code ${code} applied! 15% discount granted.`, 'success');
      return true;
    }
    if (code === 'MALL10' || code === 'PAK10' || code === 'USA10') {
      setAppliedPromo({ code, rate: 0.1 });
      showToast(`Promo code ${code} applied! 10% discount granted.`, 'success');
      return true;
    }
    showToast('Invalid promo code. Try GOLD15, TECH500, or MALL10.', 'error');
    return false;
  };

  const removePromoCode = () => {
    setAppliedPromo(null);
    showToast('Promo code removed.', 'info');
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const discountAmount = appliedPromo ? cartTotal * appliedPromo.rate : 0;
  // Free delivery in Pakistan above Rs. 3,000 (~$11) and in USA/Intl above $75
  const freeShippingThresholdUsd = country === 'Pakistan' ? 11 : 75;
  const standardShippingUsd = country === 'Pakistan' ? 1.5 : 8;
  const expressExtraUsd = country === 'Pakistan' ? 2.5 : 14;
  const baseShippingUsd =
    cart.length === 0 || cartTotal >= freeShippingThresholdUsd ? 0 : standardShippingUsd;
  const shippingFeeUsd =
    cart.length === 0
      ? 0
      : baseShippingUsd + (shippingSpeed === 'express' ? expressExtraUsd : 0);
  const finalCartTotal = Math.max(0, cartTotal - discountAmount) + shippingFeeUsd;

  const toggleWishlist = (product: Product) => {
    setWishlist((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        showToast(`Removed "${product.name}" from wishlist.`, 'info');
        return prev.filter((p) => p.id !== product.id);
      } else {
        showToast(`Added "${product.name}" to your wishlist!`, 'success');
        return [...prev, product];
      }
    });
  };

  const isInWishlist = (productId: string) => wishlist.some((p) => p.id === productId);

  const addProduct = (newProd: Omit<Product, 'id'>) => {
    const product: Product = {
      ...newProd,
      id: `p_${Date.now()}`
    };
    setProducts((prev) => [product, ...prev]);
    showToast('Product added successfully!', 'success');
  };

  const updateProduct = (updated: Product) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    showToast('Product updated successfully!', 'success');
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showToast('Product deleted.', 'info');
  };

  const addStore = (newStore: Omit<Store, 'id'>) => {
    const store: Store = {
      ...newStore,
      id: `s_${Date.now()}`
    };
    setStores((prev) => [...prev, store]);
    showToast('Store registered successfully!', 'success');
  };

  const updateStoreStatus = (storeId: string, status: Store['status']) => {
    setStores((prev) => prev.map((s) => (s.id === storeId ? { ...s, status } : s)));
    showToast(`Store status updated to ${status}.`, 'success');
  };

  const addOrder = (orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt'>) => {
    const orderNumber = `AQ-${Math.floor(10000 + Math.random() * 90000)}`;
    const newOrder: Order = {
      ...orderData,
      id: `ord_${Date.now()}`,
      orderNumber,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    showToast(`Order ${orderNumber} placed successfully!`, 'success');
    return orderNumber;
  };

  const updateOrderStatus = (orderId: string, status: Order['status']) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    showToast(`Order status updated to ${status}.`, 'success');
  };

  const addComplaint = (complaintData: Omit<Complaint, 'id' | 'ticketNumber' | 'date'>) => {
    const ticketNumber = `TICK-${Math.floor(10000 + Math.random() * 90000)}`;
    const newComplaint: Complaint = {
      ...complaintData,
      id: `cmp_${Date.now()}`,
      ticketNumber,
      date: new Date().toISOString().split('T')[0]
    };
    setComplaints((prev) => [newComplaint, ...prev]);
    showToast(`Complaint ${ticketNumber} submitted to Admin Dashboard!`, 'success');
  };

  const updateComplaintStatus = (id: string, status: Complaint['status']) => {
    setComplaints((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    showToast(`Ticket status updated to ${status}.`, 'success');
  };

  const addReview = (reviewData: Omit<Review, 'id' | 'date'>) => {
    const newReview: Review = {
      ...reviewData,
      id: `rev_${Date.now()}`,
      date: new Date().toISOString().split('T')[0]
    };
    setReviews((prev) => [newReview, ...prev]);
    showToast('Thank you for your review!', 'success');
  };

  return (
    <AppContext.Provider
      value={{
        currentPage,
        setCurrentPage,
        selectedStoreId,
        setSelectedStoreId,
        selectedProductId,
        setSelectedProductId,
        selectedCategory,
        setSelectedCategory,
        selectedDepartment,
        setSelectedDepartment,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartTotal,
        cartItemCount,
        appliedPromo,
        applyPromoCode,
        removePromoCode,
        discountAmount,
        shippingSpeed,
        setShippingSpeed,
        freeShippingThresholdUsd,
        shippingFeeUsd,
        finalCartTotal,
        isCartDrawerOpen,
        cartDrawerTab,
        openCartDrawer,
        closeCartDrawer,
        isTrackOrderModalOpen,
        trackedOrderNumber,
        openTrackOrderModal,
        closeTrackOrderModal,
        isCheckoutModalOpen,
        openCheckoutModal,
        closeCheckoutModal,
        selectedPayCard,
        setSelectedPayCard,
        wishlist,
        toggleWishlist,
        isInWishlist,
        currency,
        setCurrency,
        country,
        setCountry,
        setRegionMode,
        currencySymbol,
        convertPrice,
        formatPrice,
        userRole,
        setUserRole,
        products,
        stores,
        orders,
        complaints,
        reviews,
        addProduct,
        updateProduct,
        deleteProduct,
        addStore,
        updateStoreStatus,
        addOrder,
        updateOrderStatus,
        addComplaint,
        updateComplaintStatus,
        addReview,
        toasts,
        showToast,
        searchQuery,
        setSearchQuery
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
