import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { formatCurrency, getProductGallery } from '../../api/products';
import QuantitySelector from '../common/QuantitySelector';

export default function CartItem({
    item,
    onUpdateQuantity,
    onRemove,
    disabled = false,
    compact = false,
}) {
    const variant = item?.variant || {};
    const product = variant?.product || {};
    const gallery = getProductGallery(product);
    const image = gallery[0] || null;
    const unitPrice = Number(variant.price ?? product.base_price ?? 0);
    const lineTotal = unitPrice * Number(item.quantity || 1);

    const variantAttrs = variant?.variant_attributes
        ? Object.entries(variant.variant_attributes)
        : [];

    return (
        <div className={`flex gap-4 ${compact ? 'py-3.5' : 'py-5'} border-b border-[#EAE8E2]`}>
            <Link
                to={product.slug ? `/products/${product.slug}` : '/shop'}
                className={`${
                    compact ? 'w-16 h-20' : 'w-20 h-24 sm:w-24 sm:h-28'
                } bg-[#F7F7F5] border border-[#EAE8E2] rounded-xl shrink-0 overflow-hidden flex items-center justify-center`}
            >
                {image ? (
                    <img
                        src={image}
                        alt={product.name || 'Product'}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <span className="text-xs font-light tracking-widest text-[#777777]">
                        {(product.name || 'AT').slice(0, 2).toUpperCase()}
                    </span>
                )}
            </Link>

            <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <Link
                            to={product.slug ? `/products/${product.slug}` : '/shop'}
                            className="text-sm font-medium text-[#171717] hover:text-[#A88965] transition-colors line-clamp-1"
                        >
                            {product.name || `Variant #${item.product_variant_id}`}
                        </Link>
                        {variant.sku && (
                            <p className="text-[11px] text-[#777777] mt-0.5">SKU: {variant.sku}</p>
                        )}
                        {variantAttrs.length > 0 && (
                            <p className="text-xs text-[#777777] mt-1">
                                {variantAttrs.map(([k, v]) => `${k}: ${v}`).join(' · ')}
                            </p>
                        )}
                    </div>
                    <p className="text-sm font-medium text-[#171717] tabular-nums shrink-0">
                        {formatCurrency(lineTotal)}
                    </p>
                </div>

                <div className="flex items-center justify-between gap-3 mt-3">
                    <QuantitySelector
                        value={Number(item.quantity || 1)}
                        max={Number(variant.stock_quantity || 99)}
                        disabled={disabled}
                        size="sm"
                        onChange={(qty) => onUpdateQuantity(item.id, qty)}
                    />
                    <button
                        type="button"
                        onClick={() => onRemove(item.id)}
                        disabled={disabled}
                        aria-label="Remove item"
                        className="inline-flex items-center gap-1 text-xs text-[#777777] hover:text-red-600 transition-colors disabled:opacity-40"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
