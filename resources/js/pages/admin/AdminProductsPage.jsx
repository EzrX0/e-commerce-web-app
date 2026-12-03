import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { formatCurrency, getProducts } from '../../api/products';
import { deleteAdminProduct } from '../../api/admin';
import { extractApiError } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import DataTable from '../../components/admin/DataTable';
import StockBadge from '../../components/admin/StockBadge';
import ConfirmDialog from '../../components/admin/ConfirmDialog';

export default function AdminProductsPage() {
    const { showToast } = useToast();
    const [searchInput, setSearchInput] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [page, setPage] = useState(1);

    const [pagination, setPagination] = useState({
        data: [],
        current_page: 1,
        last_page: 1,
        total: 0,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await getProducts({
                search: searchQuery || undefined,
                page,
            });
            setPagination({
                data: Array.isArray(res?.data) ? res.data : [],
                current_page: res?.current_page || 1,
                last_page: res?.last_page || 1,
                total: res?.total ?? 0,
            });
        } catch (err) {
            setError(extractApiError(err, 'Unable to load products.'));
        } finally {
            setLoading(false);
        }
    }, [searchQuery, page]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setPage(1);
        setSearchQuery(searchInput.trim());
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await deleteAdminProduct(deleteTarget.id);
            showToast(`Deleted "${deleteTarget.name}".`, { type: 'success' });
            setDeleteTarget(null);
            window.dispatchEvent(new CustomEvent('catalog:updated'));
            fetchProducts();
        } catch (err) {
            showToast(extractApiError(err, 'Failed to delete product.'), { type: 'error' });
        } finally {
            setDeleting(false);
        }
    };

    const columns = [
        {
            key: 'name',
            header: 'Product',
            render: (row) => (
                <div>
                    <p className="font-medium text-[#171717]">{row.name}</p>
                    <p className="text-xs text-[#777777]">{row.slug}</p>
                </div>
            ),
        },
        {
            key: 'category',
            header: 'Category',
            render: (row) => (
                <span className="text-xs text-[#777777]">
                    {row.category?.name || `#${row.category_id}`}
                </span>
            ),
        },
        {
            key: 'base_price',
            header: 'Base Price',
            render: (row) => (
                <span className="tabular-nums font-medium">{formatCurrency(row.base_price)}</span>
            ),
        },
        {
            key: 'variants',
            header: 'Variants',
            render: (row) => (
                <span className="tabular-nums text-[#777777]">
                    {Array.isArray(row.variants) ? row.variants.length : 0}
                </span>
            ),
        },
        {
            key: 'stock',
            header: 'Total Stock',
            render: (row) => {
                const totalStock = (row.variants || []).reduce(
                    (sum, v) => sum + Number(v.stock_quantity || 0),
                    0
                );
                return <StockBadge quantity={totalStock} />;
            },
        },
        {
            key: 'actions',
            header: 'Actions',
            align: 'right',
            render: (row) => (
                <div className="inline-flex items-center gap-2">
                    <Link
                        to={`/admin/products/${row.slug}/edit`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#EAE8E2] bg-[#FFFFFF] text-xs text-[#171717] hover:border-[#171717] transition-colors"
                    >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => setDeleteTarget(row)}
                        aria-label={`Delete ${row.name}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#EAE8E2] bg-[#FFFFFF] text-xs text-[#777777] hover:text-red-700 hover:border-red-300 transition-colors"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                    </button>
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full sm:max-w-sm">
                    <div className="relative flex-1">
                        <Search className="w-4 h-4 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                            type="search"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Search products by name..."
                            className="w-full bg-[#FFFFFF] border border-[#EAE8E2] pl-9 pr-3 py-2 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-4 py-2 border border-[#EAE8E2] bg-[#FFFFFF] text-sm text-[#171717] hover:border-[#171717] transition-colors"
                    >
                        Search
                    </button>
                </form>

                <Link
                    to="/admin/products/new"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#171717] text-[#FFFFFF] text-sm font-medium hover:bg-[#2c2c2c] transition-colors shrink-0"
                >
                    <Plus className="w-4 h-4" />
                    <span>New Product</span>
                </Link>
            </div>

            <DataTable
                columns={columns}
                rows={pagination.data}
                loading={loading}
                error={error}
                onRetry={fetchProducts}
                emptyTitle="No products found"
                emptyDescription="Try clearing your search or create a new product."
                pagination={pagination}
                onPageChange={setPage}
            />

            <ConfirmDialog
                isOpen={Boolean(deleteTarget)}
                title="Delete Product"
                message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
                confirmLabel="Delete Product"
                destructive
                loading={deleting}
                onConfirm={handleDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}
