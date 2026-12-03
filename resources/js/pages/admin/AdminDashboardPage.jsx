import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Info } from 'lucide-react';
import { getAdminOrders } from '../../api/admin';
import { formatCurrency, getProducts } from '../../api/products';
import { extractApiError } from '../../api/client';
import StatusBadge from '../../components/admin/StatusBadge';
import StockBadge from '../../components/admin/StockBadge';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorState from '../../components/common/ErrorState';

const TRACKED_STATUSES = ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminDashboardPage() {
    const [orders, setOrders] = useState([]);
    const [ordersTotal, setOrdersTotal] = useState(0);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadOverview = async () => {
        setLoading(true);
        setError(null);
        try {
            const ordersRes = await getAdminOrders({ page: 1 });
            setOrders(Array.isArray(ordersRes?.data) ? ordersRes.data : []);
            setOrdersTotal(ordersRes?.total ?? 0);

            const allProducts = [];
            let prodPage = 1;
            let prodLastPage = 1;
            do {
                const productsRes = await getProducts({ page: prodPage });
                const list = Array.isArray(productsRes?.data) ? productsRes.data : [];
                allProducts.push(...list);
                prodLastPage = productsRes?.last_page || 1;
                prodPage += 1;
            } while (prodPage <= prodLastPage && prodPage <= 10);
            setProducts(allProducts);
        } catch (err) {
            setError(extractApiError(err, 'Unable to load admin overview.'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadOverview();
    }, []);

    const statusCounts = useMemo(() => {
        const counts = Object.fromEntries(TRACKED_STATUSES.map((s) => [s, 0]));
        orders.forEach((o) => {
            if (counts[o.status] !== undefined) counts[o.status] += 1;
        });
        return counts;
    }, [orders]);

    const lowStockVariants = useMemo(() => {
        const list = [];
        products.forEach((product) => {
            (product.variants || []).forEach((variant) => {
                if (Number(variant.stock_quantity ?? 0) <= 5) {
                    list.push({ product, variant });
                }
            });
        });
        return list.sort(
            (a, b) => Number(a.variant.stock_quantity) - Number(b.variant.stock_quantity)
        );
    }, [products]);

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="bg-[#FFFFFF] border border-[#EAE8E2] p-6">
                    <LoadingSkeleton lines={4} />
                </div>
                <div className="bg-[#FFFFFF] border border-[#EAE8E2] p-6">
                    <LoadingSkeleton lines={5} />
                </div>
            </div>
        );
    }

    if (error) {
        return <ErrorState message={error} onRetry={loadOverview} />;
    }

    const recentOrders = orders.slice(0, 5);

    return (
        <div className="space-y-8">
            <div className="bg-[#FFFFFF] border border-[#EAE8E2] px-4 py-3 flex items-center gap-2.5 text-xs text-[#777777]">
                <Info className="w-4 h-4 text-[#A88965] shrink-0" />
                <span>
                    <strong className="text-[#171717]">Based on loaded data:</strong> Metrics below
                    reflect the latest page of orders ({orders.length} of {ordersTotal}) and products
                    ({products.length} loaded).
                </span>
            </div>

            {/* Order Counts by Status */}
            <section className="space-y-3">
                <h2 className="text-xs font-semibold uppercase tracking-widest text-[#777777]">
                    Orders by Status (Latest Page)
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                    {TRACKED_STATUSES.map((st) => (
                        <div key={st} className="bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl p-4 space-y-2">
                            <StatusBadge status={st} kind="order" />
                            <p className="text-2xl font-medium text-[#171717] tabular-nums">
                                {statusCounts[st]}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Recent Orders */}
                <section className="lg:col-span-7 bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#EAE8E2] flex items-center justify-between">
                        <h2 className="text-sm font-medium text-[#171717]">Recent Orders</h2>
                        <Link
                            to="/admin/orders"
                            className="inline-flex items-center gap-1 text-xs text-[#A88965] hover:text-[#171717]"
                        >
                            <span>View All</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>
                    {recentOrders.length === 0 ? (
                        <p className="p-6 text-sm text-[#777777]">No orders yet.</p>
                    ) : (
                        <div className="divide-y divide-[#EAE8E2]">
                            {recentOrders.map((order) => (
                                <div
                                    key={order.id}
                                    className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm"
                                >
                                    <div className="min-w-0">
                                        <p className="font-medium text-[#171717]">
                                            Order #{order.id} · {order.user?.name || 'Guest'}
                                        </p>
                                        <p className="text-xs text-[#777777] truncate">
                                            {order.user?.email || '—'}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3 shrink-0">
                                        <StatusBadge status={order.status} kind="order" />
                                        <span className="font-medium tabular-nums">
                                            {formatCurrency(order.total)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Low-Stock Variants */}
                <section className="lg:col-span-5 bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#EAE8E2] flex items-center justify-between">
                        <h2 className="text-sm font-medium text-[#171717]">
                            Low-Stock Variants (&le; 5)
                        </h2>
                        <Link
                            to="/admin/products"
                            className="inline-flex items-center gap-1 text-xs text-[#A88965] hover:text-[#171717]"
                        >
                            <span>Products</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>
                    {lowStockVariants.length === 0 ? (
                        <p className="p-6 text-sm text-[#777777]">
                            All loaded variants have healthy stock levels.
                        </p>
                    ) : (
                        <div className="divide-y divide-[#EAE8E2]">
                            {lowStockVariants.map(({ product, variant }) => (
                                <Link
                                    key={variant.id}
                                    to={`/admin/products/${product.slug}/edit`}
                                    className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F7F7F5]/70 transition-colors"
                                >
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-[#171717] truncate">
                                            {product.name}
                                        </p>
                                        <p className="text-xs text-[#777777]">SKU: {variant.sku}</p>
                                    </div>
                                    <StockBadge quantity={variant.stock_quantity} />
                                </Link>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}
