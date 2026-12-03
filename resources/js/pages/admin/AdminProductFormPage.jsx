import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, Loader2, Info, Plus } from 'lucide-react';
import { formatCurrency, getProductBySlug } from '../../api/products';
import {
    createAdminProduct,
    createAdminVariant,
    updateAdminProduct,
} from '../../api/admin';
import { extractApiError } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import SlugInput from '../../components/admin/SlugInput';
import KeyValueEditor, {
    findDuplicateKeys,
    objectToRows,
    rowsToObject,
} from '../../components/admin/KeyValueEditor';
import StockBadge from '../../components/admin/StockBadge';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorState from '../../components/common/ErrorState';

export default function AdminProductFormPage({ categories = [] }) {
    const { slug } = useParams();
    const isEdit = Boolean(slug);
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [loading, setLoading] = useState(isEdit);
    const [loadError, setLoadError] = useState(null);
    const [product, setProduct] = useState(null);

    const [form, setForm] = useState({
        category_id: categories[0]?.id ? String(categories[0].id) : '',
        name: '',
        slug: '',
        description: '',
        base_price: '',
    });
    const [attrRows, setAttrRows] = useState([]);
    const [fieldErrors, setFieldErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    // Variant creation state (edit mode only)
    const [variantForm, setVariantForm] = useState({
        sku: '',
        price: '',
        stock_quantity: '0',
    });
    const [variantAttrRows, setVariantAttrRows] = useState([]);
    const [variantErrors, setVariantErrors] = useState({});
    const [addingVariant, setAddingVariant] = useState(false);

    const loadProduct = async () => {
        if (!isEdit) return;
        setLoading(true);
        setLoadError(null);
        try {
            const { product: found } = await getProductBySlug(slug);
            setProduct(found);
            setForm({
                category_id: String(found.category_id || ''),
                name: found.name || '',
                slug: found.slug || '',
                description: found.description || '',
                base_price: String(found.base_price ?? ''),
            });
            setAttrRows(objectToRows(found.attributes));
        } catch (err) {
            setLoadError(extractApiError(err, 'Unable to load product.'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProduct();
    }, [slug]);

    useEffect(() => {
        if (!isEdit && !form.category_id && categories.length > 0) {
            setForm((prev) => ({ ...prev, category_id: String(categories[0].id) }));
        }
    }, [categories, isEdit, form.category_id]);

    const handleProductSubmit = async (e) => {
        e.preventDefault();
        setFieldErrors({});

        const dupKeys = findDuplicateKeys(attrRows);
        if (dupKeys.size > 0) {
            showToast('Please resolve duplicate attribute keys before saving.', { type: 'error' });
            return;
        }

        const payload = {
            category_id: Number(form.category_id),
            name: form.name.trim(),
            slug: form.slug.trim(),
            description: form.description.trim() || null,
            base_price: Number(form.base_price),
            attributes: rowsToObject(attrRows),
        };

        setSubmitting(true);
        try {
            if (isEdit) {
                const updated = await updateAdminProduct(product.id, payload);
                showToast('Product updated.', { type: 'success' });
                window.dispatchEvent(new CustomEvent('catalog:updated'));
                if (updated?.slug && updated.slug !== slug) {
                    navigate(`/admin/products/${updated.slug}/edit`, { replace: true });
                } else {
                    loadProduct();
                }
            } else {
                const created = await createAdminProduct(payload);
                showToast('Product created.', { type: 'success' });
                window.dispatchEvent(new CustomEvent('catalog:updated'));
                navigate(`/admin/products/${created.slug}/edit`);
            }
        } catch (err) {
            if (err?.response?.status === 422 && err.response.data?.errors) {
                setFieldErrors(err.response.data.errors);
            }
            showToast(extractApiError(err, 'Failed to save product.'), { type: 'error' });
        } finally {
            setSubmitting(false);
        }
    };

    const handleAddVariant = async (e) => {
        e.preventDefault();
        setVariantErrors({});

        const dupKeys = findDuplicateKeys(variantAttrRows);
        if (dupKeys.size > 0) {
            showToast('Please resolve duplicate variant attribute keys.', { type: 'error' });
            return;
        }

        const payload = {
            sku: variantForm.sku.trim(),
            price: Number(variantForm.price),
            stock_quantity: parseInt(variantForm.stock_quantity, 10),
            variant_attributes: rowsToObject(variantAttrRows),
        };

        setAddingVariant(true);
        try {
            const created = await createAdminVariant(product.id, payload);
            setProduct((prev) => ({
                ...prev,
                variants: [...(prev?.variants || []), created],
            }));
            setVariantForm({ sku: '', price: '', stock_quantity: '0' });
            setVariantAttrRows([]);
            showToast(`Variant ${created.sku} added.`, { type: 'success' });
            window.dispatchEvent(new CustomEvent('catalog:updated'));
        } catch (err) {
            if (err?.response?.status === 422 && err.response.data?.errors) {
                setVariantErrors(err.response.data.errors);
            }
            showToast(extractApiError(err, 'Failed to add variant.'), { type: 'error' });
        } finally {
            setAddingVariant(false);
        }
    };

    if (loading) {
        return (
            <div className="bg-[#FFFFFF] border border-[#EAE8E2] p-8 max-w-3xl">
                <LoadingSkeleton lines={8} />
            </div>
        );
    }

    if (loadError) {
        return <ErrorState message={loadError} onRetry={loadProduct} />;
    }

    const getErr = (errorsObj, field) =>
        Array.isArray(errorsObj?.[field]) ? errorsObj[field][0] : '';

    return (
        <div className="space-y-8 max-w-4xl">
            <Link
                to="/admin/products"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#777777] hover:text-[#171717]"
            >
                <ChevronLeft className="w-3.5 h-3.5" />
                Back to Products
            </Link>

            {/* Product Form */}
            <form
                onSubmit={handleProductSubmit}
                className="bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl p-6 sm:p-8 space-y-6"
            >
                <div className="border-b border-[#EAE8E2] pb-4">
                    <h2 className="text-base font-medium text-[#171717]">
                        {isEdit ? `Edit: ${product?.name}` : 'Create New Product'}
                    </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                        <label
                            htmlFor="prod-name"
                            className="block text-xs uppercase tracking-wider text-[#777777] mb-1.5"
                        >
                            Name *
                        </label>
                        <input
                            id="prod-name"
                            type="text"
                            required
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            className={`w-full border px-3.5 py-2.5 text-sm text-[#171717] focus:outline-none ${
                                getErr(fieldErrors, 'name')
                                    ? 'border-red-500'
                                    : 'border-[#EAE8E2] focus:border-[#171717]'
                            }`}
                        />
                        {getErr(fieldErrors, 'name') && (
                            <p className="mt-1 text-xs text-red-600">{getErr(fieldErrors, 'name')}</p>
                        )}
                    </div>

                    <SlugInput
                        value={form.slug}
                        sourceValue={form.name}
                        autoSyncDefault={!isEdit}
                        onChange={(val) => setForm((prev) => ({ ...prev, slug: val }))}
                        error={getErr(fieldErrors, 'slug')}
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                        <label
                            htmlFor="prod-category"
                            className="block text-xs uppercase tracking-wider text-[#777777] mb-1.5"
                        >
                            Category *
                        </label>
                        {categories.length > 0 ? (
                            <select
                                id="prod-category"
                                required
                                value={form.category_id}
                                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                                className="w-full bg-[#FFFFFF] border border-[#EAE8E2] px-3.5 py-2.5 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                            >
                                <option value="">Select category</option>
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>
                        ) : (
                            <input
                                id="prod-category"
                                type="number"
                                required
                                min="1"
                                placeholder="Category ID"
                                value={form.category_id}
                                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                                className="w-full border border-[#EAE8E2] px-3.5 py-2.5 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                            />
                        )}
                        {getErr(fieldErrors, 'category_id') && (
                            <p className="mt-1 text-xs text-red-600">
                                {getErr(fieldErrors, 'category_id')}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="prod-price"
                            className="block text-xs uppercase tracking-wider text-[#777777] mb-1.5"
                        >
                            Base Price (USD) *
                        </label>
                        <input
                            id="prod-price"
                            type="number"
                            step="0.01"
                            min="0"
                            required
                            value={form.base_price}
                            onChange={(e) => setForm({ ...form, base_price: e.target.value })}
                            className={`w-full border px-3.5 py-2.5 text-sm text-[#171717] focus:outline-none ${
                                getErr(fieldErrors, 'base_price')
                                    ? 'border-red-500'
                                    : 'border-[#EAE8E2] focus:border-[#171717]'
                            }`}
                        />
                        {getErr(fieldErrors, 'base_price') && (
                            <p className="mt-1 text-xs text-red-600">
                                {getErr(fieldErrors, 'base_price')}
                            </p>
                        )}
                    </div>
                </div>

                <div>
                    <label
                        htmlFor="prod-desc"
                        className="block text-xs uppercase tracking-wider text-[#777777] mb-1.5"
                    >
                        Description
                    </label>
                    <textarea
                        id="prod-desc"
                        rows={4}
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        className="w-full border border-[#EAE8E2] px-3.5 py-2.5 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                    />
                    {getErr(fieldErrors, 'description') && (
                        <p className="mt-1 text-xs text-red-600">
                            {getErr(fieldErrors, 'description')}
                        </p>
                    )}
                </div>

                <div>
                    <p className="text-xs uppercase tracking-wider text-[#777777] mb-2">
                        Attributes (Specifications / Metadata)
                    </p>
                    <KeyValueEditor rows={attrRows} onChange={setAttrRows} />
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                    <Link
                        to="/admin/products"
                        className="px-5 py-2.5 border border-[#EAE8E2] bg-[#FFFFFF] text-sm text-[#171717] hover:border-[#171717] transition-colors"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="px-6 py-2.5 bg-[#171717] text-[#FFFFFF] text-sm font-medium hover:bg-[#2c2c2c] transition-colors inline-flex items-center gap-2 disabled:opacity-50"
                    >
                        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                        <span>{isEdit ? 'Save Changes' : 'Create Product'}</span>
                    </button>
                </div>
            </form>

            {/* Variants Section (Edit Mode) */}
            {isEdit && product && (
                <section className="bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl p-6 sm:p-8 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EAE8E2] pb-4">
                        <h2 className="text-base font-medium text-[#171717]">
                            Product Variants ({product.variants?.length || 0})
                        </h2>
                        <span className="inline-flex items-center gap-1.5 text-xs text-[#777777]">
                            <Info className="w-3.5 h-3.5 text-[#A88965]" />
                            Existing variants cannot be edited or deleted via the current API.
                        </span>
                    </div>

                    {product.variants && product.variants.length > 0 ? (
                        <div className="overflow-x-auto border border-[#EAE8E2]">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-[#EAE8E2] bg-[#F7F7F5]/70">
                                        <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-widest text-[#777777]">
                                            SKU
                                        </th>
                                        <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-widest text-[#777777]">
                                            Price
                                        </th>
                                        <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-widest text-[#777777]">
                                            Stock
                                        </th>
                                        <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-widest text-[#777777]">
                                            Attributes
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#EAE8E2]">
                                    {product.variants.map((v) => {
                                        const attrs = v.variant_attributes
                                            ? Object.entries(v.variant_attributes)
                                            : [];
                                        return (
                                            <tr key={v.id}>
                                                <td className="px-4 py-3 text-sm font-medium text-[#171717]">
                                                    {v.sku}
                                                </td>
                                                <td className="px-4 py-3 text-sm tabular-nums">
                                                    {formatCurrency(v.price)}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <StockBadge quantity={v.stock_quantity} />
                                                </td>
                                                <td className="px-4 py-3 text-xs text-[#777777]">
                                                    {attrs.length > 0
                                                        ? attrs.map(([k, val]) => `${k}: ${val}`).join(' · ')
                                                        : '—'}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="text-sm text-[#777777]">No variants added yet.</p>
                    )}

                    {/* Add Variant Form */}
                    <form
                        onSubmit={handleAddVariant}
                        className="border-t border-[#EAE8E2] pt-6 space-y-5"
                    >
                        <h3 className="text-xs font-semibold uppercase tracking-widest text-[#171717]">
                            Add Variant
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <label
                                    htmlFor="var-sku"
                                    className="block text-xs uppercase tracking-wider text-[#777777] mb-1.5"
                                >
                                    SKU *
                                </label>
                                <input
                                    id="var-sku"
                                    type="text"
                                    required
                                    value={variantForm.sku}
                                    onChange={(e) =>
                                        setVariantForm({ ...variantForm, sku: e.target.value })
                                    }
                                    className={`w-full border px-3.5 py-2 text-sm text-[#171717] focus:outline-none ${
                                        getErr(variantErrors, 'sku')
                                            ? 'border-red-500'
                                            : 'border-[#EAE8E2] focus:border-[#171717]'
                                    }`}
                                />
                                {getErr(variantErrors, 'sku') && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {getErr(variantErrors, 'sku')}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="var-price"
                                    className="block text-xs uppercase tracking-wider text-[#777777] mb-1.5"
                                >
                                    Price (USD) *
                                </label>
                                <input
                                    id="var-price"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    required
                                    value={variantForm.price}
                                    onChange={(e) =>
                                        setVariantForm({ ...variantForm, price: e.target.value })
                                    }
                                    className={`w-full border px-3.5 py-2 text-sm text-[#171717] focus:outline-none ${
                                        getErr(variantErrors, 'price')
                                            ? 'border-red-500'
                                            : 'border-[#EAE8E2] focus:border-[#171717]'
                                    }`}
                                />
                                {getErr(variantErrors, 'price') && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {getErr(variantErrors, 'price')}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="var-stock"
                                    className="block text-xs uppercase tracking-wider text-[#777777] mb-1.5"
                                >
                                    Stock Quantity *
                                </label>
                                <input
                                    id="var-stock"
                                    type="number"
                                    min="0"
                                    step="1"
                                    required
                                    value={variantForm.stock_quantity}
                                    onChange={(e) =>
                                        setVariantForm({
                                            ...variantForm,
                                            stock_quantity: e.target.value,
                                        })
                                    }
                                    className={`w-full border px-3.5 py-2 text-sm text-[#171717] focus:outline-none ${
                                        getErr(variantErrors, 'stock_quantity')
                                            ? 'border-red-500'
                                            : 'border-[#EAE8E2] focus:border-[#171717]'
                                    }`}
                                />
                                {getErr(variantErrors, 'stock_quantity') && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {getErr(variantErrors, 'stock_quantity')}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div>
                            <p className="text-xs uppercase tracking-wider text-[#777777] mb-2">
                                Variant Attributes
                            </p>
                            <KeyValueEditor
                                rows={variantAttrRows}
                                onChange={setVariantAttrRows}
                                keyPlaceholder="Option (e.g. size)"
                                valuePlaceholder="Value (e.g. M)"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={addingVariant}
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#171717] text-[#FFFFFF] text-sm font-medium hover:bg-[#2c2c2c] transition-colors disabled:opacity-50"
                        >
                            {addingVariant ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Plus className="w-4 h-4" />
                            )}
                            <span>Add Variant</span>
                        </button>
                    </form>
                </section>
            )}
        </div>
    );
}
