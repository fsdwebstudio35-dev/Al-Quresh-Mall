/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';
import { AIAssistantModal } from './components/AIAssistantModal';
import { WelcomeLoader } from './components/WelcomeLoader';
import { CartDrawer } from './components/CartDrawer';
import { TrackOrderModal } from './components/TrackOrderModal';
import { CheckoutModal } from './components/CheckoutModal';
import { useGlobalScrollImageReveal } from './components/ScrollReveal';
import { ScrollProgressBar } from './components/KineticMotion';

import { Home } from './pages/Home';
import { CategoriesPage } from './pages/CategoriesPage';
import { DepartmentPage } from './pages/DepartmentPage';
import { MunchersCafePage } from './pages/MunchersCafePage';
import { JewelryPage } from './pages/JewelryPage';
import { StoresPage } from './pages/StoresPage';
import { StoreDetailPage } from './pages/StoreDetailPage';
import { OffersPage } from './pages/OffersPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { MallPayPage } from './pages/MallPayPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { FaqPage } from './pages/FaqPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { ShippingPage } from './pages/ShippingPage';
import { ReturnsPage } from './pages/ReturnsPage';
import { VipConciergePage } from './pages/VipConciergePage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { CustomerLoginPage } from './pages/CustomerLoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ShopkeeperLoginPage } from './pages/ShopkeeperLoginPage';
import { ShopRegisterPage } from './pages/ShopRegisterPage';
import { CustomerDashboard } from './pages/CustomerDashboard';
import { SellerDashboard } from './pages/SellerDashboard';
import { AdminDashboard } from './pages/AdminDashboard';

const STANDALONE_AUTH_PAGES = new Set([
  'auth',
  'admin-login',
  'customer-login',
  'register',
  'forgot-password',
  'shopkeeper-login',
  'shop-register',
]);

const MainLayout: React.FC = () => {
  const { currentPage, setCurrentPage } = useApp();
  const { isAuthenticated, isAdmin, isShopkeeper } = useAuth();
  useGlobalScrollImageReveal(currentPage);

  useEffect(() => {
    const checkAuthRoute = (fromPopOrHash = false) => {
      const hash = window.location.hash.toLowerCase();
      const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
      if (
        hash === '#admin' ||
        hash === '#/admin' ||
        hash === '#adman' ||
        hash === '#/adman' ||
        pathname === '/admin' ||
        pathname.endsWith('/admin') ||
        pathname.startsWith('/admin/') ||
        pathname === '/adman' ||
        pathname.endsWith('/adman') ||
        pathname.startsWith('/adman/')
      ) {
        setCurrentPage(isAdmin ? 'admin-dashboard' : 'admin-login');
      } else if (hash === '#login' || pathname === '/login') {
        setCurrentPage('customer-login');
      } else if (hash === '#register' || pathname === '/register') {
        setCurrentPage('register');
      } else if (hash === '#forgot-password' || pathname === '/forgot-password') {
        setCurrentPage('forgot-password');
      } else if (hash === '#shop-login' || pathname === '/shop-login') {
        setCurrentPage('shopkeeper-login');
      } else if (hash === '#shop-register' || pathname === '/shop-register') {
        setCurrentPage('shop-register');
      } else if (fromPopOrHash && pathname === '/') {
        setCurrentPage('home');
      }
    };
    checkAuthRoute(false);
    const onUrlChange = () => checkAuthRoute(true);
    window.addEventListener('hashchange', onUrlChange);
    window.addEventListener('popstate', onUrlChange);
    return () => {
      window.removeEventListener('hashchange', onUrlChange);
      window.removeEventListener('popstate', onUrlChange);
    };
  }, [setCurrentPage, isAdmin]);

  const isAuthView =
    STANDALONE_AUTH_PAGES.has(currentPage) ||
    (currentPage === 'admin-dashboard' && !isAdmin) ||
    (currentPage === 'seller-dashboard' && !isShopkeeper && !isAdmin) ||
    (currentPage === 'customer-dashboard' && !isAuthenticated);

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home />;
      case 'categories':
        return <CategoriesPage />;
      case 'department':
        return <DepartmentPage />;
      case 'munchers-cafe':
        return <MunchersCafePage />;
      case 'jewelry':
        return <JewelryPage />;
      case 'stores':
        return <StoresPage />;
      case 'store-detail':
        return <StoreDetailPage />;
      case 'offers':
        return <OffersPage />;
      case 'product-detail':
        return <ProductDetailPage />;
      case 'cart':
        return <CartPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'mall-pay':
        return <MallPayPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'faq':
        return <FaqPage />;
      case 'privacy':
        return <PrivacyPage />;
      case 'terms':
        return <TermsPage />;
      case 'shipping':
        return <ShippingPage />;
      case 'returns':
        return <ReturnsPage />;
      case 'vip-concierge':
        return <VipConciergePage />;
      case 'auth':
      case 'customer-login':
        return <CustomerLoginPage />;
      case 'admin-login':
        return <AdminLoginPage />;
      case 'register':
        return <RegisterPage />;
      case 'forgot-password':
        return <ForgotPasswordPage />;
      case 'shopkeeper-login':
        return <ShopkeeperLoginPage />;
      case 'shop-register':
        return <ShopRegisterPage />;
      case 'customer-dashboard':
        return isAuthenticated ? <CustomerDashboard /> : <CustomerLoginPage />;
      case 'seller-dashboard':
        return isShopkeeper || isAdmin ? <SellerDashboard /> : <ShopkeeperLoginPage />;
      case 'admin-dashboard':
        return isAdmin ? <AdminDashboard /> : <AdminLoginPage />;
      default:
        return <Home />;
    }
  };

  if (isAuthView) {
    return (
      <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col font-sans selection:bg-[#FFD500] selection:text-[#171717]">
        {renderPage()}
        <ToastContainer />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-gray-50 text-[#171717] font-sans selection:bg-[#FFD500] selection:text-[#171717]">
      <ScrollProgressBar />
      <WelcomeLoader />
      <Navbar />
      <main className="flex-1 w-full min-w-0">
        {renderPage()}
      </main>
      <Footer />
      <CartDrawer />
      <CheckoutModal />
      <TrackOrderModal />
      <ToastContainer />
      <AIAssistantModal />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <MainLayout />
      </AppProvider>
    </AuthProvider>
  );
}
