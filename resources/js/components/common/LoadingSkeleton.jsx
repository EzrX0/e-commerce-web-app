import React from 'react';

export function ProductCardSkeleton() {
    return (
        <div className="bg-[#FFFFFF] border border-[#EAE8E2] animate-pulse">
            <div className="aspect-[4/5] bg-[#EAE8E2]/50" />
            <div className="p-4 space-y-2.5">
                <div className="h-3 w-1/3 bg-[#EAE8E2]/70" />
                <div className="h-4 w-3/4 bg-[#EAE8E2]/80" />
                <div className="h-4 w-1/4 bg-[#EAE8E2]/60" />
            </div>
        </div>
    );
}

export function ProductGridSkeleton({ count = 8 }) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: count }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
            ))}
        </div>
    );
}

export default function LoadingSkeleton({ lines = 3, className = '' }) {
    return (
        <div className={`space-y-3 animate-pulse ${className}`}>
            {Array.from({ length: lines }).map((_, idx) => (
                <div
                    key={idx}
                    className={`h-4 bg-[#EAE8E2]/70 ${idx === lines - 1 ? 'w-2/3' : 'w-full'}`}
                />
            ))}
        </div>
    );
}
