import React from 'react';

export default function StockBadge({ quantity }) {
    const qty = Number(quantity ?? 0);

    if (qty <= 0) {
        return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg border border-red-200 bg-red-50 text-red-700 text-[11px] font-medium uppercase tracking-wider whitespace-nowrap">
                Out of stock
            </span>
        );
    }

    if (qty <= 5) {
        return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg border border-[#A88965]/50 bg-[#A88965]/10 text-[#171717] text-[11px] font-medium uppercase tracking-wider whitespace-nowrap">
                Low ({qty})
            </span>
        );
    }

    return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg border border-[#EAE8E2] bg-[#F7F7F5] text-[#171717] text-[11px] font-medium uppercase tracking-wider whitespace-nowrap">
            In stock ({qty})
        </span>
    );
}
