import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Lock, CreditCard, Plus, Check, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { createAddress, getAddresses } from '../api/addresses';
import { submitCheckout } from '../api/orders';
import { extractApiError } from '../api/client';
import OrderSummary from '../components/cart/OrderSummary';
import EmptyState from '../components/common/EmptyState';
import LoadingSkeleton from '../components/common/LoadingSkeleton';

export default function CheckoutPage() {
    const { isAuthenticated, user } = useAuth();
    const { items, subtotal, fetchCart } = useCart();
    const { showToast } = useToast();
    const [searchParams] = useSearchParams();
    const cancelled = searchParams.get('cancelled') === '1';

    const [addresses, setAddresses] = useState([]);
    const [selectedAddressId, setSelectedAddressId] = useState(null);
    const [loadingAddresses, setLoadingAddresses] = useState(true);
    const [showNewForm, setShowNewForm] = useState(false);

    const [form, setForm] = useState({
        label: 'Home',
        street: '',
        city: '',
        postal_code: '',
        is_default: true,
    });
    const [savingAddress, setSavingAddress] = useState(false);
    const [submittingCheckout, setSubmittingCheckout] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!isAuthenticated) {
            setLoadingAddresses(false);
            return;
        }
        let mounted = true;
        getAddresses()
            .then((list) => {
                if (!mounted) return;
                const arr = Array.isArray(list) ? list : [];
                setAddresses(arr);
                if (arr.length > 0) {
                    const def = arr.find((a) => a.is_default) || arr[0];
                    setSelectedAddressId(def.id);
                    setShowNewForm(false);
                } else {
                    setShowNewForm(true);
                }
            })
            .catch(() => {
                if (mounted) setShowNewForm(true);
            })
            .finally(() => {
                if (mounted) setLoadingAddresses(false);
            });
        return () => {
            mounted = false;
        };
    }, [isAuthenticated]);

    if (!isAuthenticated) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <EmptyState
                    icon={Lock}
                    title="Sign in to checkout"
                    description="Please sign in to your customer account before proceeding to checkout."
                    actionLabel="Sign In"
                    actionTo="/login"
                />
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <EmptyState
                    title="Your bag is empty"
                    description="Add items to your shopping bag before starting checkout."
                    actionLabel="Browse Products"
                    actionTo="/shop"
                />
            </div>
        );
    }

    const handleSaveAddress = async (e) => {
        e.preventDefault();
        setError('');
        if (!form.street.trim() || !form.city.trim() || !form.postal_code.trim()) {
            setError('Please complete all required shipping address fields.');
            return;
        }
        setSavingAddress(true);
        try {
            const created = await createAddress(form);
            setAddresses((prev) => [created, ...prev]);
            setSelectedAddressId(created.id);
            setShowNewForm(false);
            setForm({ label: 'Home', street: '', city: '', postal_code: '', is_default: false });
            showToast('Shipping address saved.', { type: 'success' });
        } catch (err) {
            setError(extractApiError(err, 'Unable to save address.'));
        } finally {
            setSavingAddress(false);
        }
    };

    const handlePlaceOrder = async () => {
        setError('');
        if (!selectedAddressId) {
            setError('Please select or save a shipping address first.');
            return;
        }
        setSubmittingCheckout(true);
        try {
            const res = await submitCheckout(selectedAddressId);
            await fetchCart();
            const checkoutUrl = res?.payment?.checkout_url;
            if (checkoutUrl) {
                window.location.href = checkoutUrl;
            } else {
                showToast('Order created.', { type: 'success' });
            }
        } catch (err) {
            setError(extractApiError(err, 'Unable to initiate checkout.'));
            setSubmittingCheckout(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            <div className="border-b border-[#EAE8E2] pb-6 mb-8">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A88965] mb-2">
                    Secure Checkout
                </p>
                <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#171717]">
                    Checkout
                </h1>
            </div>

            {cancelled && (
                <div className="mb-8 bg-[#FFFFFF] border border-[#A88965] p-4 flex items-start gap-3 text-sm text-[#171717]">
                    <AlertCircle className="w-5 h-5 text-[#A88965] shrink-0 mt-0.5" />
                    <p>Your Stripe payment was cancelled. You can review your details and try again.</p>
                </div>
            )}

            {error && (
                <div className="mb-8 bg-red-50 border border-red-200 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                <div className="lg:col-span-8 space-y-8">
                    {/* Customer Information */}
                    <section className="bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl p-6 sm:p-8 space-y-4">
                        <h2 className="text-sm font-semibold uppercase tracking-widest text-[#171717] pb-3 border-b border-[#EAE8E2]">
                            1. Customer Information
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-xs text-[#777777] mb-1">Full Name</p>
                                <p className="font-medium text-[#171717]">{user?.name}</p>
                            </div>
                            <div>
                                <p className="text-xs text-[#777777] mb-1">Email Address</p>
                                <p className="font-medium text-[#171717]">{user?.email}</p>
                            </div>
                        </div>
                    </section>

                    {/* Shipping Address */}
                    <section className="bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl p-6 sm:p-8 space-y-5">
                        <div className="flex items-center justify-between pb-3 border-b border-[#EAE8E2]">
                            <h2 className="text-sm font-semibold uppercase tracking-widest text-[#171717]">
                                2. Shipping Address
                            </h2>
                            {addresses.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setShowNewForm((v) => !v)}
                                    className="inline-flex items-center gap-1 text-xs font-medium text-[#A88965] hover:text-[#171717]"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    {showNewForm ? 'Cancel' : 'Add New Address'}
                                </button>
                            )}
                        </div>

                        {loadingAddresses ? (
                            <LoadingSkeleton lines={3} />
                        ) : (
                            <>
                                {addresses.length > 0 && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {addresses.map((addr) => {
                                            const active = addr.id === selectedAddressId;
                                            return (
                                                <button
                                                    key={addr.id}
                                                    type="button"
                                                    onClick={() => setSelectedAddressId(addr.id)}
                                                    className={`text-left p-4 border transition-colors relative ${
                                                        active
                                                            ? 'border-[#171717] bg-[#F7F7F5]'
                                                            : 'border-[#EAE8E2] bg-[#FFFFFF] hover:border-[#777777]'
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between mb-1">
                                                        <span className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                                                            {addr.label || 'Address'}
                                                        </span>
                                                        {active && <Check className="w-4 h-4 text-[#A88965]" />}
                                                    </div>
                                                    <p className="text-sm text-[#171717]">{addr.street}</p>
                                                    <p className="text-xs text-[#777777] mt-0.5">
                                                        {addr.city}, {addr.postal_code}
                                                    </p>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}

                                {showNewForm && (
                                    <form onSubmit={handleSaveAddress} className="space-y-4 pt-2">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div>
                                                <label
                                                    htmlFor="addr-label"
                                                    className="block text-xs uppercase tracking-wider text-[#777777] mb-1.5"
                                                >
                                                    Label (Optional)
                                                </label>
                                                <input
                                                    id="addr-label"
                                                    type="text"
                                                    value={form.label}
                                                    onChange={(e) =>
                                                        setForm({ ...form, label: e.target.value })
                                                    }
                                                    placeholder="Home, Office"
                                                    className="w-full border border-[#EAE8E2] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#171717]"
                                                />
                                            </div>
                                            <div>
                                                <label
                                                    htmlFor="addr-postal"
                                                    className="block text-xs uppercase tracking-wider text-[#777777] mb-1.5"
                                                >
                                                    Postal Code *
                                                </label>
                                                <input
                                                    id="addr-postal"
                                                    type="text"
                                                    required
                                                    value={form.postal_code}
                                                    onChange={(e) =>
                                                        setForm({ ...form, postal_code: e.target.value })
                                                    }
                                                    className="w-full border border-[#EAE8E2] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#171717]"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="addr-street"
                                                className="block text-xs uppercase tracking-wider text-[#777777] mb-1.5"
                                            >
                                                Street Address *
                                            </label>
                                            <input
                                                id="addr-street"
                                                type="text"
                                                required
                                                value={form.street}
                                                onChange={(e) =>
                                                    setForm({ ...form, street: e.target.value })
                                                }
                                                className="w-full border border-[#EAE8E2] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#171717]"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="addr-city"
                                                className="block text-xs uppercase tracking-wider text-[#777777] mb-1.5"
                                            >
                                                City *
                                            </label>
                                            <input
                                                id="addr-city"
                                                type="text"
                                                required
                                                value={form.city}
                                                onChange={(e) =>
                                                    setForm({ ...form, city: e.target.value })
                                                }
                                                className="w-full border border-[#EAE8E2] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#171717]"
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={savingAddress}
                                            className="px-5 py-2.5 bg-[#171717] text-[#FFFFFF] text-xs font-medium uppercase tracking-wider hover:bg-[#2c2c2c] transition-colors inline-flex items-center gap-2 disabled:opacity-50"
                                        >
                                            {savingAddress && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                            <span>Save Address</span>
                                        </button>
                                    </form>
                                )}
                            </>
                        )}
                    </section>

                    {/* Payment Method */}
                    <section className="bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl p-6 sm:p-8 space-y-4">
                        <h2 className="text-sm font-semibold uppercase tracking-widest text-[#171717] pb-3 border-b border-[#EAE8E2]">
                            3. Payment Method
                        </h2>
                        <div className="flex items-center justify-between p-4 border border-[#171717] bg-[#F7F7F5]">
                            <div className="flex items-center gap-3">
                                <CreditCard className="w-5 h-5 text-[#171717]" />
                                <div>
                                    <p className="text-sm font-medium text-[#171717]">
                                        Stripe Hosted Checkout
                                    </p>
                                    <p className="text-xs text-[#777777]">
                                        You will be redirected to Stripe to complete payment securely.
                                    </p>
                                </div>
                            </div>
                            <span className="text-xs uppercase tracking-wider text-[#A88965] font-medium">
                                Ready
                            </span>
                        </div>
                    </section>
                </div>

                <div className="lg:col-span-4">
                    <OrderSummary subtotal={subtotal} shipping={0} tax={0} total={subtotal}>
                        <button
                            type="button"
                            onClick={handlePlaceOrder}
                            disabled={submittingCheckout || !selectedAddressId}
                            className="w-full py-3.5 rounded-xl bg-[#171717] text-[#FFFFFF] text-sm font-medium tracking-wide hover:bg-[#2c2c2c] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {submittingCheckout && <Loader2 className="w-4 h-4 animate-spin" />}
                            <span>Proceed to Stripe Payment</span>
                        </button>
                        <Link
                            to="/cart"
                            className="w-full inline-flex items-center justify-center py-3 rounded-xl border border-[#EAE8E2] bg-[#FFFFFF] text-[#171717] text-sm font-medium hover:border-[#171717] transition-colors"
                        >
                            Return to Bag
                        </Link>
                    </OrderSummary>
                </div>
            </div>
        </div>
    );
}
