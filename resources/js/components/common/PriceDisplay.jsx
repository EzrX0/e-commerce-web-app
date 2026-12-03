import React from 'react';
import { formatCurrency } from '../../api/products';

export default function PriceDisplay({
    price,
    compareAt = null,
    discountPercent = 0,
    size = 'md',
    className = '',
}) {
    const sizeClasses = {
        sm: 'text-sm',
        md: 'text-base',
        lg: 'text-2xl',
    };

    return (
        <div className={`flex items-baseline gap-2.5 flex-wrap ${className}`}>
            <span className={`font-medium text-[#171717] tracking-tight ${sizeClasses[size] || sizeClasses.md}`}>
                {formatCurrency(price)}
            </span>
            {compareAt && compareAt > price && (
                <>
                    <span className="text-sm text-[#777777] line-through">
                        {formatCurrency(compareAt)}
                    </span>
                    {discountPercent > 0 && (
                        <span className="text-xs font-medium text-[#A88965] tracking-wide">
                            Save {discountPercent}%
                        </span>
                    )}
                </>
            )}
        </div>
    );
}
