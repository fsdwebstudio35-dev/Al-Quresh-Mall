export type AuthRole = 'admin' | 'customer' | 'shopkeeper';

export interface AuthUser {
  id: string;
  fullName: string;
  username: string;
  email: string;
  phone: string;
  role: AuthRole;
  status: 'active' | 'blocked';
  createdAt: string;
}

export interface AuthShop {
  id: string;
  ownerUserId: string;
  shopName: string;
  ownerName: string;
  email: string;
  phone: string;
  address: string;
  category: string;
  status: 'pending' | 'approved' | 'suspended';
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  expiresAt: number;
  user: AuthUser;
  shop?: AuthShop | null;
  setupCompleted?: boolean;
  message?: string;
}

export interface AdminOverviewData {
  totalCustomers: number;
  totalShops: number;
  pendingShops: number;
  approvedShops: number;
}

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  let data: any = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status}).`);
  }
  return data as T;
}

export const authApi = {
  getAdminStatus() {
    return requestJson<{ configured: boolean; setupRequired: boolean }>('/api/auth/admin-status');
  },

  getGoogleStatus() {
    return requestJson<{ configured: boolean }>('/api/auth/google/status');
  },

  adminLogin(payload: { email: string; password: string }) {
    return requestJson<AuthResponse>('/api/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  customerLogin(payload: { identifier: string; password: string; rememberMe: boolean }) {
    return requestJson<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  registerCustomer(payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
    agreeTerms: boolean;
  }) {
    return requestJson<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  shopLogin(payload: { email: string; password: string }) {
    return requestJson<AuthResponse>('/api/auth/shop/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  registerShop(payload: {
    shopName: string;
    ownerName: string;
    email: string;
    phone: string;
    address: string;
    category: string;
    password: string;
    confirmPassword: string;
    agreeTerms: boolean;
  }) {
    return requestJson<AuthResponse>('/api/auth/shop/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  forgotPassword(email: string) {
    return requestJson<{ message: string; smtpConfigured: boolean }>('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  resetPassword(payload: { token: string; password: string; confirmPassword: string }) {
    return requestJson<{ message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  logout(token: string) {
    return requestJson<{ message: string }>('/api/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  updateCustomerProfile(token: string, payload: { fullName: string; phone: string }) {
    return requestJson<{ user: AuthUser; message: string }>('/api/customer/profile', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
  },

  getAdminOverview(token: string) {
    return requestJson<AdminOverviewData>('/api/admin/overview', {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  getAdminUsers(token: string) {
    return requestJson<{ users: AuthUser[] }>('/api/admin/users', {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  updateAdminUserStatus(token: string, userId: string, status: 'active' | 'blocked') {
    return requestJson<{ user: AuthUser }>(`/api/admin/users/${encodeURIComponent(userId)}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    });
  },

  getAdminShops(token: string) {
    return requestJson<{ shops: AuthShop[] }>('/api/admin/shops', {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  updateAdminShopStatus(token: string, shopId: string, status: 'pending' | 'approved' | 'suspended') {
    return requestJson<{ shop: AuthShop }>(`/api/admin/shops/${encodeURIComponent(shopId)}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    });
  },

  getMyShop(token: string) {
    return requestJson<{ shop: AuthShop | null }>('/api/shop/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
  },
};
