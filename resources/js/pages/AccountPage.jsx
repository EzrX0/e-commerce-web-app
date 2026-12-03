import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Package, Heart, User, ShieldCheck, MapPin, Plus, Trash2, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { createAddress, deleteAddress, getAddresses } from '../api/addresses';
import { extractApiError } from '../api/client';
import EmptyState from '../components/common/EmptyState';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import ConfirmDialog from '../components/admin/ConfirmDialog';

export default function AccountPage() {
    const { user, isAuthenticated, loading, logout } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();

    const [addresses, setAddresses] = useState([]);
    const [loadingAddresses, setLoadingAddresses] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [savingAddress, setSavingAddress] = useState(false);
    const [form, setForm] = useState({
        label: '',
        street: '',
        city: '',
        postal_code: '',
        is_default: false,
    });
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        if (!isAuthenticated) {
            setLoadingAddresses(false);
            return;
        }
        let mounted = true;
        getAddresses()
            .then((list) => {
                if (mounted) setAddresses(Array.isArray(list) ? list : []);
            })
            .catch(() => {
                if (mounted) setAddresses([]);
            })
            .finally(() => {
                if (mounted) setLoadingAddresses(false);
            });
        return () => {
            mounted = false;
        };
    }, [isAuthenticated]);

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-14">
                <LoadingSkeleton lines={5} />
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-16">
                <EmptyState
                    icon={User}
                    title="Sign in to your account"
                    description="Access your customer profile, order history, and saved items."
                    actionLabel="Sign In"
                    actionTo="/login"
                />
            </div>
        );
    }

    const handleLogout = async () => {
        await logout();
        showToast('You have been signed out.', { type: 'info' });
        navigate('/');
    };

    const handleAddAddress = async (e) => {
        e.preventDefault();
        setSavingAddress(true);
        try {
            const payload = {
                label: form.label.trim() || null,
                street: form.street.trim(),
                city: form.city.trim(),
                postal_code: form.postal_code.trim(),
                is_default: Boolean(form.is_default),
            };
            const created = await createAddress(payload);
            setAddresses((prev) => {
                const updated = form.is_default
                    ? prev.map((a) => ({ ...a, is_default: false }))
                    : prev;
                return [created, ...updated];
            });
            setForm({ label: '', street: '', city: '', postal_code: '', is_default: false });
            setShowAddForm(false);
            showToast('Address saved.', { type: 'success' });
        } catch (err) {
            showToast(extractApiError(err, 'Unable to save address.'), { type: 'error' });
        } finally {
            setSavingAddress(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        setDeletingId(deleteTarget.id);
        try {
            await deleteAddress(deleteTarget.id);
            setAddresses((prev) => prev.filter((a) => a.id !== deleteTarget.id));
            showToast('Address deleted.', { type: 'info' });
            setDeleteTarget(null);
        } catch (err) {
            const msg = extractApiError(err, 'Unable to delete address.');
            showToast(msg, { type: 'error' });
            setDeleteTarget(null);
        } finally {
            setDeletingId(null);
        }
    };

    const isAdmin = user?.role === 'admin';

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            <div className="border-b border-[#EAE8E2] pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A88965] mb-2">
                        {isAdmin ? 'Administrator Account' : 'Customer Account'}
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#171717]">
                        Hello, {user?.name}
                    </h1>
                </div>
                <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#EAE8E2] bg-[#FFFFFF] text-sm text-[#171717] hover:border-[#171717] transition-colors self-start sm:self-auto"
                >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                </button>
            </div>

            {isAdmin ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Link
                        to="/admin"
                        className="bg-[#FFFFFF] border border-[#A88965] rounded-2xl p-6 hover:border-[#171717] transition-colors space-y-2 md:col-span-2"
                    >
                        <div className="flex items-center gap-2 text-[#A88965]">
                            <ShieldCheck className="w-5 h-5" />
                            <span className="text-xs font-semibold uppercase tracking-[0.18em]">
                                Store Administration
                            </span>
                        </div>
                        <h2 className="text-base font-medium text-[#171717]">
                            Open Admin Dashboard
                        </h2>
                        <p className="text-sm text-[#777777]">
                            Manage products, variants, and customer orders.
                        </p>
                    </Link>

                    <div className="bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl p-6 space-y-2">
                        <User className="w-5 h-5 text-[#A88965]" />
                        <h2 className="text-base font-medium text-[#171717]">Profile Details</h2>
                        <p className="text-sm text-[#777777]">{user?.email}</p>
                    </div>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                        <Link
                            to="/orders"
                            className="bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl p-6 hover:border-[#171717] transition-colors space-y-2"
                        >
                            <Package className="w-5 h-5 text-[#A88965]" />
                            <h2 className="text-base font-medium text-[#171717]">Order History</h2>
                            <p className="text-sm text-[#777777]">
                                View past purchases, payment status, and order details.
                            </p>
                        </Link>

                        <Link
                            to="/wishlist"
                            className="bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl p-6 hover:border-[#171717] transition-colors space-y-2"
                        >
                            <Heart className="w-5 h-5 text-[#A88965]" />
                            <h2 className="text-base font-medium text-[#171717]">Saved Wishlist</h2>
                            <p className="text-sm text-[#777777]">
                                Review items you have bookmarked for later.
                            </p>
                        </Link>

                        <div className="bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl p-6 space-y-2">
                            <User className="w-5 h-5 text-[#A88965]" />
                            <h2 className="text-base font-medium text-[#171717]">Profile Details</h2>
                            <p className="text-sm text-[#777777]">{user?.email}</p>
                        </div>
                    </div>

                    {/* Saved Addresses Section */}
                    <section className="bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EAE8E2]">
                    <div className="flex items-center gap-2.5">
                        <MapPin className="w-4 h-4 text-[#A88965]" />
                        <h2 className="text-sm font-semibold uppercase tracking-widest text-[#171717]">
                            Saved Addresses
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowAddForm((v) => !v)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#EAE8E2] bg-[#FFFFFF] text-xs font-medium text-[#171717] hover:border-[#171717] transition-colors"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{showAddForm ? 'Cancel' : 'Add Address'}</span>
                    </button>
                </div>

                {showAddForm && (
                    <form
                        onSubmit={handleAddAddress}
                        className="bg-[#F7F7F5] border border-[#EAE8E2] p-5 space-y-4"
                    >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label
                                    htmlFor="acc-addr-label"
                                    className="block text-xs uppercase tracking-wider text-[#777777] mb-1.5"
                                >
                                    Label (Optional)
                                </label>
                                <input
                                    id="acc-addr-label"
                                    type="text"
                                    placeholder="Home, Office"
                                    value={form.label}
                                    onChange={(e) => setForm({ ...form, label: e.target.value })}
                                    className="w-full bg-[#FFFFFF] border border-[#EAE8E2] px-3.5 py-2 text-sm focus:outline-none focus:border-[#171717]"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="acc-addr-postal"
                                    className="block text-xs uppercase tracking-wider text-[#777777] mb-1.5"
                                >
                                    Postal Code *
                                </label>
                                <input
                                    id="acc-addr-postal"
                                    type="text"
                                    required
                                    value={form.postal_code}
                                    onChange={(e) =>
                                        setForm({ ...form, postal_code: e.target.value })
                                    }
                                    className="w-full bg-[#FFFFFF] border border-[#EAE8E2] px-3.5 py-2 text-sm focus:outline-none focus:border-[#171717]"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label
                                    htmlFor="acc-addr-street"
                                    className="block text-xs uppercase tracking-wider text-[#777777] mb-1.5"
                                >
                                    Street Address *
                                </label>
                                <input
                                    id="acc-addr-street"
                                    type="text"
                                    required
                                    value={form.street}
                                    onChange={(e) => setForm({ ...form, street: e.target.value })}
                                    className="w-full bg-[#FFFFFF] border border-[#EAE8E2] px-3.5 py-2 text-sm focus:outline-none focus:border-[#171717]"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="acc-addr-city"
                                    className="block text-xs uppercase tracking-wider text-[#777777] mb-1.5"
                                >
                                    City *
                                </label>
                                <input
                                    id="acc-addr-city"
                                    type="text"
                                    required
                                    value={form.city}
                                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                                    className="w-full bg-[#FFFFFF] border border-[#EAE8E2] px-3.5 py-2 text-sm focus:outline-none focus:border-[#171717]"
                                />
                            </div>
                        </div>

                        <label className="inline-flex items-center gap-2 text-sm text-[#171717] cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.is_default}
                                onChange={(e) =>
                                    setForm({ ...form, is_default: e.target.checked })
                                }
                                className="accent-[#171717]"
                            />
                            <span>Make default shipping address</span>
                        </label>

                        <div>
                            <button
                                type="submit"
                                disabled={savingAddress}
                                className="px-5 py-2.5 bg-[#171717] text-[#FFFFFF] text-xs font-medium uppercase tracking-wider hover:bg-[#2c2c2c] transition-colors inline-flex items-center gap-2 disabled:opacity-50"
                            >
                                {savingAddress && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                <span>Save Address</span>
                            </button>
                        </div>
                    </form>
                )}

                {loadingAddresses ? (
                    <LoadingSkeleton lines={3} />
                ) : addresses.length === 0 ? (
                    <p className="text-sm text-[#777777]">
                        No saved addresses yet. Add one above for faster checkout.
                    </p>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {addresses.map((addr) => (
                            <div
                                key={addr.id}
                                className="border border-[#EAE8E2] p-4 flex items-start justify-between gap-3"
                            >
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                                            {addr.label || 'Address'}
                                        </span>
                                        {addr.is_default && (
                                            <span className="px-1.5 py-0.5 border border-[#A88965]/50 bg-[#A88965]/10 text-[10px] uppercase tracking-wider text-[#171717]">
                                                Default
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm text-[#171717]">{addr.street}</p>
                                    <p className="text-xs text-[#777777] mt-0.5">
                                        {addr.city}, {addr.postal_code}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setDeleteTarget(addr)}
                                    aria-label="Delete address"
                                    className="p-1.5 text-[#777777] hover:text-red-600 transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
                    </section>
                </>
            )}

            <ConfirmDialog
                isOpen={Boolean(deleteTarget)}
                title="Delete Address"
                message={`Remove "${deleteTarget?.label || deleteTarget?.street}" from your saved addresses?`}
                confirmLabel="Delete"
                destructive
                loading={Boolean(deletingId)}
                onConfirm={handleConfirmDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}
