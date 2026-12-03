import React from 'react';
import { Link } from 'react-router-dom';
import { X, User, Heart, ShoppingBag, ShieldCheck } from 'lucide-react';
import SearchBar from './SearchBar';
import CategoryNavigation from './CategoryNavigation';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';

export default function MobileMenu({ isOpen, onClose, categories = [] }) {
    const { isAuthenticated, user } = useAuth();
    const { count: wishlistCount } = useWishlist();
    const { itemCount } = useCart();

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
                className="fixed inset-0 bg-[#171717]/40 backdrop-blur-[2px]"
                onClick={onClose}
                aria-hidden="true"
            />
            <div className="relative w-full max-w-xs bg-[#FFFFFF] h-full flex flex-col border-r border-[#EAE8E2] z-10 overflow-y-auto">
                <div className="flex items-center justify-between px-5 py-4 border-b border-[#EAE8E2]">
                    <span className="text-base font-semibold tracking-[0.18em] text-[#171717]">
                        ATELIER
                    </span>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close menu"
                        className="p-1.5 text-[#171717] hover:text-[#777777]"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-4 border-b border-[#EAE8E2]">
                    <SearchBar onClose={onClose} />
                </div>

                <nav className="flex flex-col py-2 border-b border-[#EAE8E2]">
                    <Link
                        to="/"
                        onClick={onClose}
                        className="px-5 py-3 text-sm font-medium text-[#171717] hover:bg-[#F7F7F5]"
                    >
                        Home
                    </Link>
                    <Link
                        to="/shop"
                        onClick={onClose}
                        className="px-5 py-3 text-sm font-medium text-[#171717] hover:bg-[#F7F7F5]"
                    >
                        Shop All
                    </Link>
                    <Link
                        to="/about"
                        onClick={onClose}
                        className="px-5 py-3 text-sm font-medium text-[#171717] hover:bg-[#F7F7F5]"
                    >
                        About
                    </Link>
                </nav>

                <div className="py-3 border-b border-[#EAE8E2]">
                    <p className="px-5 pb-2 text-[11px] font-semibold uppercase tracking-widest text-[#777777]">
                        Categories
                    </p>
                    <CategoryNavigation categories={categories} onSelect={onClose} />
                </div>

                <div className="mt-auto p-4 space-y-2 bg-[#F7F7F5]">
                    <Link
                        to={isAuthenticated ? '/account' : '/login'}
                        onClick={onClose}
                        className="flex items-center gap-3 px-3 py-2.5 bg-[#FFFFFF] border border-[#EAE8E2] text-sm text-[#171717]"
                    >
                        <User className="w-4 h-4 text-[#777777]" />
                        <span>{isAuthenticated ? user?.name || 'Account' : 'Sign In / Register'}</span>
                    </Link>
                    {isAuthenticated && user?.role === 'admin' && (
                        <Link
                            to="/admin"
                            onClick={onClose}
                            className="flex items-center gap-3 px-3 py-2.5 bg-[#FFFFFF] border border-[#A88965] text-sm font-medium text-[#A88965]"
                        >
                            <ShieldCheck className="w-4 h-4" />
                            <span>Admin</span>
                        </Link>
                    )}
                    <Link
                        to="/wishlist"
                        onClick={onClose}
                        className="flex items-center justify-between px-3 py-2.5 bg-[#FFFFFF] border border-[#EAE8E2] text-sm text-[#171717]"
                    >
                        <span className="flex items-center gap-3">
                            <Heart className="w-4 h-4 text-[#777777]" />
                            Wishlist
                        </span>
                        <span className="text-xs text-[#777777]">{wishlistCount}</span>
                    </Link>
                    <Link
                        to="/cart"
                        onClick={onClose}
                        className="flex items-center justify-between px-3 py-2.5 bg-[#FFFFFF] border border-[#EAE8E2] text-sm text-[#171717]"
                    >
                        <span className="flex items-center gap-3">
                            <ShoppingBag className="w-4 h-4 text-[#777777]" />
                            Shopping Bag
                        </span>
                        <span className="text-xs text-[#777777]">{itemCount}</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}
