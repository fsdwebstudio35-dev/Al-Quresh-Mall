import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi, AuthUser, AuthShop } from '../services/authApi';

interface AuthContextValue {
  user: AuthUser | null;
  shop: AuthShop | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isShopkeeper: boolean;
  adminSetupRequired: boolean;
  googleConfigured: boolean;
  refreshAdminStatus: () => Promise<void>;
  loginAdmin: (email: string, password: string) => Promise<{ user: AuthUser; setupCompleted: boolean }>;
  loginCustomer: (identifier: string, password: string, rememberMe: boolean) => Promise<AuthUser>;
  registerCustomer: (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
    agreeTerms: boolean;
  }) => Promise<AuthUser>;
  loginShopkeeper: (email: string, password: string) => Promise<{ user: AuthUser; shop: AuthShop | null }>;
  registerShop: (payload: {
    shopName: string;
    ownerName: string;
    email: string;
    phone: string;
    address: string;
    category: string;
    password: string;
    confirmPassword: string;
    agreeTerms: boolean;
  }) => Promise<{ user: AuthUser; shop: AuthShop | null }>;
  updateProfile: (fullName: string, phone: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Keep session bearer token strictly in React memory (never persisted in localStorage/sessionStorage).
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [shop, setShop] = useState<AuthShop | null>(null);
  const [adminSetupRequired, setAdminSetupRequired] = useState(false);
  const [googleConfigured, setGoogleConfigured] = useState(false);

  const refreshAdminStatus = useCallback(async () => {
    try {
      const status = await authApi.getAdminStatus();
      setAdminSetupRequired(status.setupRequired);
    } catch {
      // Leave default state if server status check fails transiently.
    }
  }, []);

  useEffect(() => {
    refreshAdminStatus();
    authApi
      .getGoogleStatus()
      .then((res) => setGoogleConfigured(res.configured))
      .catch(() => setGoogleConfigured(false));
  }, [refreshAdminStatus]);

  const applySession = (nextToken: string, nextUser: AuthUser, nextShop?: AuthShop | null) => {
    setToken(nextToken);
    setUser(nextUser);
    setShop(nextShop ?? null);
  };

  const loginAdmin = async (email: string, password: string) => {
    const res = await authApi.adminLogin({ email, password });
    applySession(res.token, res.user, null);
    setAdminSetupRequired(false);
    return { user: res.user, setupCompleted: Boolean(res.setupCompleted) };
  };

  const loginCustomer = async (identifier: string, password: string, rememberMe: boolean) => {
    const res = await authApi.customerLogin({ identifier, password, rememberMe });
    applySession(res.token, res.user, res.shop ?? null);
    if (rememberMe) {
      localStorage.setItem('alquresh_remembered_login', identifier.trim());
    } else {
      localStorage.removeItem('alquresh_remembered_login');
    }
    return res.user;
  };

  const registerCustomer = async (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
    agreeTerms: boolean;
  }) => {
    const res = await authApi.registerCustomer(payload);
    applySession(res.token, res.user, null);
    return res.user;
  };

  const loginShopkeeper = async (email: string, password: string) => {
    const res = await authApi.shopLogin({ email, password });
    applySession(res.token, res.user, res.shop ?? null);
    return { user: res.user, shop: res.shop ?? null };
  };

  const registerShop = async (payload: {
    shopName: string;
    ownerName: string;
    email: string;
    phone: string;
    address: string;
    category: string;
    password: string;
    confirmPassword: string;
    agreeTerms: boolean;
  }) => {
    const res = await authApi.registerShop(payload);
    applySession(res.token, res.user, res.shop ?? null);
    return { user: res.user, shop: res.shop ?? null };
  };

  const updateProfile = async (fullName: string, phone: string) => {
    if (!token) throw new Error('You must be signed in to update your profile.');
    const res = await authApi.updateCustomerProfile(token, { fullName, phone });
    setUser(res.user);
    return res.user;
  };

  const logout = async () => {
    const currentToken = token;
    setToken(null);
    setUser(null);
    setShop(null);
    if (currentToken) {
      try {
        await authApi.logout(currentToken);
      } catch {
        // Ignore network errors during logout; client memory is already cleared.
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        shop,
        token,
        isAuthenticated: Boolean(user && token),
        isAdmin: user?.role === 'admin',
        isShopkeeper: user?.role === 'shopkeeper',
        adminSetupRequired,
        googleConfigured,
        refreshAdminStatus,
        loginAdmin,
        loginCustomer,
        registerCustomer,
        loginShopkeeper,
        registerShop,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
