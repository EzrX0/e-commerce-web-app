import React from 'react';
import { Heart } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';

export default function WishlistButton({ product, variant = 'icon', className = '' }) {
    const { isWishlisted, toggleWishlist } = useWishlist();
    const active = isWishlisted(product?.id);

    const handleClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(product);
    };

    if (variant === 'full') {
        return (
            <button
                type="button"
                onClick={handleClick}
                aria-pressed={active}
                className={`inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border text-sm font-medium transition-colors ${
                    active
                        ? 'border-[#A88965] bg-[#A88965]/10 text-[#171717]'
                        : 'border-[#EAE8E2] bg-[#FFFFFF] text-[#171717] hover:border-[#171717]'
                } ${className}`}
            >
                <Heart className={`w-4 h-4 ${active ? 'fill-[#A88965] text-[#A88965]' : ''}`} />
                {active ? 'Saved to Wishlist' : 'Save to Wishlist'}
            </button>
        );
    }

    return (
        <button
            type="button"
            onClick={handleClick}
            aria-label={active ? 'Remove from wishlist' : 'Add to wishlist'}
            aria-pressed={active}
            className={`w-9 h-9 inline-flex items-center justify-center rounded-xl bg-[#FFFFFF]/90 backdrop-blur-sm border border-[#EAE8E2] text-[#171717] hover:border-[#171717] transition-colors ${className}`}
        >
            <Heart className={`w-4 h-4 ${active ? 'fill-[#A88965] text-[#A88965]' : ''}`} />
        </button>
    );
}
