import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Search, User, Heart, ShoppingBag, ChevronDown, X } from 'lucide-react';
import AnnouncementBar from './AnnouncementBar';
import SearchBar from './SearchBar';
import MobileMenu from './MobileMenu';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';

export default function Navbar({ categories = [] }) {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [catDropdownOpen, setCatDropdownOpen] = useState(false);
    const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const accountDropdownRef = useRef(null);

    const { isAuthenticated, user, logout } = useAuth();
    const { count: wishlistCount } = useWishlist();
    const { itemCount, openDrawer } = useCart();

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setCatDropdownOpen(false);
            }
            if (accountDropdownRef.current && !accountDropdownRef.current.contains(e.target)) {
                setAccountDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const navLinkClass = ({ isActive }) =>
        `text-sm tracking-wide transition-colors ${
            isActive ? 'text-[#171717] font-medium' : 'text-[#777777] hover:text-[#171717]'
        }`;

    return (
        <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#EAE8E2]">
            <AnnouncementBar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                {/* Mobile menu button + Brand */}
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setMobileOpen(true)}
                        aria-label="Open navigation menu"
                        className="lg:hidden p-1.5 -ml-1.5 text-[#171717] hover:text-[#777777]"
                    >
                        <Menu className="w-5 h-5" />
                    </button>
                    <Link
                        to="/"
                        className="text-base sm:text-lg font-semibold tracking-[0.22em] text-[#171717] uppercase"
                    >
                        ATELIER
                    </Link>
                </div>

                {/* Desktop center navigation */}
                <nav className="hidden lg:flex items-center gap-8">
                    <NavLink to="/" end className={navLinkClass}>
                        Home
                    </NavLink>
                    <NavLink to="/shop" className={navLinkClass}>
                        Shop
                    </NavLink>

                    {/* Categories Dropdown */}
                    <div className="relative" ref={dropdownRef}>
                        <button
                            type="button"
                            onClick={() => setCatDropdownOpen((v) => !v)}
                            aria-expanded={catDropdownOpen}
                            className="inline-flex items-center gap-1 text-sm tracking-wide text-[#777777] hover:text-[#171717] transition-colors"
                        >
                            <span>Categories</span>
                            <ChevronDown
                                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                                    catDropdownOpen ? 'rotate-180' : ''
                                }`}
                            />
                        </button>
                        {catDropdownOpen && (
                            <div className="absolute left-0 top-full mt-3 w-60 bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl overflow-hidden shadow-[0_12px_32px_rgba(23,23,23,0.08)] py-2 z-50">
                                {categories.length > 0 ? (
                                    categories.map((cat) => (
                                        <Link
                                            key={cat.slug || cat.id}
                                            to={`/category/${cat.slug}`}
                                            onClick={() => setCatDropdownOpen(false)}
                                            className="block px-4 py-2 text-sm text-[#171717] hover:bg-[#F7F7F5] transition-colors"
                                        >
                                            {cat.name}
                                        </Link>
                                    ))
                                ) : (
                                    <Link
                                        to="/shop"
                                        onClick={() => setCatDropdownOpen(false)}
                                        className="block px-4 py-2 text-sm text-[#777777] hover:bg-[#F7F7F5]"
                                    >
                                        View All Products
                                    </Link>
                                )}
                            </div>
                        )}
                    </div>

                    <NavLink to="/about" className={navLinkClass}>
                        About
                    </NavLink>
                </nav>

                {/* Right actions */}
                <div className="flex items-center gap-2 sm:gap-4">
                    <button
                        type="button"
                        onClick={() => setSearchOpen((v) => !v)}
                        aria-label="Toggle search"
                        className="p-2 text-[#171717] hover:text-[#A88965] transition-colors"
                    >
                        {searchOpen ? <X className="w-4.5 h-4.5" /> : <Search className="w-4.5 h-4.5" />}
                    </button>

                    {isAuthenticated ? (
                        <div className="relative hidden sm:block" ref={accountDropdownRef}>
                            <button
                                type="button"
                                onClick={() => setAccountDropdownOpen((v) => !v)}
                                aria-label="Account menu"
                                aria-expanded={accountDropdownOpen}
                                className="p-2 text-[#171717] hover:text-[#A88965] transition-colors inline-flex items-center"
                            >
                                <User className="w-4.5 h-4.5" />
                            </button>
                            {accountDropdownOpen && (
                                <div className="absolute right-0 top-full mt-3 w-52 bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl overflow-hidden shadow-[0_12px_32px_rgba(23,23,23,0.08)] py-2 z-50">
                                    <div className="px-4 py-2 border-b border-[#EAE8E2]">
                                        <p className="text-xs font-medium text-[#171717] truncate">
                                            {user?.name}
                                        </p>
                                        <p className="text-[11px] text-[#777777] truncate">
                                            {user?.email}
                                        </p>
                                    </div>
                                    <Link
                                        to="/account"
                                        onClick={() => setAccountDropdownOpen(false)}
                                        className="block px-4 py-2 text-sm text-[#171717] hover:bg-[#F7F7F5] transition-colors"
                                    >
                                        Account
                                    </Link>
                                    <Link
                                        to="/orders"
                                        onClick={() => setAccountDropdownOpen(false)}
                                        className="block px-4 py-2 text-sm text-[#171717] hover:bg-[#F7F7F5] transition-colors"
                                    >
                                        Orders
                                    </Link>
                                    {user?.role === 'admin' && (
                                        <Link
                                            to="/admin"
                                            onClick={() => setAccountDropdownOpen(false)}
                                            className="block px-4 py-2 text-sm font-medium text-[#A88965] hover:bg-[#F7F7F5] border-t border-[#EAE8E2] transition-colors"
                                        >
                                            Admin
                                        </Link>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setAccountDropdownOpen(false);
                                            logout();
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm text-[#777777] hover:text-[#171717] hover:bg-[#F7F7F5] border-t border-[#EAE8E2] transition-colors"
                                    >
                                        Sign Out
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link
                            to="/login"
                            aria-label="Sign in"
                            className="hidden sm:inline-flex p-2 text-[#171717] hover:text-[#A88965] transition-colors"
                        >
                            <User className="w-4.5 h-4.5" />
                        </Link>
                    )}

                    <Link
                        to="/wishlist"
                        aria-label="Wishlist"
                        className="hidden sm:inline-flex relative p-2 text-[#171717] hover:text-[#A88965] transition-colors"
                    >
                        <Heart className="w-4.5 h-4.5" />
                        {wishlistCount > 0 && (
                            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#A88965] text-[#FFFFFF] text-[10px] font-medium flex items-center justify-center">
                                {wishlistCount}
                            </span>
                        )}
                    </Link>

                    <button
                        type="button"
                        onClick={openDrawer}
                        aria-label="Open shopping bag"
                        className="relative p-2 text-[#171717] hover:text-[#A88965] transition-colors inline-flex items-center gap-1.5"
                    >
                        <ShoppingBag className="w-4.5 h-4.5" />
                        <span className="text-xs font-medium tabular-nums">({itemCount})</span>
                    </button>
                </div>
            </div>

            {/* Expandable Search Bar */}
            {searchOpen && (
                <div className="border-t border-[#EAE8E2] bg-[#FFFFFF] px-4 sm:px-6 lg:px-8 py-3">
                    <div className="max-w-2xl mx-auto">
                        <SearchBar autoFocus onClose={() => setSearchOpen(false)} />
                    </div>
                </div>
            )}

            <MobileMenu
                isOpen={mobileOpen}
                onClose={() => setMobileOpen(false)}
                categories={categories}
            />
        </header>
    );
}
