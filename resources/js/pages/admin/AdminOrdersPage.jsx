import React, { useCallback, useEffect, useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { getAdminOrders, updateAdminOrderStatus } from '../../api/admin';
import { formatCurrency } from '../../api/products';
import { extractApiError } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import DataTable from '../../components/admin/DataTable';
import StatusBadge from '../../components/admin/StatusBadge';
import ConfirmDialog from '../../components/admin/ConfirmDialog';

const ORDER_STATUSES = ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrdersPage() {
    const { showToast } = useToast();
    const [statusFilter, setStatusFilter] = useState('');
    const [page, setPage] = useState(1);

    const [pagination, setPagination] = useState({
        data: [],
        current_page: 1,
        last_page: 1,
        total: 0,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [selectedOrder, setSelectedOrder] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);
    const [cancelTarget, setCancelTarget] = useState(null);

    const fetchOrders = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await getAdminOrders({
                status: statusFilter || undefined,
                page,
            });
            setPagination({
                data: Array.isArray(res?.data) ? res.data : [],
                current_page: res?.current_page || 1,
                last_page: res?.last_page || 1,
                total: res?.total ?? 0,
            });
        } catch (err) {
            setError(extractApiError(err, 'Unable to load orders.'));
        } finally {
            setLoading(false);
        }
    }, [statusFilter, page]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const applyStatusUpdate = async (orderId, nextStatus) => {
        setUpdatingId(orderId);
        try {
            await updateAdminOrderStatus(orderId, nextStatus);
            setPagination((prev) => ({
                ...prev,
                data: prev.data.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)),
            }));
            setSelectedOrder((prev) =>
                prev && prev.id === orderId ? { ...prev, status: nextStatus } : prev
            );
            showToast(`Order #${orderId} updated to ${nextStatus}.`, { type: 'success' });
        } catch (err) {
            showToast(extractApiError(err, 'Failed to update order status.'), { type: 'error' });
        } finally {
            setUpdatingId(null);
            setCancelTarget(null);
        }
    };

    const handleStatusSelect = (order, nextStatus) => {
        if (nextStatus === order.status) return;
        if (nextStatus === 'cancelled') {
            setCancelTarget(order);
            return;
        }
        applyStatusUpdate(order.id, nextStatus);
    };

    const columns = [
        {
            key: 'id',
            header: 'Order',
            render: (row) => <span className="font-medium text-[#171717]">#{row.id}</span>,
        },
        {
            key: 'customer',
            header: 'Customer',
            render: (row) => (
                <div>
                    <p className="font-medium text-[#171717]">{row.user?.name || 'Guest'}</p>
                    <p className="text-xs text-[#777777]">{row.user?.email || ''}</p>
                </div>
            ),
        },
        {
            key: 'total',
            header: 'Total',
            render: (row) => (
                <span className="tabular-nums font-medium">{formatCurrency(row.total)}</span>
            ),
        },
        {
            key: 'status',
            header: 'Order Status',
            render: (row) => (
                <div className="flex flex-col items-start gap-1">
                    <StatusBadge status={row.status} kind="order" />
                    {row.status === 'pending' && row.payment?.status === 'pending' && (
                        <span className="text-[10px] uppercase tracking-wider text-[#A88965]">
                            Awaiting payment
                        </span>
                    )}
                </div>
            ),
        },
        {
            key: 'payment',
            header: 'Payment',
            render: (row) => <StatusBadge status={row.payment?.status || 'pending'} kind="payment" />,
        },
        {
            key: 'date',
            header: 'Date',
            render: (row) => (
                <span className="text-xs text-[#777777] whitespace-nowrap">
                    {row.created_at
                        ? new Date(row.created_at).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                          })
                        : '—'}
                </span>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            {/* Status Filter Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <button
                    type="button"
                    onClick={() => {
                        setStatusFilter('');
                        setPage(1);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium uppercase tracking-wider border whitespace-nowrap transition-colors ${
                        statusFilter === ''
                            ? 'border-[#171717] bg-[#171717] text-[#FFFFFF]'
                            : 'border-[#EAE8E2] bg-[#FFFFFF] text-[#777777] hover:text-[#171717]'
                    }`}
                >
                    All
                </button>
                {ORDER_STATUSES.map((st) => (
                    <button
                        key={st}
                        type="button"
                        onClick={() => {
                            setStatusFilter(st);
                            setPage(1);
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-medium uppercase tracking-wider border whitespace-nowrap transition-colors ${
                            statusFilter === st
                                ? 'border-[#171717] bg-[#171717] text-[#FFFFFF]'
                                : 'border-[#EAE8E2] bg-[#FFFFFF] text-[#777777] hover:text-[#171717]'
                        }`}
                    >
                        {st}
                    </button>
                ))}
            </div>

            <DataTable
                columns={columns}
                rows={pagination.data}
                loading={loading}
                error={error}
                onRetry={fetchOrders}
                emptyTitle="No orders found"
                emptyDescription="There are no orders matching the selected status."
                pagination={pagination}
                onPageChange={setPage}
                onRowClick={setSelectedOrder}
            />

            {/* Order Detail Drawer */}
            {selectedOrder && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    <div
                        className="fixed inset-0 bg-[#171717]/40 backdrop-blur-[2px]"
                        onClick={() => setSelectedOrder(null)}
                        aria-hidden="true"
                    />
                    <aside
                        aria-label={`Order #${selectedOrder.id} details`}
                        className="relative z-10 w-full max-w-lg bg-[#FFFFFF] h-full border-l border-[#EAE8E2] flex flex-col overflow-y-auto"
                    >
                        <div className="px-6 py-4 border-b border-[#EAE8E2] flex items-center justify-between sticky top-0 bg-[#FFFFFF]">
                            <div>
                                <p className="text-[11px] uppercase tracking-[0.18em] text-[#A88965] font-semibold">
                                    Order Detail
                                </p>
                                <h2 className="text-lg font-medium text-[#171717]">
                                    Order #{selectedOrder.id}
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedOrder(null)}
                                aria-label="Close order details"
                                className="p-1.5 text-[#777777] hover:text-[#171717]"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 space-y-6 text-sm">
                            {/* Status Update */}
                            <div className="bg-[#F7F7F5] border border-[#EAE8E2] p-4 space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold uppercase tracking-widest text-[#777777]">
                                        Update Status
                                    </span>
                                    <StatusBadge status={selectedOrder.status} kind="order" />
                                </div>
                                <select
                                    aria-label="Order status"
                                    value={selectedOrder.status}
                                    disabled={updatingId === selectedOrder.id}
                                    onChange={(e) =>
                                        handleStatusSelect(selectedOrder, e.target.value)
                                    }
                                    className="w-full bg-[#FFFFFF] border border-[#EAE8E2] px-3 py-2 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                                >
                                    {ORDER_STATUSES.map((st) => (
                                        <option key={st} value={st}>
                                            {st}
                                        </option>
                                    ))}
                                </select>
                                <p className="text-[11px] text-[#777777] flex items-start gap-1.5">
                                    <AlertTriangle className="w-3.5 h-3.5 text-[#A88965] shrink-0 mt-0.5" />
                                    Cancelling an order does not automatically restock inventory.
                                </p>
                            </div>

                            {/* Customer */}
                            <div className="space-y-1">
                                <h3 className="text-xs font-semibold uppercase tracking-widest text-[#777777]">
                                    Customer
                                </h3>
                                <p className="font-medium text-[#171717]">
                                    {selectedOrder.user?.name || 'Guest'}
                                </p>
                                <p className="text-[#777777]">{selectedOrder.user?.email || '—'}</p>
                            </div>

                            {/* Shipping Address (only if present in response) */}
                            {selectedOrder.address && (
                                <div className="space-y-1">
                                    <h3 className="text-xs font-semibold uppercase tracking-widest text-[#777777]">
                                        Shipping Address
                                    </h3>
                                    {selectedOrder.address.label && (
                                        <p className="font-medium text-[#171717]">
                                            {selectedOrder.address.label}
                                        </p>
                                    )}
                                    <p className="text-[#777777]">{selectedOrder.address.street}</p>
                                    <p className="text-[#777777]">
                                        {selectedOrder.address.city},{' '}
                                        {selectedOrder.address.postal_code}
                                    </p>
                                </div>
                            )}

                            {/* Items */}
                            <div className="space-y-2">
                                <h3 className="text-xs font-semibold uppercase tracking-widest text-[#777777]">
                                    Items ({selectedOrder.items?.length || 0})
                                </h3>
                                <div className="border border-[#EAE8E2] divide-y divide-[#EAE8E2]">
                                    {(selectedOrder.items || []).map((item) => {
                                        const variant = item?.variant;
                                        const product = variant?.product;
                                        const attrs = variant?.variant_attributes
                                            ? Object.entries(variant.variant_attributes)
                                            : [];
                                        return (
                                            <div
                                                key={item.id}
                                                className="p-3.5 flex items-start justify-between gap-3"
                                            >
                                                <div>
                                                    <p className="font-medium text-[#171717]">
                                                        {product?.name ||
                                                            `Variant #${item.product_variant_id}`}
                                                    </p>
                                                    {attrs.length > 0 && (
                                                        <p className="text-xs text-[#777777] mt-0.5">
                                                            {attrs
                                                                .map(([k, v]) => `${k}: ${v}`)
                                                                .join(' · ')}
                                                        </p>
                                                    )}
                                                    <p className="text-xs text-[#777777] mt-1">
                                                        {item.quantity} &times;{' '}
                                                        {formatCurrency(item.price_at_purchase)}
                                                    </p>
                                                </div>
                                                <p className="font-medium text-[#171717] tabular-nums shrink-0">
                                                    {formatCurrency(
                                                        Number(item.quantity) *
                                                            Number(item.price_at_purchase)
                                                    )}
                                                </p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Totals & Payment */}
                            <div className="border-t border-[#EAE8E2] pt-4 space-y-2">
                                <div className="flex justify-between">
                                    <span className="text-[#777777]">Subtotal</span>
                                    <span className="tabular-nums">
                                        {formatCurrency(selectedOrder.subtotal)}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-[#777777]">Tax</span>
                                    <span className="tabular-nums">
                                        {formatCurrency(selectedOrder.tax)}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-[#777777]">Shipping</span>
                                    <span className="tabular-nums">
                                        {formatCurrency(selectedOrder.shipping_cost)}
                                    </span>
                                </div>
                                <div className="flex justify-between pt-2 border-t border-[#EAE8E2] font-semibold text-[#171717]">
                                    <span>Total</span>
                                    <span className="tabular-nums">
                                        {formatCurrency(selectedOrder.total)}
                                    </span>
                                </div>
                                {selectedOrder.payment && (
                                    <div className="pt-3 text-xs text-[#777777] space-y-1">
                                        <div className="flex items-center justify-between">
                                            <span>Payment ({selectedOrder.payment.gateway})</span>
                                            <StatusBadge
                                                status={selectedOrder.payment.status}
                                                kind="payment"
                                            />
                                        </div>
                                        {selectedOrder.payment.paid_at && (
                                            <p>
                                                Paid at:{' '}
                                                {new Date(
                                                    selectedOrder.payment.paid_at
                                                ).toLocaleString()}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </aside>
                </div>
            )}

            {/* Cancel Order Confirmation */}
            <ConfirmDialog
                isOpen={Boolean(cancelTarget)}
                title={`Cancel Order #${cancelTarget?.id}?`}
                message="Cancelling this order will NOT restock variant inventory (stock is decremented at checkout). Do you want to proceed?"
                confirmLabel="Cancel Order"
                destructive
                loading={updatingId === cancelTarget?.id}
                onConfirm={() => applyStatusUpdate(cancelTarget.id, 'cancelled')}
                onCancel={() => setCancelTarget(null)}
            />
        </div>
    );
}
