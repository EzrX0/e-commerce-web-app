import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingBag, ArrowLeft, X } from 'lucide-react';

const navItems = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/products', label: 'Products', icon: Package, end: false },
    { to: '/admin/orders', label: 'Orders', icon: ShoppingBag, end: false },
];

export default function AdminSidebar({ mobileOpen = false, onClose }) {
    const linkClass = ({ isActive }) =>
        `flex items-center gap-3 px-4 py-2.5 text-sm transition-colors border-l-2 ${
            isActive
                ? 'border-[#A88965] bg-[#F7F7F5] text-[#171717] font-medium'
                : 'border-transparent text-[#777777] hover:text-[#171717] hover:bg-[#F7F7F5]/60'
        }`;

    const content = (
        <div className="flex flex-col h-full bg-[#FFFFFF] border-r border-[#EAE8E2] w-60">
            <div className="px-5 h-16 flex items-center justify-between border-b border-[#EAE8E2]">
                <Link to="/admin" onClick={onClose} className="flex items-center gap-2.5">
                    <span className="text-base font-semibold tracking-[0.22em] text-[#171717] uppercase">
                        ATELIER
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A88965] border border-[#EAE8E2] px-1.5 py-0.5">
                        Admin
                    </span>
                </Link>
                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close admin menu"
                        className="lg:hidden p-1 text-[#777777] hover:text-[#171717]"
                    >
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>

            <nav aria-label="Admin navigation" className="flex-1 py-4 space-y-1">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            onClick={onClose}
                            className={linkClass}
                        >
                            <Icon className="w-4 h-4 shrink-0" />
                            <span>{item.label}</span>
                        </NavLink>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-[#EAE8E2]">
                <Link
                    to="/"
                    onClick={onClose}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium uppercase tracking-wider text-[#777777] hover:text-[#171717] transition-colors"
                >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Store</span>
                </Link>
            </div>
        </div>
    );

    return (
        <>
            {/* Desktop fixed sidebar */}
            <aside className="hidden lg:block shrink-0">{content}</aside>

            {/* Mobile drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 lg:hidden flex">
                    <div
                        className="fixed inset-0 bg-[#171717]/40 backdrop-blur-[2px]"
                        onClick={onClose}
                        aria-hidden="true"
                    />
                    <aside className="relative z-10 h-full">{content}</aside>
                </div>
            )}
        </>
    );
}
