import React, { useEffect, useState } from 'react';

export default function ProductGallery({ images = [], productName = 'Product', categoryName = '' }) {
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        setActiveIndex(0);
    }, [productName, images]);

    const activeImage = images[activeIndex] || null;

    return (
        <div className="space-y-4">
            <div className="aspect-[4/5] bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl overflow-hidden flex items-center justify-center">
                {activeImage ? (
                    <img
                        src={activeImage}
                        alt={`${productName} view ${activeIndex + 1}`}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center bg-gradient-to-b from-[#F7F7F5] to-[#EAE8E2]/40">
                        <span className="text-xs uppercase tracking-[0.22em] text-[#777777] mb-3">
                            {categoryName || 'ATELIER'}
                        </span>
                        <span className="text-4xl font-light tracking-tight text-[#171717]/25 select-none">
                            {productName.slice(0, 2).toUpperCase()}
                        </span>
                        <p className="text-xs text-[#777777] mt-4">
                            No product imagery provided by catalog
                        </p>
                    </div>
                )}
            </div>

            {images.length > 1 && (
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                    {images.map((img, idx) => (
                        <button
                            key={`${img}-${idx}`}
                            type="button"
                            onClick={() => setActiveIndex(idx)}
                            aria-label={`View image ${idx + 1}`}
                            className={`aspect-square bg-[#FFFFFF] border rounded-xl overflow-hidden transition-colors ${
                                idx === activeIndex
                                    ? 'border-[#171717]'
                                    : 'border-[#EAE8E2] hover:border-[#777777]'
                            }`}
                        >
                            <img
                                src={img}
                                alt={`${productName} thumbnail ${idx + 1}`}
                                className="w-full h-full object-cover"
                            />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
