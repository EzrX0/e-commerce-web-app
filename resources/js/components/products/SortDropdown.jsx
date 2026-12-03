import React from 'react';

export default function SortDropdown({ value, onChange }) {
    return (
        <div className="inline-flex items-center gap-2">
            <label htmlFor="sort-select" className="text-xs uppercase tracking-wider text-[#777777]">
                Sort
            </label>
            <select
                id="sort-select"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="bg-[#FFFFFF] border border-[#EAE8E2] px-3 py-2 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
            >
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
            </select>
        </div>
    );
}
