import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, CheckCircle2, AlertCircle, Truck } from 'lucide-react';
import {
    getProductBySlug,
    getProductGallery,
    getProductPriceInfo,
    getProducts,
} from '../api/products';
import { extractApiError } from '../api/client';
import ProductGallery from '../components/products/ProductGallery';
import ProductGrid from '../components/products/ProductGrid';
import PriceDisplay from '../components/common/PriceDisplay';
import QuantitySelector from '../components/common/QuantitySelector';
import AddToCartButton from '../components/common/AddToCartButton';
import WishlistButton from '../components/common/WishlistButton';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import ErrorState from '../components/common/ErrorState';

const RECENTLY_VIEWED_KEY = 'atelier_recently_viewed';
const DISPLAY_ATTR_EXCLUDE = new Set([
    'image',
    'images',
    'image_url',
    'compare_at_price',
    'original_price',
    'is_new',
]);

export default function ProductDetailPage() {
    const { slug } = useParams();
    const [product, setProduct] = useState(null);
    const [selectedVariantId, setSelectedVariantId] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [recentlyViewed, setRecentlyViewed] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadProduct = async () => {
        setLoading(true);
        setError(null);
        try {
            const { product: found } = await getProductBySlug(slug);
            setProduct(found);
            const variants = Array.isArray(found?.variants) ? found.variants : [];
            const firstAvailable =
                variants.find((v) => Number(v.stock_quantity) > 0) || variants[0] || null;
            setSelectedVariantId(firstAvailable?.id ?? null);
            setQuantity(1);

            // Track recently viewed locally
            try {
                const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
                const prev = raw ? JSON.parse(raw) : [];
                const updated = [found, ...prev.filter((p) => p.id !== found.id)].slice(0, 5);
                localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated));
                setRecentlyViewed(updated.filter((p) => p.id !== found.id).slice(0, 4));
            } catch {
                // ignore localStorage errors
            }

            // Load related products in the same category
            if (found?.category?.slug) {
                try {
                    const rel = await getProducts({ category: found.category.slug, page: 1 });
                    const list = Array.isArray(rel?.data) ? rel.data : [];
                    setRelatedProducts(list.filter((p) => p.id !== found.id).slice(0, 4));
                } catch {
                    setRelatedProducts([]);
                }
            } else {
                setRelatedProducts([]);
            }
        } catch (err) {
            setError(extractApiError(err, 'Unable to load product details.'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProduct();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [slug]);

    const variants = useMemo(
        () => (Array.isArray(product?.variants) ? product.variants : []),
        [product]
    );

    const selectedVariant = useMemo(
        () => variants.find((v) => v.id === selectedVariantId) || variants[0] || null,
        [variants, selectedVariantId]
    );

    const specifications = useMemo(() => {
        const attrs = product?.attributes;
        if (!attrs || typeof attrs !== 'object') return [];
        return Object.entries(attrs).filter(
            ([key, val]) => !DISPLAY_ATTR_EXCLUDE.has(key) && val !== null && val !== ''
        );
    }, [product]);

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12">
                <div className="lg:col-span-6 aspect-[4/5] bg-[#EAE8E2]/50 animate-pulse" />
                <div className="lg:col-span-6 pt-4">
                    <LoadingSkeleton lines={6} />
                </div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <ErrorState
                    title="Product unavailable"
                    message={error || 'This product could not be found.'}
                    onRetry={loadProduct}
                />
            </div>
        );
    }

    const gallery = getProductGallery(product);
    const { price, compareAt, discountPercent } = getProductPriceInfo(product, selectedVariant);
    const stock = Number(selectedVariant?.stock_quantity ?? 0);
    const outOfStock = !selectedVariant || stock <= 0;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#777777] mb-8">
                <Link to="/" className="hover:text-[#171717]">
                    Home
                </Link>
                <ChevronRight className="w-3.5 h-3.5" />
                <Link to="/shop" className="hover:text-[#171717]">
                    Shop
                </Link>
                {product.category && (
                    <>
                        <ChevronRight className="w-3.5 h-3.5" />
                        <Link
                            to={`/category/${product.category.slug}`}
                            className="hover:text-[#171717]"
                        >
                            {product.category.name}
                        </Link>
                    </>
                )}
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-[#171717] truncate">{product.name}</span>
            </nav>

            {/* Main Product Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                <div className="lg:col-span-6">
                    <ProductGallery
                        images={gallery}
                        productName={product.name}
                        categoryName={product.category?.name}
                    />
                </div>

                <div className="lg:col-span-6 space-y-6">
                    <div>
                        {product.category && (
                            <Link
                                to={`/category/${product.category.slug}`}
                                className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A88965]"
                            >
                                {product.category.name}
                            </Link>
                        )}
                        <h1 className="text-2xl sm:text-4xl font-medium tracking-tight text-[#171717] mt-2">
                            {product.name}
                        </h1>
                        <div className="mt-4">
                            <PriceDisplay
                                price={price}
                                compareAt={compareAt}
                                discountPercent={discountPercent}
                                size="lg"
                            />
                        </div>
                    </div>

                    {product.description && (
                        <p className="text-sm sm:text-base text-[#777777] leading-relaxed border-t border-[#EAE8E2] pt-5">
                            {product.description}
                        </p>
                    )}

                    {/* Dynamic Variants */}
                    {variants.length > 0 && (
                        <div className="space-y-3 border-t border-[#EAE8E2] pt-5">
                            <div className="flex items-center justify-between text-xs uppercase tracking-wider">
                                <span className="font-semibold text-[#171717]">Select Option</span>
                                {selectedVariant?.sku && (
                                    <span className="text-[#777777]">SKU: {selectedVariant.sku}</span>
                                )}
                            </div>
                            <div className="flex flex-wrap gap-2.5">
                                {variants.map((variant) => {
                                    const active = variant.id === selectedVariant?.id;
                                    const attrs = variant.variant_attributes
                                        ? Object.entries(variant.variant_attributes)
                                              .map(([k, v]) => `${k}: ${v}`)
                                              .join(' / ')
                                        : variant.sku;
                                    const variantOos = Number(variant.stock_quantity) <= 0;

                                    return (
                                        <button
                                            key={variant.id}
                                            type="button"
                                            onClick={() => {
                                                setSelectedVariantId(variant.id);
                                                setQuantity(1);
                                            }}
                                            className={`px-4 py-2.5 rounded-xl text-sm border transition-colors ${
                                                active
                                                    ? 'border-[#171717] bg-[#171717] text-[#FFFFFF]'
                                                    : 'border-[#EAE8E2] bg-[#FFFFFF] text-[#171717] hover:border-[#171717]'
                                            } ${variantOos ? 'opacity-50' : ''}`}
                                        >
                                            {attrs}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Stock Status */}
                    <div className="flex items-center gap-2 text-sm">
                        {outOfStock ? (
                            <>
                                <AlertCircle className="w-4 h-4 text-red-600" />
                                <span className="text-red-600 font-medium">Currently out of stock</span>
                            </>
                        ) : (
                            <>
                                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                                <span className="text-[#171717]">
                                    In stock ({stock} available)
                                </span>
                            </>
                        )}
                    </div>

                    {/* Quantity + Actions */}
                    <div className="space-y-3 pt-2">
                        <div className="flex flex-wrap items-center gap-4">
                            <QuantitySelector
                                value={quantity}
                                max={Math.max(1, stock)}
                                disabled={outOfStock}
                                onChange={setQuantity}
                            />
                            <AddToCartButton
                                variantId={selectedVariant?.id}
                                quantity={quantity}
                                productName={product.name}
                                outOfStock={outOfStock}
                                className="flex-1 min-w-[200px]"
                            />
                        </div>
                        <WishlistButton product={product} variant="full" className="w-full" />
                    </div>

                    {/* Delivery info */}
                    <div className="bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl p-4 flex items-start gap-3 text-xs text-[#777777]">
                        <Truck className="w-4 h-4 text-[#A88965] shrink-0 mt-0.5" />
                        <p className="leading-relaxed">
                            Dispatched with care. Standard shipping and tax are calculated during
                            checkout based on your delivery address.
                        </p>
                    </div>
                </div>
            </div>

            {/* Specifications */}
            {specifications.length > 0 && (
                <section className="mt-16 pt-12 border-t border-[#EAE8E2]">
                    <h2 className="text-lg font-medium tracking-tight text-[#171717] mb-6">
                        Product Specifications
                    </h2>
                    <div className="bg-[#FFFFFF] border border-[#EAE8E2] divide-y divide-[#EAE8E2]">
                        {specifications.map(([key, value]) => (
                            <div
                                key={key}
                                className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-6 py-4 text-sm"
                            >
                                <dt className="font-medium text-[#777777] capitalize">
                                    {key.replace(/_/g, ' ')}
                                </dt>
                                <dd className="sm:col-span-2 text-[#171717]">
                                    {typeof value === 'object'
                                        ? JSON.stringify(value)
                                        : String(value)}
                                </dd>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Related Products */}
            {relatedProducts.length > 0 && (
                <section className="mt-16 pt-12 border-t border-[#EAE8E2]">
                    <h2 className="text-xl font-medium tracking-tight text-[#171717] mb-6">
                        Related Products
                    </h2>
                    <ProductGrid products={relatedProducts} />
                </section>
            )}

            {/* Recently Viewed */}
            {recentlyViewed.length > 0 && (
                <section className="mt-16 pt-12 border-t border-[#EAE8E2]">
                    <h2 className="text-xl font-medium tracking-tight text-[#171717] mb-6">
                        Recently Viewed
                    </h2>
                    <ProductGrid products={recentlyViewed} />
                </section>
            )}
        </div>
    );
}
