import React from 'react';
import { X } from 'lucide-react';

export default function FilterSidebar({
    categories = [],
    selectedCategory = '',
    onSelectCategory,
    minPrice = '',
    maxPrice = '',
    onMinPriceChange,
    onMaxPriceChange,
    onClearFilters,
    hasActiveFilters = false,
}) {
    return (
        <aside className="space-y-8">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAE8E2]">
                <h2 className="text-xs font-semibold uppercase tracking-widest text-[#171717]">
                    Filters
                </h2>
                {hasActiveFilters && (
                    <button
                        type="button"
                        onClick={onClearFilters}
                        className="inline-flex items-center gap-1 text-xs text-[#A88965] hover:text-[#171717] transition-colors"
                    >
                        <X className="w-3 h-3" />
                        Clear all
                    </button>
                )}
            </div>

            {/* Categories */}
            <div>
                <h3 className="text-xs font-semibold uppercase tracking-widest text-[#777777] mb-3">
                    Category
                </h3>
                <ul className="space-y-1.5">
                    <li>
                        <button
                            type="button"
                            onClick={() => onSelectCategory('')}
                            className={`w-full text-left py-1.5 text-sm transition-colors ${
                                !selectedCategory
                                    ? 'text-[#171717] font-medium'
                                    : 'text-[#777777] hover:text-[#171717]'
                            }`}
                        >
                            All Categories
                        </button>
                    </li>
                    {categories.map((cat) => {
                        const active = selectedCategory === cat.slug;
                        return (
                            <li key={cat.slug || cat.id}>
                                <button
                                    type="button"
                                    onClick={() => onSelectCategory(cat.slug)}
                                    className={`w-full text-left py-1.5 text-sm transition-colors ${
                                        active
                                            ? 'text-[#171717] font-medium'
                                            : 'text-[#777777] hover:text-[#171717]'
                                    }`}
                                >
                                    {cat.name}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </div>

            {/* Price Range */}
            <div>
                <h3 className="text-xs font-semibold uppercase tracking-widest text-[#777777] mb-3">
                    Price Range (USD)
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                    <div>
                        <label className="sr-only" htmlFor="min-price">
                            Minimum price
                        </label>
                        <input
                            id="min-price"
                            type="number"
                            min="0"
                            placeholder="Min"
                            value={minPrice}
                            onChange={(e) => onMinPriceChange(e.target.value)}
                            className="w-full bg-[#FFFFFF] border border-[#EAE8E2] px-3 py-2 text-sm text-[#171717] placeholder:text-[#777777] focus:outline-none focus:border-[#171717]"
                        />
                    </div>
                    <div>
                        <label className="sr-only" htmlFor="max-price">
                            Maximum price
                        </label>
                        <input
                            id="max-price"
                            type="number"
                            min="0"
                            placeholder="Max"
                            value={maxPrice}
                            onChange={(e) => onMaxPriceChange(e.target.value)}
                            className="w-full bg-[#FFFFFF] border border-[#EAE8E2] px-3 py-2 text-sm text-[#171717] placeholder:text-[#777777] focus:outline-none focus:border-[#171717]"
                        />
                    </div>
                </div>
            </div>
        </aside>
    );
}
