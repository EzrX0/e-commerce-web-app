import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import { getOrders } from '../api/orders';
import { extractApiError } from '../api/client';
import { formatCurrency } from '../api/products';
import { useAuth } from '../context/AuthContext';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';

export default function OrdersPage() {
    const { isAuthenticated } = useAuth();
    const [orders, setOrders] = useState([]);
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchOrders = async (targetPage = page) => {
        if (!isAuthenticated) {
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const res = await getOrders(targetPage);
            setOrders(Array.isArray(res?.data) ? res.data : []);
            setLastPage(res?.last_page || 1);
        } catch (err) {
            setError(extractApiError(err, 'Unable to load order history.'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders(page);
    }, [isAuthenticated, page]);

    if (!isAuthenticated) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-16">
                <EmptyState
                    icon={Package}
                    title="Sign in to view orders"
                    description="Sign in to your customer account to see your order history."
                    actionLabel="Sign In"
                    actionTo="/login"
                />
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            <div className="border-b border-[#EAE8E2] pb-6 mb-8">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A88965] mb-2">
                    Account
                </p>
                <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#171717]">
                    Order History
                </h1>
            </div>

            {loading ? (
                <div className="bg-[#FFFFFF] border border-[#EAE8E2] p-8">
                    <LoadingSkeleton lines={5} />
                </div>
            ) : error ? (
                <ErrorState message={error} onRetry={() => fetchOrders(page)} />
            ) : orders.length === 0 ? (
                <EmptyState
                    icon={Package}
                    title="No orders placed yet"
                    description="When you complete a purchase, your orders will appear here."
                    actionLabel="Start Shopping"
                    actionTo="/shop"
                />
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => (
                        <Link
                            key={order.id}
                            to={`/orders/${order.id}`}
                            className="block bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl p-6 hover:border-[#171717] transition-colors"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <p className="text-sm font-semibold text-[#171717]">
                                        Order #{order.id}
                                    </p>
                                    <p className="text-xs text-[#777777] mt-1">
                                        {order.created_at
                                            ? new Date(order.created_at).toLocaleDateString('en-US', {
                                                  year: 'numeric',
                                                  month: 'short',
                                                  day: 'numeric',
                                              })
                                            : ''}
                                        {' · '}
                                        {order.items?.length || 0}{' '}
                                        {(order.items?.length || 0) === 1 ? 'item' : 'items'}
                                    </p>
                                </div>

                                <div className="flex items-center gap-4">
                                    <span className="px-2.5 py-1 border border-[#EAE8E2] bg-[#F7F7F5] text-xs uppercase tracking-wider text-[#171717]">
                                        {order.status}
                                    </span>
                                    <span className="text-sm font-semibold text-[#171717] tabular-nums">
                                        {formatCurrency(order.total)}
                                    </span>
                                    <ChevronRight className="w-4 h-4 text-[#777777]" />
                                </div>
                            </div>
                        </Link>
                    ))}

                    {lastPage > 1 && (
                        <div className="pt-6 flex items-center justify-center gap-3">
                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() => setPage((p) => p - 1)}
                                className="px-4 py-2 border border-[#EAE8E2] bg-[#FFFFFF] text-sm disabled:opacity-40"
                            >
                                Previous
                            </button>
                            <span className="text-sm text-[#777777]">
                                Page {page} of {lastPage}
                            </span>
                            <button
                                type="button"
                                disabled={page >= lastPage}
                                onClick={() => setPage((p) => p + 1)}
                                className="px-4 py-2 border border-[#EAE8E2] bg-[#FFFFFF] text-sm disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
