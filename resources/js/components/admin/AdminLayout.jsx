import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import AdminSidebar from './AdminSidebar';
import AdminTopbar from './AdminTopbar';

function getPageTitle(pathname) {
    if (pathname === '/admin/products/new') return 'New Product';
    if (pathname.startsWith('/admin/products/') && pathname.endsWith('/edit')) return 'Edit Product';
    if (pathname.startsWith('/admin/products')) return 'Products';
    if (pathname.startsWith('/admin/orders')) return 'Orders';
    return 'Dashboard';
}

export default function AdminLayout() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const { user, logout } = useAuth();
    const { showToast } = useToast();
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        showToast('You have been signed out.', { type: 'info' });
        navigate('/login');
    };

    return (
        <div className="min-h-screen flex bg-[#F7F7F5] text-[#171717]">
            <AdminSidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

            <div className="flex-1 min-w-0 flex flex-col">
                <AdminTopbar
                    title={getPageTitle(location.pathname)}
                    user={user}
                    onOpenMenu={() => setMobileOpen(true)}
                    onLogout={handleLogout}
                />
                <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
