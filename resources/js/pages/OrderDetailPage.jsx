import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { getOrderById } from '../api/orders';
import { extractApiError } from '../api/client';
import { formatCurrency } from '../api/products';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import ErrorState from '../components/common/ErrorState';

export default function OrderDetailPage() {
    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadOrder = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getOrderById(id);
            setOrder(data);
        } catch (err) {
            setError(extractApiError(err, 'Unable to load order details.'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadOrder();
    }, [id]);

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-14">
                <LoadingSkeleton lines={6} />
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-14">
                <ErrorState message={error || 'Order not found.'} onRetry={loadOrder} />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            <Link
                to="/orders"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#777777] hover:text-[#171717] mb-6"
            >
                <ChevronLeft className="w-3.5 h-3.5" />
                Back to Orders
            </Link>

            <div className="border-b border-[#EAE8E2] pb-6 mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A88965] mb-2">
                        Order Summary
                    </p>
                    <h1 className="text-3xl font-medium tracking-tight text-[#171717]">
                        Order #{order.id}
                    </h1>
                </div>
                <span className="px-3 py-1.5 border border-[#EAE8E2] bg-[#FFFFFF] text-xs uppercase tracking-wider font-medium text-[#171717]">
                    {order.status}
                </span>
            </div>

            <div className="space-y-8">
                {/* Items */}
                <div className="bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl divide-y divide-[#EAE8E2]">
                    {(order.items || []).map((item) => {
                        const product = item?.variant?.product;
                        return (
                            <div
                                key={item.id}
                                className="p-5 flex items-center justify-between gap-4 text-sm"
                            >
                                <div>
                                    <p className="font-medium text-[#171717]">
                                        {product?.name || `Variant #${item.product_variant_id}`}
                                    </p>
                                    <p className="text-xs text-[#777777] mt-1">
                                        Qty: {item.quantity} &times;{' '}
                                        {formatCurrency(item.price_at_purchase)}
                                    </p>
                                </div>
                                <p className="font-medium text-[#171717] tabular-nums">
                                    {formatCurrency(item.quantity * item.price_at_purchase)}
                                </p>
                            </div>
                        );
                    })}
                </div>

                {/* Totals & Shipping */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {order.address && (
                        <div className="bg-[#FFFFFF] border border-[#EAE8E2] p-6 space-y-2 text-sm">
                            <h2 className="text-xs font-semibold uppercase tracking-widest text-[#777777] mb-3">
                                Shipping Address
                            </h2>
                            {order.address.label && (
                                <p className="font-medium text-[#171717]">{order.address.label}</p>
                            )}
                            <p className="text-[#777777]">{order.address.street}</p>
                            <p className="text-[#777777]">
                                {order.address.city}, {order.address.postal_code}
                            </p>
                        </div>
                    )}

                    <div className="bg-[#FFFFFF] border border-[#EAE8E2] p-6 space-y-2.5 text-sm">
                        <h2 className="text-xs font-semibold uppercase tracking-widest text-[#777777] mb-3">
                            Payment Totals
                        </h2>
                        <div className="flex justify-between">
                            <span className="text-[#777777]">Subtotal</span>
                            <span className="tabular-nums">{formatCurrency(order.subtotal)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-[#777777]">Shipping</span>
                            <span className="tabular-nums">{formatCurrency(order.shipping_cost)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-[#777777]">Tax</span>
                            <span className="tabular-nums">{formatCurrency(order.tax)}</span>
                        </div>
                        <div className="flex justify-between pt-2.5 border-t border-[#EAE8E2] font-semibold text-[#171717]">
                            <span>Total</span>
                            <span className="tabular-nums">{formatCurrency(order.total)}</span>
                        </div>
                        {order.payment && (
                            <p className="text-xs text-[#777777] pt-2">
                                Payment via {order.payment.gateway} ({order.payment.status})
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
