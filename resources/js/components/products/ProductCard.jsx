import React from 'react';
import { Link } from 'react-router-dom';
import { getProductGallery, getProductPriceInfo } from '../../api/products';
import PriceDisplay from '../common/PriceDisplay';
import WishlistButton from '../common/WishlistButton';
import AddToCartButton from '../common/AddToCartButton';

export default function ProductCard({ product, badge = null }) {
    const gallery = getProductGallery(product);
    const primaryImage = gallery[0] || null;
    const secondaryImage = gallery[1] || null;

    const variants = Array.isArray(product?.variants) ? product.variants : [];
    const defaultVariant =
        variants.find((v) => Number(v.stock_quantity) > 0) || variants[0] || null;
    const allOutOfStock =
        variants.length > 0 && variants.every((v) => Number(v.stock_quantity) <= 0);

    const { price, compareAt, hasDiscount, discountPercent } = getProductPriceInfo(
        product,
        defaultVariant
    );

    const displayBadge =
        badge ||
        (hasDiscount ? `-${discountPercent}%` : null) ||
        (product?.attributes?.is_new ? 'New' : null);

    return (
        <article className="group bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl overflow-hidden flex flex-col transition-colors hover:border-[#171717]/40">
            <Link
                to={`/products/${product.slug}`}
                className="relative aspect-[4/5] bg-[#F7F7F5] overflow-hidden block"
            >
                {primaryImage ? (
                    <>
                        <img
                            src={primaryImage}
                            alt={product.name}
                            loading="lazy"
                            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
                                secondaryImage ? 'group-hover:opacity-0' : ''
                            }`}
                        />
                        {secondaryImage && (
                            <img
                                src={secondaryImage}
                                alt={`${product.name} alternate view`}
                                loading="lazy"
                                className="w-full h-full object-cover absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                            />
                        )}
                    </>
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-[#F7F7F5] to-[#EAE8E2]/40">
                        <span className="text-[11px] uppercase tracking-[0.2em] text-[#777777] mb-2">
                            {product?.category?.name || 'Collection'}
                        </span>
                        <span className="text-2xl font-light tracking-tight text-[#171717]/30 select-none">
                            {product?.name?.slice(0, 2)?.toUpperCase() || 'AT'}
                        </span>
                    </div>
                )}

                {displayBadge && (
                    <span className="absolute top-3 left-3 bg-[#FFFFFF]/95 border border-[#EAE8E2] rounded-lg px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-[#171717]">
                        {displayBadge}
                    </span>
                )}

                <div className="absolute top-3 right-3">
                    <WishlistButton product={product} />
                </div>

                {defaultVariant && (
                    <div className="absolute inset-x-3 bottom-3 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 hidden sm:block">
                        <AddToCartButton
                            variantId={defaultVariant.id}
                            productName={product.name}
                            outOfStock={allOutOfStock}
                            compact
                            className="w-full shadow-sm"
                        />
                    </div>
                )}
            </Link>

            <div className="p-4 flex flex-col flex-1 justify-between gap-2">
                <div>
                    {product?.category?.name && (
                        <Link
                            to={`/category/${product.category.slug}`}
                            className="text-[11px] uppercase tracking-wider text-[#777777] hover:text-[#A88965] transition-colors"
                        >
                            {product.category.name}
                        </Link>
                    )}
                    <h3 className="text-sm font-medium text-[#171717] mt-0.5 leading-snug">
                        <Link
                            to={`/products/${product.slug}`}
                            className="hover:text-[#A88965] transition-colors line-clamp-2"
                        >
                            {product.name}
                        </Link>
                    </h3>
                </div>

                <div className="pt-1 flex items-center justify-between gap-2">
                    <PriceDisplay
                        price={price}
                        compareAt={compareAt}
                        discountPercent={discountPercent}
                        size="sm"
                    />
                    {allOutOfStock && (
                        <span className="text-[11px] text-[#777777]">Sold out</span>
                    )}
                </div>
            </div>
        </article>
    );
}
