import React from 'react';
import { Minus, Plus } from 'lucide-react';

export default function QuantitySelector({
    value,
    min = 1,
    max = 99,
    disabled = false,
    onChange,
    size = 'md',
}) {
    const btnSize = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
    const textSize = size === 'sm' ? 'w-9 text-xs' : 'w-11 text-sm';

    return (
        <div className="inline-flex items-center rounded-xl overflow-hidden border border-[#EAE8E2] bg-[#FFFFFF]">
            <button
                type="button"
                onClick={() => onChange(Math.max(min, value - 1))}
                disabled={disabled || value <= min}
                aria-label="Decrease quantity"
                className={`${btnSize} inline-flex items-center justify-center text-[#171717] hover:bg-[#F7F7F5] disabled:opacity-40 disabled:cursor-not-allowed transition-colors`}
            >
                <Minus className="w-3.5 h-3.5" />
            </button>
            <span
                className={`${textSize} text-center font-medium text-[#171717] select-none`}
                aria-live="polite"
            >
                {value}
            </span>
            <button
                type="button"
                onClick={() => onChange(Math.min(max, value + 1))}
                disabled={disabled || value >= max}
                aria-label="Increase quantity"
                className={`${btnSize} inline-flex items-center justify-center text-[#171717] hover:bg-[#F7F7F5] disabled:opacity-40 disabled:cursor-not-allowed transition-colors`}
            >
                <Plus className="w-3.5 h-3.5" />
            </button>
        </div>
    );
}
