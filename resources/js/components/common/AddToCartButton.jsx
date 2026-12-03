import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Loader2 } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function AddToCartButton({
    variantId,
    quantity = 1,
    productName = 'Item',
    disabled = false,
    outOfStock = false,
    compact = false,
    className = '',
}) {
    const { addItem, mutating } = useCart();
    const navigate = useNavigate();

    const handleClick = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!variantId || disabled || outOfStock) return;
        const result = await addItem(variantId, quantity, productName);
        if (result?.requiresAuth) {
            navigate('/login');
        }
    };

    const isDisabled = disabled || outOfStock || !variantId || mutating;

    return (
        <button
            type="button"
            onClick={handleClick}
            disabled={isDisabled}
            className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium tracking-wide transition-colors ${
                compact ? 'px-3.5 py-2 text-xs' : 'px-6 py-3.5 text-sm'
            } ${
                outOfStock
                    ? 'bg-[#EAE8E2] text-[#777777] cursor-not-allowed'
                    : 'bg-[#171717] text-[#FFFFFF] hover:bg-[#2c2c2c] disabled:opacity-50'
            } ${className}`}
        >
            {mutating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
                <ShoppingBag className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
            )}
            <span>{outOfStock ? 'Out of Stock' : compact ? 'Add to Bag' : 'Add to Shopping Bag'}</span>
        </button>
    );
}
