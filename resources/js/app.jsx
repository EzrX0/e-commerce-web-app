import React, { useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { WishlistProvider } from './context/WishlistContext';
import { CartProvider } from './context/CartContext';
import { getProducts } from './api/products';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import CartDrawer from './components/cart/CartDrawer';
import ToastNotification from './components/common/ToastNotification';
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import CategoryPage from './pages/CategoryPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import WishlistPage from './pages/WishlistPage';
import AboutPage from './pages/AboutPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AccountPage from './pages/AccountPage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import AdminRoute from './components/admin/AdminRoute';
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminProductFormPage from './pages/admin/AdminProductFormPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';

function StorefrontLayout({ categories }) {
    return (
        <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#171717]">
            <Navbar categories={categories} />
            <main className="flex-1">
                <Routes>
                    <Route path="/" element={<HomePage categories={categories} />} />
                    <Route path="/shop" element={<ShopPage categories={categories} />} />
                    <Route path="/category/:slug" element={<CategoryPage categories={categories} />} />
                    <Route path="/products/:slug" element={<ProductDetailPage />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/wishlist" element={<WishlistPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/account" element={<AccountPage />} />
                    <Route path="/orders" element={<OrdersPage />} />
                    <Route path="/orders/:id" element={<OrderDetailPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </main>
            <Footer categories={categories} />
            <CartDrawer />
        </div>
    );
}

function AppShell() {
    const [categories, setCategories] = useState([]);

    const loadCategories = useCallback(async () => {
        // Derive unique categories across all product pages since no /api/categories endpoint exists
        try {
            const map = new Map();
            let page = 1;
            let lastPage = 1;
            do {
                const res = await getProducts({ page });
                const list = Array.isArray(res?.data) ? res.data : [];
                list.forEach((p) => {
                    if (p?.category?.slug && !map.has(p.category.slug)) {
                        map.set(p.category.slug, p.category);
                    }
                });
                lastPage = res?.last_page || 1;
                page += 1;
            } while (page <= lastPage && page <= 10);
            setCategories(Array.from(map.values()));
        } catch {
            // Handled gracefully by individual pages
        }
    }, []);

    useEffect(() => {
        loadCategories();
        const handleCatalogUpdate = () => loadCategories();
        window.addEventListener('catalog:updated', handleCatalogUpdate);
        return () => window.removeEventListener('catalog:updated', handleCatalogUpdate);
    }, [loadCategories]);

    return (
        <>
            <Routes>
                <Route
                    path="/admin"
                    element={
                        <AdminRoute>
                            <AdminLayout />
                        </AdminRoute>
                    }
                >
                    <Route index element={<AdminDashboardPage />} />
                    <Route path="products" element={<AdminProductsPage />} />
                    <Route
                        path="products/new"
                        element={<AdminProductFormPage categories={categories} />}
                    />
                    <Route
                        path="products/:slug/edit"
                        element={<AdminProductFormPage categories={categories} />}
                    />
                    <Route path="orders" element={<AdminOrdersPage />} />
                </Route>
                <Route path="/*" element={<StorefrontLayout categories={categories} />} />
            </Routes>
            <ToastNotification />
        </>
    );
}

function Root() {
    return (
        <HashRouter>
            <ToastProvider>
                <AuthProvider>
                    <WishlistProvider>
                        <CartProvider>
                            <AppShell />
                        </CartProvider>
                    </WishlistProvider>
                </AuthProvider>
            </ToastProvider>
        </HashRouter>
    );
}

const container = document.getElementById('root');
if (container) {
    createRoot(container).render(<Root />);
}
