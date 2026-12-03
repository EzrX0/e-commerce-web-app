import React from 'react';
import ProductCard from './ProductCard';

export default function ProductGrid({ products = [], columns = 4, badgeResolver = null }) {
    const gridCols =
        columns === 3
            ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
            : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

    return (
        <div className={`grid ${gridCols} gap-6`}>
            {products.map((product) => (
                <ProductCard
                    key={product.id}
                    product={product}
                    badge={badgeResolver ? badgeResolver(product) : null}
                />
            ))}
        </div>
    );
}
