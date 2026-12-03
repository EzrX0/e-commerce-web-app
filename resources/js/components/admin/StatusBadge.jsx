import React from 'react';

const ORDER_STATUS_STYLES = {
    pending: 'border-[#EAE8E2] bg-[#F7F7F5] text-[#777777]',
    paid: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    processing: 'border-[#A88965]/40 bg-[#A88965]/10 text-[#171717]',
    shipped: 'border-sky-200 bg-sky-50 text-sky-800',
    delivered: 'border-emerald-300 bg-emerald-100/70 text-emerald-900',
    cancelled: 'border-red-200 bg-red-50 text-red-700',
};

const PAYMENT_STATUS_STYLES = {
    pending: 'border-[#EAE8E2] bg-[#F7F7F5] text-[#777777]',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
};

export default function StatusBadge({ status, kind = 'order' }) {
    const normalized = String(status || '').toLowerCase();
    const map = kind === 'payment' ? PAYMENT_STATUS_STYLES : ORDER_STATUS_STYLES;
    const style = map[normalized] || 'border-[#EAE8E2] bg-[#F7F7F5] text-[#777777]';

    return (
        <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border text-[11px] font-medium uppercase tracking-wider whitespace-nowrap ${style}`}
        >
            {status || 'unknown'}
        </span>
    );
}
