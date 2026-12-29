import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { authApi, AuthUser, AuthShop, AdminOverviewData } from '../services/authApi';
import { 
  ShieldCheck, Store, Package, ShoppingBag, MessageSquare, 
  Settings, TrendingUp, ArrowLeft, Search, PlusCircle, Trash2, 
  Eye, CheckCircle2, AlertCircle, Clock, Truck, DollarSign, 
  Users, Tag, Bell, LogOut, Printer, X, Filter, Sparkles, ExternalLink,
  Building2, UtensilsCrossed, ShoppingBasket, Star, Download, Percent, Pencil
} from 'lucide-react';
import { Product, Order, Category, Offer, Customer } from '../types';
import { MOCK_CUSTOMERS, MOCK_CATEGORIES } from '../mockData';
import { MALL_DEPARTMENTS, CAFE_CATEGORIES } from '../data/mallDepartments';

interface CouponItem {
  id: string;
  code: string;
  value: string;
  validUntil: string;
  scope: string;
  active: boolean;
}

export const AdminDashboard: React.FC = () => {
  const { 
    stores, orders, products, complaints, reviews,
    updateStoreStatus, updateOrderStatus, addProduct, updateProduct, deleteProduct,
    updateComplaintStatus, currencySymbol, setCurrentPage, setSelectedDepartment, showToast 
  } = useApp();
  const { user, token, logout } = useAuth();

  const [dbUsers, setDbUsers] = useState<AuthUser[]>([]);
  const [dbShops, setDbShops] = useState<AuthShop[]>([]);
  const [dbOverview, setDbOverview] = useState<AdminOverviewData | null>(null);
  const [loadingDbData, setLoadingDbData] = useState(false);

  const loadAdminBackendData = useCallback(async () => {
    if (!token) return;
    setLoadingDbData(true);
    try {
      const [overviewRes, usersRes, shopsRes] = await Promise.all([
        authApi.getAdminOverview(token),
        authApi.getAdminUsers(token),
        authApi.getAdminShops(token),
      ]);
      setDbOverview(overviewRes);
      setDbUsers(usersRes.users);
      setDbShops(shopsRes.shops);
    } catch (err: any) {
      showToast(err?.message || 'Could not load admin accounts from server.', 'error');
    } finally {
      setLoadingDbData(false);
    }
  }, [token, showToast]);

  useEffect(() => {
    loadAdminBackendData();
  }, [loadAdminBackendData]);

  const adminDisplayName = user?.fullName || 'Administrator';
  const adminInitials = adminDisplayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'AD';

  const [activeSection, setActiveSection] = useState<
    'overview' | 'departments' | 'products' | 'grocery' | 'cafe' | 'orders' | 'categories' | 'customers' | 'coupons' | 'stores' | 'complaints' | 'reviews' | 'settings'
  >('overview');

  const [searchFilter, setSearchFilter] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [selectedOrderForInvoice, setSelectedOrderForInvoice] = useState<Order | null>(null);

  // Modals state
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [isAddCouponModalOpen, setIsAddCouponModalOpen] = useState(false);
  const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // New Product Form state
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdOriginalPrice, setNewProdOriginalPrice] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('Gold & Luxury Jewelry');
  const [newProdStock, setNewProdStock] = useState('15');
  const [newProdImage, setNewProdImage] = useState('https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80');
  const [newProdDesc, setNewProdDesc] = useState('');

  // New Category Form state
  const [newCatName, setNewCatName] = useState('');
  const [newCatImage, setNewCatImage] = useState('https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=80');

  // New Coupon Form state
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponValue, setNewCouponValue] = useState('20% OFF');
  const [newCouponDate, setNewCouponDate] = useState('2026-12-31');
  const [newCouponScope, setNewCouponScope] = useState('All Departments');
  const [couponsList, setCouponsList] = useState<CouponItem[]>([
    { id: 'cp1', code: 'QURESH20', value: '20% OFF', validUntil: '2026-12-31', scope: 'All Mall Departments', active: true },
    { id: 'cp2', code: 'MUNCH15', value: '15% OFF', validUntil: '2026-10-31', scope: 'Munchers Cafe', active: true },
    { id: 'cp3', code: 'FRESH10', value: '10% OFF', validUntil: '2026-11-30', scope: 'Grocery Store', active: true },
  ]);

  // Edit product modal state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Customer Management state
  const [customersList, setCustomersList] = useState<Customer[]>(MOCK_CUSTOMERS);
  const [categoriesList, setCategoriesList] = useState<Category[]>(MOCK_CATEGORIES);

  // Settings State
  const [platformName, setPlatformName] = useState('AL-QURESH MALL');
  const [supportPhone, setSupportPhone] = useState('+92 300 1234567');
  const [supportEmail, setSupportEmail] = useState('info@alqureshmall.com');
  const [codEnabled, setCodEnabled] = useState(true);
  const [taxPercent, setTaxPercent] = useState('5');
  const [commissionRate, setCommissionRate] = useState('8.5');

  const groceryProducts = products.filter(
    (p) => p.attributes?.Department === 'grocery' || p.storeId === 's_gr' || p.storeName.toLowerCase().includes('cash & carry')
  );
  const cafeProducts = products.filter(
    (p) => p.attributes?.Department === 'cafe' || p.storeId === 's_cafe' || p.storeName.toLowerCase().includes('munchers')
  );
  const cafeOrders = orders.filter(
    (o) => o.orderType === 'cafe' || o.items.some((i) => i.product.attributes?.Department === 'cafe' || i.product.storeId === 's_cafe')
  );

  const totalMallSales = orders.reduce((sum, o) => sum + o.totalAmount, 0) + 420000;
  const pendingOrdersCount = orders.filter(o => o.status === 'Pending' || o.status === 'Confirmed' || o.status === 'Processing').length;
  const lowStockProductsCount = products.filter(p => p.stockQuantity <= 5).length;

  const handleExportSalesCSV = () => {
    const header = 'Order Number,Date,Customer,Email,Type,Fulfillment,Payment Method,Payment Status,Status,Total\n';
    const rows = orders.map((o) =>
      [
        o.orderNumber,
        o.createdAt,
        `"${o.customerName}"`,
        o.customerEmail,
        o.orderType || 'mall',
        o.fulfillmentType || 'Delivery',
        `"${o.paymentMethod}"`,
        o.paymentStatus,
        o.status,
        o.totalAmount,
      ].join(',')
    );
    const blob = new Blob([header + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `al-quresh-mall-sales-report-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Sales report CSV downloaded!', 'success');
  };

  const handleAdjustStock = (p: Product, delta: number) => {
    const nextQty = Math.max(0, p.stockQuantity + delta);
    updateProduct({ ...p, stockQuantity: nextQty, inStock: nextQty > 0 });
  };

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'new' | 'edit') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (target === 'new') setNewProdImage(reader.result);
        else if (editingProduct) setEditingProduct({ ...editingProduct, image: reader.result, images: [reader.result] });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode.trim()) return;
    setCouponsList((prev) => [
      {
        id: `cp_${Date.now()}`,
        code: newCouponCode.trim().toUpperCase(),
        value: newCouponValue,
        validUntil: newCouponDate,
        scope: newCouponScope,
        active: true,
      },
      ...prev,
    ]);
    setNewCouponCode('');
    setIsAddCouponModalOpen(false);
    showToast('Promotion coupon created!', 'success');
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdPrice) {
      showToast('Please enter product name and price', 'error');
      return;
    }

    const isCafe = CAFE_CATEGORIES.filter((c) => c !== 'All').includes(newProdCategory as any);
    const matchedDept = MALL_DEPARTMENTS.find((d) =>
      d.subGroups.some((sg) => sg.categories.includes(newProdCategory))
    );

    const storeId = isCafe ? 's_cafe' : matchedDept?.id === 'grocery' ? 's_gr' : 's1';
    const storeName = isCafe
      ? 'Munchers Cafe'
      : matchedDept?.id === 'grocery'
      ? 'Al-Quresh Cash & Carry'
      : matchedDept?.name || 'Al-Quresh Mall Flagship';

    addProduct({
      storeId,
      storeName,
      name: newProdName,
      slug: newProdName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      category: newProdCategory,
      price: parseFloat(newProdPrice),
      originalPrice: newProdOriginalPrice ? parseFloat(newProdOriginalPrice) : undefined,
      discountPercentage: newProdOriginalPrice ? Math.round(((parseFloat(newProdOriginalPrice) - parseFloat(newProdPrice)) / parseFloat(newProdOriginalPrice)) * 100) : 0,
      rating: 5.0,
      reviewCount: 0,
      image: newProdImage,
      images: [newProdImage],
      description: newProdDesc || 'Fresh addition to AL QURESH MALL.',
      inStock: true,
      stockQuantity: parseInt(newProdStock) || 10,
      attributes: isCafe
        ? { Department: 'cafe', FoodCategory: newProdCategory }
        : matchedDept
        ? { Department: matchedDept.id, SubCategory: newProdCategory }
        : undefined
    });
    setNewProdName('');
    setNewProdPrice('');
    setNewProdOriginalPrice('');
    setNewProdDesc('');
    setIsAddProductModalOpen(false);
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName) return;
    const newCategoryItem: Category = {
      id: `c_${Date.now()}`,
      name: newCatName,
      slug: newCatName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      iconName: 'Crown',
      image: newCatImage,
      itemCount: 0
    };
    setCategoriesList(prev => [...prev, newCategoryItem]);
    showToast(`Category "${newCatName}" added successfully!`, 'success');
    setNewCatName('');
    setIsAddCategoryModalOpen(false);
  };

  const toggleCustomerStatus = (id: string) => {
    setCustomersList(prev => prev.map(c => {
      if (c.id === id) {
        const nextStatus = c.status === 'active' ? 'blocked' : 'active';
        showToast(`Customer status changed to ${nextStatus}`, 'info');
        return { ...c, status: nextStatus };
      }
      return c;
    }));
  };

  const handleToggleDbUserStatus = async (dbUser: AuthUser) => {
    if (!token) return;
    const nextStatus = dbUser.status === 'active' ? 'blocked' : 'active';
    try {
      const res = await authApi.updateAdminUserStatus(token, dbUser.id, nextStatus);
      setDbUsers((prev) => prev.map((u) => (u.id === dbUser.id ? res.user : u)));
      showToast(`Account "${dbUser.email}" marked as ${nextStatus}.`, 'success');
    } catch (err: any) {
      showToast(err?.message || 'Failed to update account status.', 'error');
    }
  };

  const handleUpdateDbShopStatus = async (shopId: string, status: 'pending' | 'approved' | 'suspended') => {
    if (!token) return;
    try {
      const res = await authApi.updateAdminShopStatus(token, shopId, status);
      setDbShops((prev) => prev.map((s) => (s.id === shopId ? res.shop : s)));
      const overviewRes = await authApi.getAdminOverview(token);
      setDbOverview(overviewRes);
      showToast(`Shop status updated to ${status}.`, 'success');
    } catch (err: any) {
      showToast(err?.message || 'Failed to update shop status.', 'error');
    }
  };

  const q = searchFilter.trim().toLowerCase();
  const filteredOrders = orders.filter((o) => {
    const matchesStatus = orderStatusFilter === 'all' || o.status.toLowerCase() === orderStatusFilter.toLowerCase();
    const matchesSearch = q
      ? o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        (o.trackingNumber || '').toLowerCase().includes(q) ||
        (o.paymentMethod || '').toLowerCase().includes(q) ||
        (o.department || '').toLowerCase().includes(q)
      : true;
    return matchesStatus && matchesSearch;
  });

  const filteredProducts = products.filter((p) => {
    return q
      ? p.name.toLowerCase().includes(q) ||
        p.storeName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.attributes ? Object.values(p.attributes).join(' ').toLowerCase().includes(q) : false)
      : true;
  });

  return (
    <div className="min-h-screen bg-[#F6FAF7] text-[#1F2937] flex flex-col font-sans">
      
      {/* Top Admin Header Bar (Clean White & Green) */}
      <header className="bg-white border-b border-[#E2EBE5] px-6 py-4 sticky top-0 z-30 flex items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 bg-[#36A852] rounded-xl flex items-center justify-center text-white shadow-md font-black">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-black text-base text-[#111827] tracking-wide">AL-QURESH MALL</h1>
                <span className="bg-[#EAF7EE] text-[#36A852] border border-[#36A852]/30 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                  Super Admin
                </span>
              </div>
              <p className="text-[10px] text-gray-500">Enterprise Control & Operations System</p>
            </div>
          </div>
        </div>

        {/* Global Admin Search Bar */}
        <div className="hidden md:flex items-center flex-1 max-w-md mx-6">
          <div className="w-full relative">
            <input
              type="text"
              placeholder="Search orders, products, customers..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full bg-[#F6FAF7] text-[#111827] pl-9 pr-4 py-2 rounded-xl text-xs border border-gray-200 focus:outline-none focus:border-[#36A852] focus:bg-white transition-all"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            {searchFilter && (
              <button onClick={() => setSearchFilter('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 text-xs">
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Actions & Profile */}
        <div className="flex items-center gap-3">
          {/* Notifications Button */}
          <div className="relative">
            <button
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="p-2.5 bg-[#F6FAF7] hover:bg-gray-100 border border-gray-200 rounded-xl text-gray-700 relative transition-all"
              title="Notifications"
            >
              <Bell className="w-4 h-4 text-[#36A852]" />
              {pendingOrdersCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center animate-pulse">
                  {pendingOrdersCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-gray-200 p-4 space-y-3 z-50 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                  <span className="font-bold text-[#111827]">Admin Notifications</span>
                  <span className="text-[10px] text-[#36A852] font-bold">{pendingOrdersCount} pending</span>
                </div>
                <div className="space-y-2">
                  <div className="p-2.5 rounded-xl bg-[#F6FAF7] border border-gray-100 space-y-1">
                    <p className="font-bold text-[#111827] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#36A852]" />
                      <span>{pendingOrdersCount} Orders Awaiting Dispatch</span>
                    </p>
                    <p className="text-[11px] text-gray-500">Review pending orders and prepare armored couriers.</p>
                  </div>
                  {lowStockProductsCount > 0 && (
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-100 space-y-1">
                      <p className="font-bold text-amber-700 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Low Stock Warning</span>
                      </p>
                      <p className="text-[11px] text-amber-600">{lowStockProductsCount} products have 5 or fewer items remaining.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* View Public Storefront Button */}
          <button
            onClick={() => { setCurrentPage('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="flex items-center gap-1.5 bg-[#36A852] hover:bg-[#2e9045] text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Storefront</span>
          </button>

          {/* Admin Avatar */}
          <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
            <div className="w-8 h-8 rounded-full bg-[#36A852] text-white font-bold flex items-center justify-center text-xs shadow">
              {adminInitials}
            </div>
            <div className="hidden lg:block text-left text-xs">
              <p className="font-bold text-[#111827] leading-tight">{adminDisplayName}</p>
              <p className="text-[10px] text-[#36A852] font-semibold">{user?.email || 'Admin Online'}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Admin Body */}
      <div className="flex-1 flex flex-col md:flex-row">
        
        {/* Left Sidebar (Clean White & Green) */}
        <aside className="w-full md:w-64 bg-white border-r border-[#E2EBE5] p-4 space-y-6 shrink-0 shadow-sm">
          
          <div className="space-y-1">
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">Main Menu</p>
            
            <button
              onClick={() => setActiveSection('overview')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'overview' ? 'bg-[#36A852] text-white shadow-md' : 'text-gray-700 hover:bg-[#F6FAF7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <TrendingUp className="w-4 h-4" />
                <span>Dashboard</span>
              </div>
            </button>

            <button
              onClick={() => setActiveSection('orders')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'orders' ? 'bg-[#36A852] text-white shadow-md' : 'text-gray-700 hover:bg-[#F6FAF7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Package className="w-4 h-4" />
                <span>Orders</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${activeSection === 'orders' ? 'bg-white text-[#36A852]' : 'bg-[#EAF7EE] text-[#36A852]'}`}>
                {orders.length}
              </span>
            </button>

            <button
              onClick={() => setActiveSection('products')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'products' ? 'bg-[#36A852] text-white shadow-md' : 'text-gray-700 hover:bg-[#F6FAF7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4" />
                <span>Products</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${activeSection === 'products' ? 'bg-white text-[#36A852]' : 'bg-gray-100 text-gray-700'}`}>
                {products.length}
              </span>
            </button>

            <button
              onClick={() => setActiveSection('departments')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'departments' ? 'bg-[#36A852] text-white shadow-md' : 'text-gray-700 hover:bg-[#F6FAF7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Building2 className="w-4 h-4" />
                <span>Departments</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${activeSection === 'departments' ? 'bg-white text-[#36A852]' : 'bg-gray-100 text-gray-700'}`}>
                {MALL_DEPARTMENTS.length}
              </span>
            </button>

            <button
              onClick={() => setActiveSection('grocery')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'grocery' ? 'bg-[#36A852] text-white shadow-md' : 'text-gray-700 hover:bg-[#F6FAF7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ShoppingBasket className="w-4 h-4" />
                <span>Grocery Inventory</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${activeSection === 'grocery' ? 'bg-white text-[#36A852]' : 'bg-gray-100 text-gray-700'}`}>
                {groceryProducts.length}
              </span>
            </button>

            <button
              onClick={() => setActiveSection('cafe')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'cafe' ? 'bg-[#36A852] text-white shadow-md' : 'text-gray-700 hover:bg-[#F6FAF7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <UtensilsCrossed className="w-4 h-4" />
                <span>Munchers Cafe</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${activeSection === 'cafe' ? 'bg-white text-[#36A852]' : 'bg-[#EAF7EE] text-[#36A852]'}`}>
                {cafeOrders.length}
              </span>
            </button>

            <button
              onClick={() => setActiveSection('coupons')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'coupons' ? 'bg-[#36A852] text-white shadow-md' : 'text-gray-700 hover:bg-[#F6FAF7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Percent className="w-4 h-4" />
                <span>Discounts &amp; Promos</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${activeSection === 'coupons' ? 'bg-white text-[#36A852]' : 'bg-gray-100 text-gray-700'}`}>
                {couponsList.length}
              </span>
            </button>

            <button
              onClick={() => setActiveSection('categories')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'categories' ? 'bg-[#36A852] text-white shadow-md' : 'text-gray-700 hover:bg-[#F6FAF7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Tag className="w-4 h-4" />
                <span>Categories</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${activeSection === 'categories' ? 'bg-white text-[#36A852]' : 'bg-gray-100 text-gray-700'}`}>
                {categoriesList.length}
              </span>
            </button>

            <button
              onClick={() => setActiveSection('customers')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'customers' ? 'bg-[#36A852] text-white shadow-md' : 'text-gray-700 hover:bg-[#F6FAF7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4" />
                <span>Customers</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${activeSection === 'customers' ? 'bg-white text-[#36A852]' : 'bg-gray-100 text-gray-700'}`}>
                {customersList.length + dbUsers.filter((u) => u.role === 'customer').length}
              </span>
            </button>

            <button
              onClick={() => setActiveSection('stores')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'stores' ? 'bg-[#36A852] text-white shadow-md' : 'text-gray-700 hover:bg-[#F6FAF7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Store className="w-4 h-4" />
                <span>Vendors &amp; Stores</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${activeSection === 'stores' ? 'bg-white text-[#36A852]' : 'bg-gray-100 text-gray-700'}`}>
                {stores.length + dbShops.length}
              </span>
            </button>

            <button
              onClick={() => setActiveSection('complaints')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'complaints' ? 'bg-[#36A852] text-white shadow-md' : 'text-gray-700 hover:bg-[#F6FAF7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4" />
                <span>Complaints</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${activeSection === 'complaints' ? 'bg-white text-[#36A852]' : 'bg-gray-100 text-gray-700'}`}>
                {complaints.length}
              </span>
            </button>

            <button
              onClick={() => setActiveSection('reviews')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'reviews' ? 'bg-[#36A852] text-white shadow-md' : 'text-gray-700 hover:bg-[#F6FAF7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Star className="w-4 h-4" />
                <span>Reviews &amp; Ratings</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${activeSection === 'reviews' ? 'bg-white text-[#36A852]' : 'bg-gray-100 text-gray-700'}`}>
                {reviews.length}
              </span>
            </button>

            <button
              onClick={() => setActiveSection('settings')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSection === 'settings' ? 'bg-[#36A852] text-white shadow-md' : 'text-gray-700 hover:bg-[#F6FAF7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Settings className="w-4 h-4" />
                <span>Website Settings</span>
              </div>
            </button>
          </div>

          <div className="pt-6 border-t border-gray-100">
            <button
              onClick={async () => {
                await logout();
                showToast('Admin logged out successfully', 'info');
                setCurrentPage('admin-login');
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out Admin</span>
            </button>
          </div>
        </aside>

        {/* Center Main Dashboard Content */}
        <main className="flex-1 p-6 md:p-8 space-y-8 overflow-y-auto max-w-7xl">
          
          {/* SECTION 1: OVERVIEW & ANALYTICS */}
          {activeSection === 'overview' && (
            <div className="space-y-8">
              
              {/* Top Banner (Green & White Hero) */}
              <div className="bg-gradient-to-r from-[#1B5E20] via-[#2E7D32] to-[#36A852] p-8 rounded-3xl shadow-lg text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div>
                  <span className="bg-white/20 text-white backdrop-blur-md text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    System Health: 100% Operational
                  </span>
                  <h2 className="text-2xl md:text-3xl font-black mt-2">
                    Welcome back, {adminDisplayName}!
                  </h2>
                  <p className="text-xs text-white/90 mt-1">
                    System connected to Al-Quresh international bullion, logistics, and multi-vendor networks.
                  </p>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <button
                    onClick={handleExportSalesCSV}
                    className="flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/30 text-white px-4 py-2.5 rounded-xl font-bold text-xs transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>Sales Report (CSV)</span>
                  </button>
                  <button
                    onClick={() => setIsAddProductModalOpen(true)}
                    className="flex items-center gap-2 bg-white hover:bg-gray-100 text-[#1B5E20] px-5 py-2.5 rounded-xl font-black text-xs shadow-md transition-all"
                  >
                    <PlusCircle className="w-4 h-4 text-[#36A852]" />
                    <span>Quick Add Product</span>
                  </button>
                </div>
              </div>

              {/* KPI Stat Cards (Crisp White with Green Accents) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white border border-[#E2EBE5] p-6 rounded-2xl shadow-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Total Sales Turnover</p>
                    <div className="w-10 h-10 rounded-xl bg-[#EAF7EE] text-[#36A852] flex items-center justify-center font-bold">
                      <DollarSign className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-[#111827]">{currencySymbol}{totalMallSales.toLocaleString()}</p>
                  <p className="text-[10px] text-[#36A852] font-bold flex items-center gap-1">
                    <span>↑ +18.4%</span>
                    <span className="text-gray-400 font-medium">vs last month</span>
                  </p>
                </div>

                <div className="bg-white border border-[#E2EBE5] p-6 rounded-2xl shadow-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Total Orders</p>
                    <div className="w-10 h-10 rounded-xl bg-[#EAF7EE] text-[#36A852] flex items-center justify-center font-bold">
                      <Package className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-[#111827]">{orders.length}</p>
                  <p className="text-[10px] text-amber-600 font-bold">
                    {pendingOrdersCount} orders waiting action
                  </p>
                </div>

                <div className="bg-white border border-[#E2EBE5] p-6 rounded-2xl shadow-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Active Customers</p>
                    <div className="w-10 h-10 rounded-xl bg-[#EAF7EE] text-[#36A852] flex items-center justify-center font-bold">
                      <Users className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-[#111827]">
                    {dbOverview ? dbOverview.totalCustomers + customersList.length : customersList.length}
                  </p>
                  <p className="text-[10px] text-gray-500">
                    {dbOverview ? `${dbOverview.pendingShops} pending shop approvals` : 'GCC & Pakistan clients'}
                  </p>
                </div>

                <div className="bg-white border border-[#E2EBE5] p-6 rounded-2xl shadow-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Active Products</p>
                    <div className="w-10 h-10 rounded-xl bg-[#EAF7EE] text-[#36A852] flex items-center justify-center font-bold">
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-[#111827]">{products.length}</p>
                  <p className="text-[10px] text-amber-600 font-bold">{lowStockProductsCount} low stock alerts</p>
                </div>
              </div>

              {/* Recent Orders in Dashboard */}
              <div className="bg-white border border-[#E2EBE5] rounded-3xl p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-black text-base text-[#111827]">Recent Orders Stream</h3>
                    <p className="text-xs text-gray-500">Live order activity across all mall flagship stores</p>
                  </div>
                  <button
                    onClick={() => setActiveSection('orders')}
                    className="text-xs font-bold text-[#36A852] hover:underline"
                  >
                    View All Orders →
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-gray-100 text-gray-500 font-bold">
                        <th className="pb-3">Order ID</th>
                        <th className="pb-3">Customer</th>
                        <th className="pb-3">Date</th>
                        <th className="pb-3">Amount</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 font-medium">
                      {orders.slice(0, 5).map((ord) => (
                        <tr key={ord.id} className="hover:bg-[#F6FAF7] transition-colors">
                          <td className="py-3 font-bold text-[#111827]">{ord.orderNumber}</td>
                          <td className="py-3 text-gray-700">{ord.customerName}</td>
                          <td className="py-3 text-gray-500">{ord.createdAt}</td>
                          <td className="py-3 font-black text-[#36A852]">{currencySymbol}{ord.totalAmount.toLocaleString()}</td>
                          <td className="py-3">
                            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                              ord.status === 'Delivered'
                                ? 'bg-[#EAF7EE] text-[#36A852]'
                                : ord.status === 'Shipped'
                                ? 'bg-blue-50 text-blue-600'
                                : ord.status === 'Processing'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}>
                              {ord.status}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            <button
                              onClick={() => setSelectedOrderForInvoice(ord)}
                              className="px-3 py-1 bg-[#F6FAF7] hover:bg-gray-200 text-[#36A852] rounded-lg text-[11px] font-bold border border-gray-200"
                            >
                              View Invoice
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* SECTION 2: ORDERS MANAGEMENT */}
          {activeSection === 'orders' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-black text-[#111827]">Orders Management</h2>
                  <p className="text-xs text-gray-500">Track and fulfill mall &amp; Munchers Cafe orders with live status dispatching</p>
                </div>
                <button
                  onClick={handleExportSalesCSV}
                  className="flex items-center gap-2 bg-white hover:bg-[#EAF7EE] border border-[#36A852]/40 text-[#1B5E20] px-4 py-2.5 rounded-xl font-bold text-xs shadow-sm"
                >
                  <Download className="w-4 h-4 text-[#36A852]" />
                  <span>Export Sales CSV</span>
                </button>
              </div>

              {/* Status Filter Tabs */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                {['all', 'Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setOrderStatusFilter(status)}
                    className={`px-4 py-2 rounded-xl font-bold text-xs transition-all shrink-0 ${
                      orderStatusFilter.toLowerCase() === status.toLowerCase()
                        ? 'bg-[#36A852] text-white shadow-md'
                        : 'bg-white text-gray-600 hover:text-black border border-gray-200'
                    }`}
                  >
                    {status === 'all' ? 'All Orders' : status}
                  </button>
                ))}
              </div>

              {/* Orders Table */}
              <div className="bg-white border border-[#E2EBE5] rounded-3xl p-6 shadow-sm overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-500 font-bold uppercase tracking-wider text-[11px]">
                      <th className="pb-3">Order Number</th>
                      <th className="pb-3">Customer & Contact</th>
                      <th className="pb-3">Location</th>
                      <th className="pb-3">Items</th>
                      <th className="pb-3">Total Amount</th>
                      <th className="pb-3">Payment</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-medium">
                    {filteredOrders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-[#F6FAF7] transition-colors">
                        <td className="py-4">
                          <span className="font-bold text-[#111827] block">{ord.orderNumber}</span>
                          <span className="text-[10px] text-gray-400">{ord.createdAt}</span>
                          <div className="flex items-center gap-1 mt-1">
                            {ord.orderType === 'cafe' && (
                              <span className="text-[9px] font-bold bg-[#EAF7EE] text-[#1B5E20] px-1.5 py-0.5 rounded">Cafe</span>
                            )}
                            {ord.fulfillmentType && (
                              <span className="text-[9px] font-semibold bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
                                {ord.fulfillmentType}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-4">
                          <p className="font-bold text-[#111827]">{ord.customerName}</p>
                          <p className="text-[10px] text-gray-500">{ord.customerEmail}</p>
                          <p className="text-[10px] text-gray-500">{ord.shippingAddress.phone}</p>
                        </td>
                        <td className="py-4 text-gray-600">
                          {ord.shippingAddress.city}, {ord.shippingAddress.country}
                        </td>
                        <td className="py-4">
                          <span className="font-bold text-[#111827]">{ord.items.length} items</span>
                        </td>
                        <td className="py-4 font-black text-[#36A852]">
                          {currencySymbol}{ord.totalAmount.toLocaleString()}
                        </td>
                        <td className="py-4">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            ord.paymentStatus === 'Paid' ? 'bg-[#EAF7EE] text-[#36A852]' : 'bg-amber-50 text-amber-700'
                          }`}>
                            {ord.paymentStatus} ({ord.paymentMethod})
                          </span>
                        </td>
                        <td className="py-4">
                          <select
                            value={ord.status}
                            onChange={(e) => updateOrderStatus(ord.id, e.target.value as any)}
                            className="bg-[#F6FAF7] border border-gray-200 text-[#111827] text-[11px] font-bold px-2.5 py-1.5 rounded-xl outline-none cursor-pointer focus:border-[#36A852]"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="py-4 text-right">
                          <button
                            onClick={() => setSelectedOrderForInvoice(ord)}
                            className="p-2 bg-[#F6FAF7] hover:bg-gray-200 text-[#36A852] rounded-xl font-bold inline-flex items-center gap-1 text-[11px] border border-gray-200"
                            title="View Full Invoice & Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Invoice</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SECTION 3: PRODUCTS MANAGEMENT */}
          {activeSection === 'products' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-black text-[#111827]">Products Management</h2>
                  <p className="text-xs text-gray-500">Add, edit prices, monitor inventory stock, and manage catalog</p>
                </div>
                <button
                  onClick={() => setIsAddProductModalOpen(true)}
                  className="flex items-center gap-2 bg-[#36A852] hover:bg-[#2e9045] text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Add New Product</span>
                </button>
              </div>

              {/* Products Table */}
              <div className="bg-white border border-[#E2EBE5] rounded-3xl p-6 shadow-sm overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-500 font-bold uppercase tracking-wider text-[11px]">
                      <th className="pb-3">Product</th>
                      <th className="pb-3">Category</th>
                      <th className="pb-3">Vendor / Store</th>
                      <th className="pb-3">Price</th>
                      <th className="pb-3">Stock</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-medium">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F6FAF7] transition-colors">
                        <td className="py-3 flex items-center gap-3">
                          <img src={p.image} alt="" className="w-12 h-12 rounded-xl object-cover border border-gray-200 bg-gray-50 shrink-0" />
                          <div>
                            <span className="font-bold text-[#111827] block line-clamp-1">{p.name}</span>
                            <span className="text-[10px] text-gray-400">{p.slug}</span>
                          </div>
                        </td>
                        <td className="py-3 text-gray-600">{p.category}</td>
                        <td className="py-3 text-[#36A852] font-semibold">{p.storeName}</td>
                        <td className="py-3 font-black text-[#36A852]">
                          {currencySymbol}{p.price.toLocaleString()}
                        </td>
                        <td className="py-3">
                          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                            p.stockQuantity <= 5 ? 'bg-red-50 text-red-600' : 'bg-[#EAF7EE] text-[#36A852]'
                          }`}>
                            {p.stockQuantity} in stock
                          </span>
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          <button
                            onClick={() => setEditingProduct(p)}
                            className="p-2 text-[#36A852] hover:bg-[#EAF7EE] rounded-xl transition-colors mr-1"
                            title="Edit Product"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteProduct(p.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                            title="Delete Product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SECTION 3B: MALL DEPARTMENTS MANAGEMENT */}
          {activeSection === 'departments' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-black text-[#111827]">Mall Departments Directory</h2>
                <p className="text-xs text-gray-500">Manage Ground Floor, First Floor, Lifestyle Department, and Grocery Store</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {MALL_DEPARTMENTS.map((dept) => {
                  const deptCount = products.filter((p) => p.attributes?.Department === dept.id).length;
                  return (
                    <div key={dept.id} className="bg-white border border-[#E2EBE5] rounded-3xl overflow-hidden shadow-sm">
                      <div className="h-40 relative overflow-hidden">
                        <img src={dept.bannerImage} alt={dept.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="p-5 space-y-3 text-xs">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#36A852]">{dept.floorLabel}</p>
                          <h3 className="text-lg font-black text-[#111827]">{dept.name}</h3>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-gray-500">Catalog Products</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#EAF7EE] text-[#36A852] font-bold">{deptCount} items</span>
                        </div>
                        <div className="space-y-2">
                          {dept.subGroups.map((sg) => (
                            <div key={sg.title}>
                              <p className="text-[10px] font-black text-[#1B5E20] uppercase">{sg.title}</p>
                              <div className="flex flex-wrap gap-1.5 mt-1">
                                {sg.categories.map((cat) => (
                                  <span key={cat} className="text-[10px] bg-[#F6FAF7] border border-[#E2EBE5] px-2 py-0.5 rounded-lg text-gray-700 font-medium">
                                    {cat}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                        <button
                          onClick={() => {
                            setSelectedDepartment(dept.id);
                            setCurrentPage('department');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="w-full mt-2 py-2.5 bg-[#36A852] hover:bg-[#2e9045] text-white font-bold rounded-xl text-xs"
                        >
                          Open Department Page
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION 3C: GROCERY INVENTORY MANAGEMENT */}
          {activeSection === 'grocery' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-black text-[#111827]">Grocery Store Inventory</h2>
                  <p className="text-xs text-gray-500">Manage Al-Quresh Cash &amp; Carry stock levels and daily essentials</p>
                </div>
                <button
                  onClick={() => {
                    setNewProdCategory('Fruits & Vegetables');
                    setIsAddProductModalOpen(true);
                  }}
                  className="flex items-center gap-2 bg-[#36A852] hover:bg-[#2e9045] text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Add Grocery Item</span>
                </button>
              </div>

              <div className="bg-white border border-[#E2EBE5] rounded-3xl p-6 shadow-sm overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-500 font-bold uppercase text-[11px]">
                      <th className="pb-3">Item</th>
                      <th className="pb-3">Section</th>
                      <th className="pb-3">Price</th>
                      <th className="pb-3">Stock Control</th>
                      <th className="pb-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-medium">
                    {groceryProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F6FAF7]">
                        <td className="py-3 flex items-center gap-3">
                          <img src={p.image} alt={p.name} className="w-10 h-10 rounded-xl object-cover border border-gray-200" />
                          <span className="font-bold text-[#111827]">{p.name}</span>
                        </td>
                        <td className="py-3 text-gray-600">{p.category}</td>
                        <td className="py-3 font-black text-[#36A852]">{currencySymbol}{p.price.toLocaleString()}</td>
                        <td className="py-3">
                          <div className="inline-flex items-center gap-2 bg-[#F6FAF7] border border-gray-200 rounded-xl px-2 py-1">
                            <button
                              onClick={() => handleAdjustStock(p, -5)}
                              className="w-6 h-6 rounded-lg bg-white border border-gray-200 font-black hover:bg-gray-100"
                            >
                              -
                            </button>
                            <span className="w-8 text-center font-bold text-[#111827]">{p.stockQuantity}</span>
                            <button
                              onClick={() => handleAdjustStock(p, 5)}
                              className="w-6 h-6 rounded-lg bg-[#36A852] text-white font-black hover:bg-[#2e9045]"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="py-3 text-right">
                          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                            p.stockQuantity <= 10 ? 'bg-red-50 text-red-600' : 'bg-[#EAF7EE] text-[#36A852]'
                          }`}>
                            {p.stockQuantity === 0 ? 'Out of Stock' : p.stockQuantity <= 10 ? 'Low Stock' : 'In Stock'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SECTION 3D: MUNCHERS CAFE MENU & FOOD ORDERS */}
          {activeSection === 'cafe' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-black text-[#111827]">Munchers Cafe Menu &amp; Food Orders</h2>
                  <p className="text-xs text-gray-500">&ldquo;NOT JUST FOOD, IT&rsquo;S A VIBE&rdquo; &bull; Manage dishes and live cafe delivery/pickup orders</p>
                </div>
                <button
                  onClick={() => {
                    setNewProdCategory('Pizza');
                    setIsAddProductModalOpen(true);
                  }}
                  className="flex items-center gap-2 bg-[#36A852] hover:bg-[#2e9045] text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Add Menu Item</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {CAFE_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <span key={cat} className="px-3 py-1 rounded-full bg-[#EAF7EE] text-[#1B5E20] text-[11px] font-bold border border-[#36A852]/20">
                    {cat}
                  </span>
                ))}
              </div>

              <div className="bg-white border border-[#E2EBE5] rounded-3xl p-6 shadow-sm space-y-4">
                <h3 className="font-black text-base text-[#111827]">Live Food Orders ({cafeOrders.length})</h3>
                {cafeOrders.length === 0 ? (
                  <p className="text-xs text-gray-500">No Munchers Cafe orders placed yet. New cafe orders will appear here automatically.</p>
                ) : (
                  <div className="space-y-3">
                    {cafeOrders.map((ord) => (
                      <div key={ord.id} className="p-4 rounded-2xl bg-[#F6FAF7] border border-[#E2EBE5] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div>
                          <p className="font-black text-[#111827]">{ord.orderNumber} &bull; {ord.customerName}</p>
                          <p className="text-[11px] text-gray-500">{ord.fulfillmentType || 'Delivery'} &bull; {ord.items.map((i) => `${i.quantity}x ${i.product.name}`).join(', ')}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-black text-[#36A852]">{currencySymbol}{ord.totalAmount.toLocaleString()}</span>
                          <select
                            value={ord.status}
                            onChange={(e) => updateOrderStatus(ord.id, e.target.value as any)}
                            className="bg-white border border-gray-200 text-[#111827] text-[11px] font-bold px-2.5 py-1.5 rounded-xl"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white border border-[#E2EBE5] rounded-3xl p-6 shadow-sm overflow-x-auto">
                <h3 className="font-black text-base text-[#111827] mb-4">Cafe Menu Items ({cafeProducts.length})</h3>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-500 font-bold uppercase text-[11px]">
                      <th className="pb-3">Dish</th>
                      <th className="pb-3">Category</th>
                      <th className="pb-3">Price</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-medium">
                    {cafeProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F6FAF7]">
                        <td className="py-3 flex items-center gap-3">
                          <img src={p.image} alt={p.name} className="w-10 h-10 rounded-xl object-cover border border-gray-200" />
                          <span className="font-bold text-[#111827]">{p.name}</span>
                        </td>
                        <td className="py-3 text-gray-600">{p.category}</td>
                        <td className="py-3 font-black text-[#36A852]">{currencySymbol}{p.price.toLocaleString()}</td>
                        <td className="py-3 text-right whitespace-nowrap">
                          <button onClick={() => setEditingProduct(p)} className="p-2 text-[#36A852] hover:bg-[#EAF7EE] rounded-xl mr-1">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button onClick={() => deleteProduct(p.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-xl">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SECTION 3E: DISCOUNTS & PROMOTIONS */}
          {activeSection === 'coupons' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h2 className="text-2xl font-black text-[#111827]">Discounts &amp; Promotions</h2>
                  <p className="text-xs text-gray-500">Create promotional coupons for mall departments and Munchers Cafe</p>
                </div>
                <button
                  onClick={() => setIsAddCouponModalOpen(true)}
                  className="flex items-center gap-2 bg-[#36A852] hover:bg-[#2e9045] text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Add Coupon</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {couponsList.map((cp) => (
                  <div key={cp.id} className="bg-white border border-[#E2EBE5] rounded-2xl p-5 shadow-sm space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-base text-[#1B5E20] tracking-wider">{cp.code}</span>
                      <span className="bg-[#EAF7EE] text-[#36A852] font-bold text-[10px] px-2.5 py-0.5 rounded-full">
                        {cp.value}
                      </span>
                    </div>
                    <p className="text-gray-600">Scope: <span className="font-bold text-[#111827]">{cp.scope}</span></p>
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                      <span className="text-[11px] text-gray-400">Valid until {cp.validUntil}</span>
                      <button
                        onClick={() => setCouponsList((prev) => prev.filter((item) => item.id !== cp.id))}
                        className="text-red-500 hover:underline font-bold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 4: CATEGORIES MANAGEMENT */}
          {activeSection === 'categories' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-black text-[#111827]">Categories Management</h2>
                  <p className="text-xs text-gray-500">Organize store collections, taxonomies, and product groupings</p>
                </div>
                <button
                  onClick={() => setIsAddCategoryModalOpen(true)}
                  className="flex items-center gap-2 bg-[#36A852] hover:bg-[#2e9045] text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Add Category</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {categoriesList.map((cat) => (
                  <div key={cat.id} className="bg-white border border-[#E2EBE5] rounded-2xl p-5 shadow-sm flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <img src={cat.image} alt="" className="w-16 h-16 rounded-xl object-cover border border-gray-100 shrink-0" />
                      <div>
                        <h4 className="font-bold text-sm text-[#111827]">{cat.name}</h4>
                        <p className="text-[11px] text-gray-500">{cat.slug}</p>
                        <p className="text-[10px] text-[#36A852] font-semibold mt-1">Active in store navigation</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 5: CUSTOMERS MANAGEMENT */}
          {activeSection === 'customers' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-black text-[#111827]">Customers & VIP Directory</h2>
                  <p className="text-xs text-gray-500">View registered shoppers, total purchases, and live database accounts</p>
                </div>
                <button
                  onClick={loadAdminBackendData}
                  className="self-start px-3.5 py-2 bg-[#EAF7EE] hover:bg-[#36A852] text-[#1B5E20] hover:text-white font-bold text-xs rounded-xl transition-colors"
                >
                  {loadingDbData ? 'Refreshing...' : 'Refresh Live Accounts'}
                </button>
              </div>

              {/* Live Registered Accounts from Database */}
              <div className="bg-white border border-[#E2EBE5] rounded-3xl p-6 shadow-sm space-y-4 overflow-x-auto">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-black text-base text-[#111827]">Registered Accounts (Live Database)</h3>
                    <p className="text-xs text-gray-500">Customers and shopkeepers created through the AL-QURESH MALL authentication portal</p>
                  </div>
                  <span className="bg-[#EAF7EE] text-[#1B5E20] text-[10px] font-bold px-2.5 py-1 rounded-full">
                    {dbUsers.length} {dbUsers.length === 1 ? 'account' : 'accounts'}
                  </span>
                </div>
                {dbUsers.length === 0 ? (
                  <p className="text-xs text-gray-500 py-3">No registered accounts yet. New signups will appear here immediately.</p>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-gray-100 text-gray-500 font-bold uppercase tracking-wider text-[11px]">
                        <th className="pb-3">Name</th>
                        <th className="pb-3">Email &amp; Phone</th>
                        <th className="pb-3">Role</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 font-medium">
                      {dbUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-[#F6FAF7] transition-colors">
                          <td className="py-3 font-bold text-[#111827]">{u.fullName}</td>
                          <td className="py-3">
                            <p className="text-gray-800">{u.email}</p>
                            <p className="text-[10px] text-gray-400">{u.phone || '—'}</p>
                          </td>
                          <td className="py-3">
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">
                              {u.role}
                            </span>
                          </td>
                          <td className="py-3">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              u.status === 'active' ? 'bg-[#EAF7EE] text-[#36A852]' : 'bg-red-50 text-red-600'
                            }`}>
                              {u.status}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            {u.role === 'admin' ? (
                              <span className="text-[10px] text-gray-400 font-semibold">Protected</span>
                            ) : (
                              <button
                                onClick={() => handleToggleDbUserStatus(u)}
                                className="text-xs font-bold text-gray-600 hover:text-[#36A852] underline"
                              >
                                {u.status === 'active' ? 'Block' : 'Activate'}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="bg-white border border-[#E2EBE5] rounded-3xl p-6 shadow-sm overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-500 font-bold uppercase tracking-wider text-[11px]">
                      <th className="pb-3">Customer Name</th>
                      <th className="pb-3">Contact</th>
                      <th className="pb-3">City / Country</th>
                      <th className="pb-3">Orders</th>
                      <th className="pb-3">Total Spend</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-medium">
                    {customersList.map((cust) => (
                      <tr key={cust.id} className="hover:bg-[#F6FAF7] transition-colors">
                        <td className="py-3 font-bold text-[#111827]">{cust.name}</td>
                        <td className="py-3">
                          <p className="text-gray-800">{cust.email}</p>
                          <p className="text-[10px] text-gray-400">{cust.phone}</p>
                        </td>
                        <td className="py-3 text-gray-600">{cust.city}, {cust.country}</td>
                        <td className="py-3 font-bold text-[#111827]">{cust.totalOrders}</td>
                        <td className="py-3 font-black text-[#36A852]">{currencySymbol}{cust.totalSpent.toLocaleString()}</td>
                        <td className="py-3">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            cust.status === 'active' ? 'bg-[#EAF7EE] text-[#36A852]' : 'bg-red-50 text-red-600'
                          }`}>
                            {cust.status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => toggleCustomerStatus(cust.id)}
                            className="text-xs font-bold text-gray-500 hover:text-[#36A852] underline"
                          >
                            {cust.status === 'active' ? 'Block' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SECTION 6: STORES & VENDORS */}
          {activeSection === 'stores' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-black text-[#111827]">Vendors & Flagship Stores</h2>
                  <p className="text-xs text-gray-500">Approve registered shop applications and manage mall merchants</p>
                </div>
                <button
                  onClick={loadAdminBackendData}
                  className="self-start px-3.5 py-2 bg-[#EAF7EE] hover:bg-[#36A852] text-[#1B5E20] hover:text-white font-bold text-xs rounded-xl transition-colors"
                >
                  {loadingDbData ? 'Refreshing...' : 'Refresh Shop Applications'}
                </button>
              </div>

              {/* Live Shopkeeper Applications */}
              <div className="bg-white border border-[#E2EBE5] rounded-3xl p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-black text-base text-[#111827]">Shop Approvals (Live Database)</h3>
                    <p className="text-xs text-gray-500">Review shopkeeper applications submitted through Shop Register</p>
                  </div>
                  <span className="bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold px-2.5 py-1 rounded-full">
                    {dbShops.filter((s) => s.status === 'pending').length} Pending
                  </span>
                </div>
                {dbShops.length === 0 ? (
                  <p className="text-xs text-gray-500 py-2">No shopkeeper applications submitted yet.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {dbShops.map((shopItem) => (
                      <div key={shopItem.id} className="border border-[#E2EBE5] bg-[#F6FAF7] rounded-2xl p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-bold text-sm text-[#111827]">{shopItem.shopName}</h4>
                            <p className="text-[11px] text-gray-600">Owner: {shopItem.ownerName} &bull; {shopItem.category}</p>
                            <p className="text-[11px] text-gray-500">{shopItem.email} &bull; {shopItem.phone}</p>
                            {shopItem.address && (
                              <p className="text-[10px] text-gray-500 mt-0.5">{shopItem.address}</p>
                            )}
                          </div>
                          <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full shrink-0 ${
                            shopItem.status === 'approved'
                              ? 'bg-[#EAF7EE] text-[#36A852]'
                              : shopItem.status === 'suspended'
                              ? 'bg-red-50 text-red-600'
                              : 'bg-amber-100 text-amber-700'
                          }`}>
                            {shopItem.status}
                          </span>
                        </div>
                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2EBE5]">
                          <button
                            onClick={() => handleUpdateDbShopStatus(shopItem.id, 'approved')}
                            className="px-3 py-1.5 bg-[#36A852] hover:bg-[#2e9045] text-white font-bold text-xs rounded-xl"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleUpdateDbShopStatus(shopItem.id, 'pending')}
                            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl"
                          >
                            Pending
                          </button>
                          <button
                            onClick={() => handleUpdateDbShopStatus(shopItem.id, 'suspended')}
                            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl"
                          >
                            Suspend
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {stores.map((s) => (
                  <div key={s.id} className="bg-white border border-[#E2EBE5] rounded-3xl p-6 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img src={s.logo} alt="" className="w-14 h-14 rounded-2xl object-cover border border-gray-100" />
                        <div>
                          <h4 className="font-bold text-base text-[#111827]">{s.name}</h4>
                          <p className="text-xs text-gray-500">Owner: {s.ownerName}</p>
                          <span className="text-[10px] text-[#36A852] font-semibold">{s.category}</span>
                        </div>
                      </div>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        s.status === 'active' ? 'bg-[#EAF7EE] text-[#36A852]' : 'bg-red-50 text-red-600'
                      }`}>
                        {s.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 p-3 bg-[#F6FAF7] rounded-2xl text-xs">
                      <div>
                        <p className="text-gray-500 text-[10px]">Store Earnings</p>
                        <p className="font-bold text-[#36A852]">{currencySymbol}{s.totalSales.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-[10px]">Products Listed</p>
                        <p className="font-bold text-[#111827]">{s.productsCount} items</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                      <button
                        onClick={() => updateStoreStatus(s.id, 'active')}
                        className="px-3.5 py-1.5 bg-[#36A852] text-white font-bold text-xs rounded-xl shadow"
                      >
                        Activate
                      </button>
                      <button
                        onClick={() => updateStoreStatus(s.id, 'suspended')}
                        className="px-3.5 py-1.5 bg-red-600 text-white font-bold text-xs rounded-xl shadow"
                      >
                        Suspend
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 7: COMPLAINTS */}
          {activeSection === 'complaints' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-black text-[#111827]">Complaints &amp; Customer Reports</h2>
                <p className="text-xs text-gray-500">Review late delivery reports and customer complaints, then update resolution status</p>
              </div>

              <div className="space-y-4">
                {complaints.map((c) => (
                  <div key={c.id} className="bg-white border border-[#E2EBE5] p-6 rounded-2xl shadow-sm space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center flex-wrap gap-2">
                        <span className="font-bold text-sm text-[#111827]">
                          {c.ticketNumber} - {c.subject} {c.orderNumber ? `(${c.orderNumber})` : ''}
                        </span>
                        <span className="text-[10px] bg-amber-50 text-amber-700 font-bold px-2 py-0.5 rounded border border-amber-200">
                          Priority: {c.priority}
                        </span>
                      </div>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        c.status === 'Resolved'
                          ? 'bg-[#EAF7EE] text-[#36A852]'
                          : c.status === 'In Progress'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-red-50 text-red-600'
                      }`}>
                        {c.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-700 leading-relaxed">{c.message}</p>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-gray-100 text-[11px] text-gray-500">
                      <span>Submitted by {c.userName} ({c.userEmail}) on {c.date}</span>
                      <div className="flex items-center gap-2">
                        {(['Open', 'In Progress', 'Resolved'] as const).map((st) => (
                          <button
                            key={st}
                            onClick={() => updateComplaintStatus(c.id, st)}
                            className={`px-3 py-1 rounded-lg font-bold text-[10px] border transition-all ${
                              c.status === st
                                ? 'bg-[#36A852] text-white border-[#36A852]'
                                : 'bg-[#F6FAF7] text-gray-600 border-gray-200 hover:border-[#36A852]'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 7B: REVIEWS & RATINGS */}
          {activeSection === 'reviews' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-black text-[#111827]">Customer Reviews &amp; Ratings</h2>
                <p className="text-xs text-gray-500">Monitor shopper feedback across departments and Munchers Cafe</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {reviews.map((rev) => (
                  <div key={rev.id} className="bg-white border border-[#E2EBE5] rounded-2xl p-5 shadow-sm space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#111827]">{rev.userName}</span>
                      <span className="font-black text-[#36A852]">{'★'.repeat(rev.rating)} ({rev.rating}/5)</span>
                    </div>
                    {rev.productName && <p className="text-[11px] text-[#1B5E20] font-semibold">{rev.productName}</p>}
                    <p className="text-gray-600 leading-relaxed">{rev.comment}</p>
                    <p className="text-[10px] text-gray-400">{rev.date}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 8: WEBSITE SETTINGS */}
          {activeSection === 'settings' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-black text-[#111827]">Website & E-Commerce Settings</h2>
                <p className="text-xs text-gray-500">Configure global storefront preferences, communications, and currencies</p>
              </div>

              <div className="bg-white border border-[#E2EBE5] rounded-3xl p-8 shadow-sm max-w-2xl space-y-6 text-xs">
                <div className="space-y-2">
                  <label className="font-bold text-gray-700">Mall Brand Name</label>
                  <input
                    type="text"
                    value={platformName}
                    onChange={(e) => setPlatformName(e.target.value)}
                    className="w-full bg-[#F6FAF7] border border-gray-200 text-[#111827] p-3 rounded-xl font-medium focus:outline-none focus:border-[#36A852] focus:bg-white transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="font-bold text-gray-700">Admin Notification Email</label>
                    <input
                      type="email"
                      value={supportEmail}
                      onChange={(e) => setSupportEmail(e.target.value)}
                      className="w-full bg-[#F6FAF7] border border-gray-200 text-[#111827] p-3 rounded-xl font-medium focus:outline-none focus:border-[#36A852] focus:bg-white transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="font-bold text-gray-700">Support Hotline</label>
                    <input
                      type="text"
                      value={supportPhone}
                      onChange={(e) => setSupportPhone(e.target.value)}
                      className="w-full bg-[#F6FAF7] border border-gray-200 text-[#111827] p-3 rounded-xl font-medium focus:outline-none focus:border-[#36A852] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="font-bold text-gray-700">Vendor Commission (%)</label>
                    <input
                      type="number"
                      value={commissionRate}
                      onChange={(e) => setCommissionRate(e.target.value)}
                      className="w-full bg-[#F6FAF7] border border-gray-200 text-[#111827] p-3 rounded-xl font-medium focus:outline-none focus:border-[#36A852] focus:bg-white transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="font-bold text-gray-700">VAT / Tax Rate (%)</label>
                    <input
                      type="number"
                      value={taxPercent}
                      onChange={(e) => setTaxPercent(e.target.value)}
                      className="w-full bg-[#F6FAF7] border border-gray-200 text-[#111827] p-3 rounded-xl font-medium focus:outline-none focus:border-[#36A852] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div className="p-4 bg-[#F6FAF7] rounded-2xl flex items-center justify-between border border-gray-100">
                  <div>
                    <p className="font-bold text-[#111827] text-xs">Cash on Delivery (COD)</p>
                    <p className="text-[11px] text-gray-500">Allow shoppers to pay upon armored delivery</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={codEnabled}
                    onChange={(e) => setCodEnabled(e.target.checked)}
                    className="w-5 h-5 accent-[#36A852] cursor-pointer"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => showToast('Website settings saved successfully!', 'success')}
                  className="px-8 py-3.5 bg-[#36A852] hover:bg-[#2e9045] text-white font-black rounded-xl shadow text-xs transition-all"
                >
                  Save Store Settings
                </button>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* MODAL 1: ADD PRODUCT MODAL (Clean White & Green) */}
      {isAddProductModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-[#111827] rounded-3xl max-w-xl w-full p-8 shadow-2xl border border-gray-200 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#EAF7EE] text-[#36A852] flex items-center justify-center">
                  <PlusCircle className="w-5 h-5" />
                </div>
                <h3 className="font-black text-lg text-[#111827]">Add New Product to Mall</h3>
              </div>
              <button onClick={() => setIsAddProductModalOpen(false)} className="text-gray-400 hover:text-gray-700">✕</button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Product Title</label>
                <input
                  type="text"
                  placeholder="e.g. 24K Pure Gold Ring"
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  className="w-full bg-[#F6FAF7] border border-gray-200 text-[#111827] p-3 rounded-xl focus:outline-none focus:border-[#36A852]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Price ({currencySymbol})</label>
                  <input
                    type="number"
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                    className="w-full bg-[#F6FAF7] border border-gray-200 text-[#111827] p-3 rounded-xl focus:outline-none focus:border-[#36A852]"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Original Price (Strike-through)</label>
                  <input
                    type="number"
                    value={newProdOriginalPrice}
                    onChange={(e) => setNewProdOriginalPrice(e.target.value)}
                    className="w-full bg-[#F6FAF7] border border-gray-200 text-[#111827] p-3 rounded-xl focus:outline-none focus:border-[#36A852]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Category</label>
                  <select
                    value={newProdCategory}
                    onChange={(e) => setNewProdCategory(e.target.value)}
                    className="w-full bg-[#F6FAF7] border border-gray-200 text-[#111827] p-3 rounded-xl focus:outline-none"
                  >
                    <optgroup label="General Categories">
                      {categoriesList.map((c) => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                    </optgroup>
                    <optgroup label="Munchers Cafe">
                      {CAFE_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                        <option key={`cafe_${c}`} value={c}>{c}</option>
                      ))}
                    </optgroup>
                    {MALL_DEPARTMENTS.map((dept) => (
                      <optgroup key={dept.id} label={dept.name}>
                        {dept.subGroups.flatMap((sg) => sg.categories).map((catName, idx) => (
                          <option key={`${dept.id}_${idx}_${catName}`} value={catName}>{catName}</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Initial Stock</label>
                  <input
                    type="number"
                    value={newProdStock}
                    onChange={(e) => setNewProdStock(e.target.value)}
                    className="w-full bg-[#F6FAF7] border border-gray-200 text-[#111827] p-3 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="font-bold text-gray-700">Product Image (URL or Upload)</label>
                <input
                  type="text"
                  value={newProdImage}
                  onChange={(e) => setNewProdImage(e.target.value)}
                  className="w-full bg-[#F6FAF7] border border-gray-200 text-[#111827] p-3 rounded-xl focus:outline-none"
                  required
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageFileUpload(e, 'new')}
                  className="w-full text-[11px] text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#EAF7EE] file:text-[#1B5E20] file:font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">Description</label>
                <textarea
                  rows={3}
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  className="w-full bg-[#F6FAF7] border border-gray-200 text-[#111827] p-3 rounded-xl focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-[#36A852] hover:bg-[#2e9045] text-white font-black rounded-xl shadow transition-all"
              >
                Publish to Catalog
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD CATEGORY MODAL */}
      {isAddCategoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-[#111827] rounded-3xl max-w-md w-full p-8 shadow-2xl border border-gray-200 space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <h3 className="font-black text-lg text-[#111827]">Create New Category</h3>
              <button onClick={() => setIsAddCategoryModalOpen(false)} className="text-gray-400 hover:text-gray-700">✕</button>
            </div>

            <form onSubmit={handleCreateCategory} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Category Name</label>
                <input
                  type="text"
                  placeholder="e.g. Royal Kashmiri Shawls"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="w-full bg-[#F6FAF7] border border-gray-200 text-[#111827] p-3 rounded-xl focus:outline-none focus:border-[#36A852]"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">Category Banner Image URL</label>
                <input
                  type="text"
                  value={newCatImage}
                  onChange={(e) => setNewCatImage(e.target.value)}
                  className="w-full bg-[#F6FAF7] border border-gray-200 text-[#111827] p-3 rounded-xl focus:outline-none"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-[#36A852] hover:bg-[#2e9045] text-white font-black rounded-xl shadow transition-all"
              >
                Create Category
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: INVOICE / ORDER DETAIL MODAL */}
      {selectedOrderForInvoice && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-[#171717] rounded-3xl max-w-2xl w-full p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#36A852] text-white rounded-xl flex items-center justify-center font-bold shadow-md">
                  AQ
                </div>
                <div>
                  <h3 className="font-black text-lg">Official Order Invoice</h3>
                  <p className="text-xs text-gray-500">Order #{selectedOrderForInvoice.orderNumber} &bull; {selectedOrderForInvoice.createdAt}</p>
                </div>
              </div>
              <button onClick={() => setSelectedOrderForInvoice(null)} className="text-gray-400 hover:text-black text-sm">✕</button>
            </div>

            {/* Customer & Shipping Details */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-[#F6FAF7] rounded-2xl border border-gray-100 text-xs">
              <div>
                <p className="font-bold text-gray-400 uppercase text-[10px]">Customer Details</p>
                <p className="font-bold text-sm text-[#171717] mt-1">{selectedOrderForInvoice.customerName}</p>
                <p className="text-gray-600">{selectedOrderForInvoice.customerEmail}</p>
                <p className="text-gray-600">{selectedOrderForInvoice.shippingAddress.phone}</p>
              </div>
              <div>
                <p className="font-bold text-gray-400 uppercase text-[10px]">Shipping Destination</p>
                <p className="font-semibold text-gray-700 mt-1">{selectedOrderForInvoice.shippingAddress.address}</p>
                <p className="text-gray-600">{selectedOrderForInvoice.shippingAddress.city}, {selectedOrderForInvoice.shippingAddress.country}</p>
                <p className="text-[#36A852] font-bold mt-1">Armored Tracking: {selectedOrderForInvoice.trackingNumber}</p>
              </div>
            </div>

            {/* Items Table */}
            <div>
              <p className="font-bold text-xs uppercase text-gray-500 mb-2">Purchased Items</p>
              <div className="border border-gray-200 rounded-2xl divide-y divide-gray-100 overflow-hidden text-xs">
                {selectedOrderForInvoice.items.map((item, idx) => (
                  <div key={idx} className="p-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={item.product.image} alt="" className="w-10 h-10 rounded-lg object-cover border" />
                      <div>
                        <p className="font-bold text-[#171717]">{item.product.name}</p>
                        <p className="text-[10px] text-gray-500">{item.product.storeName}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{item.quantity} x {currencySymbol}{item.product.price.toLocaleString()}</p>
                      <p className="font-black text-[#36A852]">{currencySymbol}{(item.quantity * item.product.price).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Total */}
            <div className="p-4 bg-[#F6FAF7] rounded-2xl border border-gray-100 text-xs space-y-2">
              <div className="flex justify-between text-gray-600">
                <span>Payment Method</span>
                <span className="font-bold text-[#171717]">{selectedOrderForInvoice.paymentMethod}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Armored Secure Courier</span>
                <span className="font-bold text-[#36A852]">FREE (Insured)</span>
              </div>
              <div className="flex justify-between text-sm font-black text-[#171717] pt-2 border-t border-gray-200">
                <span>Total Amount Paid</span>
                <span className="text-lg text-[#36A852]">{currencySymbol}{selectedOrderForInvoice.totalAmount.toLocaleString()}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => {
                  window.print();
                }}
                className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 hover:bg-gray-200 font-bold text-xs rounded-xl transition-all"
              >
                <Printer className="w-4 h-4 text-gray-600" />
                <span>Print Invoice</span>
              </button>
              <button
                onClick={() => setSelectedOrderForInvoice(null)}
                className="px-6 py-2.5 bg-[#36A852] hover:bg-[#2e9045] text-white font-bold text-xs rounded-xl shadow"
              >
                Done
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 4: EDIT PRODUCT MODAL */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-[#111827] rounded-3xl max-w-lg w-full p-8 shadow-2xl border border-gray-200 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-4">
              <h3 className="font-black text-lg text-[#111827]">Edit Product</h3>
              <button onClick={() => setEditingProduct(null)} className="text-gray-400 hover:text-gray-700">✕</button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateProduct(editingProduct);
                setEditingProduct(null);
              }}
              className="space-y-4 text-xs"
            >
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Product Name</label>
                <input
                  type="text"
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full bg-[#F6FAF7] border border-gray-200 p-3 rounded-xl"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Price</label>
                  <input
                    type="number"
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-[#F6FAF7] border border-gray-200 p-3 rounded-xl"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Stock Quantity</label>
                  <input
                    type="number"
                    value={editingProduct.stockQuantity}
                    onChange={(e) => {
                      const q = parseInt(e.target.value) || 0;
                      setEditingProduct({ ...editingProduct, stockQuantity: q, inStock: q > 0 });
                    }}
                    className="w-full bg-[#F6FAF7] border border-gray-200 p-3 rounded-xl"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Image (URL or Upload)</label>
                <input
                  type="text"
                  value={editingProduct.image}
                  onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value, images: [e.target.value] })}
                  className="w-full bg-[#F6FAF7] border border-gray-200 p-3 rounded-xl"
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageFileUpload(e, 'edit')}
                  className="w-full text-[11px] text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#EAF7EE] file:text-[#1B5E20] file:font-bold"
                />
              </div>
              <button type="submit" className="w-full py-3 bg-[#36A852] hover:bg-[#2e9045] text-white font-black rounded-xl shadow">
                Save Product Changes
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: ADD COUPON MODAL */}
      {isAddCouponModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-[#111827] rounded-3xl max-w-md w-full p-8 shadow-2xl border border-gray-200 space-y-5">
            <div className="flex items-center justify-between border-b pb-4">
              <h3 className="font-black text-lg text-[#111827]">Create Discount Coupon</h3>
              <button onClick={() => setIsAddCouponModalOpen(false)} className="text-gray-400 hover:text-gray-700">✕</button>
            </div>
            <form onSubmit={handleCreateCoupon} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Coupon Code</label>
                <input
                  type="text"
                  placeholder="e.g. MALL25"
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value)}
                  className="w-full bg-[#F6FAF7] border border-gray-200 p-3 rounded-xl uppercase"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Discount Value</label>
                  <input
                    type="text"
                    value={newCouponValue}
                    onChange={(e) => setNewCouponValue(e.target.value)}
                    className="w-full bg-[#F6FAF7] border border-gray-200 p-3 rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Valid Until</label>
                  <input
                    type="date"
                    value={newCouponDate}
                    onChange={(e) => setNewCouponDate(e.target.value)}
                    className="w-full bg-[#F6FAF7] border border-gray-200 p-3 rounded-xl"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Applies To</label>
                <select
                  value={newCouponScope}
                  onChange={(e) => setNewCouponScope(e.target.value)}
                  className="w-full bg-[#F6FAF7] border border-gray-200 p-3 rounded-xl"
                >
                  <option value="All Mall Departments">All Mall Departments</option>
                  <option value="Ground Floor">Ground Floor</option>
                  <option value="First Floor">First Floor</option>
                  <option value="Lifestyle Department">Lifestyle Department</option>
                  <option value="Grocery Store">Grocery Store</option>
                  <option value="Munchers Cafe">Munchers Cafe</option>
                </select>
              </div>
              <button type="submit" className="w-full py-3 bg-[#36A852] hover:bg-[#2e9045] text-white font-black rounded-xl shadow">
                Publish Promotion
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
