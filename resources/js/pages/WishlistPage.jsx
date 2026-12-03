import React from 'react';
import { Heart } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import ProductGrid from '../components/products/ProductGrid';
import EmptyState from '../components/common/EmptyState';

export default function WishlistPage() {
    const { items, clearWishlist } = useWishlist();

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            <div className="border-b border-[#EAE8E2] pb-6 mb-8 flex items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A88965] mb-2">
                        Saved Locally
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#171717]">
                        Wishlist ({items.length})
                    </h1>
                </div>
                {items.length > 0 && (
                    <button
                        type="button"
                        onClick={clearWishlist}
                        className="text-xs uppercase tracking-wider text-[#777777] hover:text-[#171717] transition-colors"
                    >
                        Clear All
                    </button>
                )}
            </div>

            {items.length === 0 ? (
                <EmptyState
                    icon={Heart}
                    title="Your wishlist is empty"
                    description="Save your favorite products across electronics, fashion, and home living to revisit them anytime."
                    actionLabel="Explore Products"
                    actionTo="/shop"
                />
            ) : (
                <ProductGrid products={items} />
            )}
        </div>
    );
}
