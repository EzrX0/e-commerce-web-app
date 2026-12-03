import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, AlertCircle, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import CartItem from '../components/cart/CartItem';
import OrderSummary from '../components/cart/OrderSummary';
import EmptyState from '../components/common/EmptyState';
import LoadingSkeleton from '../components/common/LoadingSkeleton';

export default function CartPage() {
    const { isAuthenticated } = useAuth();
    const {
        items,
        subtotal,
        loading,
        mutating,
        backendSyncWarning,
        updateQuantity,
        removeItem,
    } = useCart();

    if (!isAuthenticated) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <EmptyState
                    icon={ShoppingBag}
                    title="Sign in to view your shopping bag"
                    description="Your shopping bag is tied to your customer account. Sign in or create an account to save items and proceed to checkout."
                    actionLabel="Sign In"
                    actionTo="/login"
                />
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            <div className="border-b border-[#EAE8E2] pb-6 mb-8">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A88965] mb-2">
                    Your Selection
                </p>
                <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#171717]">
                    Shopping Bag
                </h1>
            </div>

            {backendSyncWarning && (
                <div className="mb-8 p-4 bg-[#FFFFFF] border border-[#EAE8E2] flex items-start gap-3 text-sm text-[#777777]">
                    <AlertCircle className="w-5 h-5 text-[#A88965] shrink-0 mt-0.5" />
                    <div>
                        <p className="font-medium text-[#171717]">Cart sync notice</p>
                        <p className="mt-0.5">
                            The backend <code className="text-[#171717]">GET /api/cart</code> endpoint
                            currently returns a 500 error due to a relation typo in{' '}
                            <code className="text-[#171717]">CartController::index()</code>. Items
                            added during this session are displayed below.
                        </p>
                    </div>
                </div>
            )}

            {loading ? (
                <div className="bg-[#FFFFFF] border border-[#EAE8E2] p-8">
                    <LoadingSkeleton lines={5} />
                </div>
            ) : items.length === 0 ? (
                <EmptyState
                    icon={ShoppingBag}
                    title="Your shopping bag is empty"
                    description="Explore our curated collection of electronics, fashion, home, and lifestyle goods."
                    actionLabel="Continue Shopping"
                    actionTo="/shop"
                />
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                    <div className="lg:col-span-8 bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl px-6">
                        {items.map((item) => (
                            <CartItem
                                key={item.id}
                                item={item}
                                onUpdateQuantity={updateQuantity}
                                onRemove={removeItem}
                                disabled={mutating}
                            />
                        ))}
                    </div>

                    <div className="lg:col-span-4">
                        <OrderSummary subtotal={subtotal}>
                            <Link
                                to="/checkout"
                                className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#171717] text-[#FFFFFF] text-sm font-medium tracking-wide hover:bg-[#2c2c2c] transition-colors"
                            >
                                <span>Proceed to Checkout</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                            <Link
                                to="/shop"
                                className="w-full inline-flex items-center justify-center py-3 rounded-xl border border-[#EAE8E2] bg-[#FFFFFF] text-[#171717] text-sm font-medium hover:border-[#171717] transition-colors"
                            >
                                Continue Shopping
                            </Link>
                        </OrderSummary>
                    </div>
                </div>
            )}
        </div>
    );
}
