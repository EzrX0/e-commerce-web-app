import React from 'react';
import { Link } from 'react-router-dom';
import { X, ShoppingBag, AlertCircle } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../api/products';
import CartItem from './CartItem';

export default function CartDrawer() {
    const {
        items,
        subtotal,
        isDrawerOpen,
        closeDrawer,
        updateQuantity,
        removeItem,
        mutating,
        backendSyncWarning,
    } = useCart();
    const { isAuthenticated } = useAuth();

    if (!isDrawerOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            <div
                className="fixed inset-0 bg-[#171717]/40 backdrop-blur-[2px]"
                onClick={closeDrawer}
                aria-hidden="true"
            />
            <aside
                aria-label="Shopping Bag"
                className="relative w-full max-w-md bg-[#FFFFFF] h-full z-10 flex flex-col border-l border-[#EAE8E2] shadow-2xl"
            >
                <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE8E2]">
                    <div className="flex items-center gap-2.5">
                        <ShoppingBag className="w-4 h-4 text-[#171717]" />
                        <h2 className="text-sm font-semibold uppercase tracking-widest text-[#171717]">
                            Shopping Bag
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={closeDrawer}
                        aria-label="Close bag"
                        className="p-1.5 text-[#777777] hover:text-[#171717]"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {backendSyncWarning && (
                    <div className="mx-6 mt-4 p-3 bg-[#F7F7F5] border border-[#EAE8E2] flex items-start gap-2.5 text-xs text-[#777777]">
                        <AlertCircle className="w-4 h-4 text-[#A88965] shrink-0 mt-0.5" />
                        <span>
                            Could not refresh existing cart from server due to a backend{' '}
                            <code className="text-[#171717]">GET /api/cart</code> relation error. Items added in this session appear below.
                        </span>
                    </div>
                )}

                <div className="flex-1 overflow-y-auto px-6">
                    {!isAuthenticated ? (
                        <div className="py-16 text-center">
                            <p className="text-sm text-[#777777] mb-5">
                                Sign in to view and manage your shopping bag.
                            </p>
                            <Link
                                to="/login"
                                onClick={closeDrawer}
                                className="inline-block px-6 py-2.5 bg-[#171717] text-[#FFFFFF] text-sm font-medium hover:bg-[#2c2c2c] transition-colors"
                            >
                                Sign In
                            </Link>
                        </div>
                    ) : items.length === 0 ? (
                        <div className="py-16 text-center">
                            <p className="text-sm text-[#777777] mb-5">Your shopping bag is currently empty.</p>
                            <Link
                                to="/shop"
                                onClick={closeDrawer}
                                className="inline-block px-6 py-2.5 border border-[#171717] text-[#171717] text-sm font-medium hover:bg-[#171717] hover:text-[#FFFFFF] transition-colors"
                            >
                                Explore Collection
                            </Link>
                        </div>
                    ) : (
                        <div>
                            {items.map((item) => (
                                <CartItem
                                    key={item.id}
                                    item={item}
                                    onUpdateQuantity={updateQuantity}
                                    onRemove={removeItem}
                                    disabled={mutating}
                                    compact
                                />
                            ))}
                        </div>
                    )}
                </div>

                {isAuthenticated && items.length > 0 && (
                    <div className="p-6 border-t border-[#EAE8E2] bg-[#F7F7F5] space-y-4">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-[#777777]">Subtotal</span>
                            <span className="text-base font-semibold text-[#171717] tabular-nums">
                                {formatCurrency(subtotal)}
                            </span>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <Link
                                to="/cart"
                                onClick={closeDrawer}
                                className="text-center py-3 border border-[#171717] bg-[#FFFFFF] text-[#171717] text-sm font-medium hover:bg-[#F7F7F5] transition-colors"
                            >
                                View Bag
                            </Link>
                            <Link
                                to="/checkout"
                                onClick={closeDrawer}
                                className="text-center py-3 bg-[#171717] text-[#FFFFFF] text-sm font-medium hover:bg-[#2c2c2c] transition-colors"
                            >
                                Checkout
                            </Link>
                        </div>
                    </div>
                )}
            </aside>
        </div>
    );
}
