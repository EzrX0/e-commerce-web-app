import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck, Sparkles, RefreshCw } from 'lucide-react';
import { getProducts } from '../api/products';
import { extractApiError } from '../api/client';
import ProductGrid from '../components/products/ProductGrid';
import CategoryCard from '../components/products/CategoryCard';
import { ProductGridSkeleton } from '../components/common/LoadingSkeleton';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';

export default function HomePage({ categories = [] }) {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadProducts = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await getProducts({ page: 1 });
            setProducts(Array.isArray(res?.data) ? res.data : []);
        } catch (err) {
            setError(extractApiError(err, 'Failed to load products from the catalog.'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    const featuredProducts = products.slice(0, 4);
    const trendingProducts = products.slice(4, 8).length > 0 ? products.slice(4, 8) : products.slice(0, 4);
    const newArrivals = [...products]
        .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
        .slice(0, 4);

    return (
        <div>
            {/* Editorial Hero Section */}
            <section className="bg-[#FFFFFF] border-b border-[#EAE8E2]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                        <div className="lg:col-span-7 space-y-6">
                            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A88965]">
                                Curated General Marketplace
                            </p>
                            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-[#171717] leading-[1.08]">
                                Elevate Your Everyday.
                            </h1>
                            <p className="text-base sm:text-lg text-[#777777] leading-relaxed max-w-xl">
                                Thoughtfully selected electronics, timeless fashion, architectural home
                                objects, and personal care essentials—crafted for modern living.
                            </p>
                            <div className="flex flex-wrap items-center gap-4 pt-2">
                                <Link
                                    to="/shop"
                                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#171717] text-[#FFFFFF] text-sm font-medium tracking-wide hover:bg-[#2c2c2c] transition-colors"
                                >
                                    <span>Explore Collection</span>
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                                <Link
                                    to="/shop"
                                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl border border-[#EAE8E2] bg-[#FFFFFF] text-[#171717] text-sm font-medium tracking-wide hover:border-[#171717] transition-colors"
                                >
                                    Discover Products
                                </Link>
                            </div>
                        </div>

                        <div className="lg:col-span-5">
                            <div className="aspect-[4/5] bg-[#F7F7F5] border border-[#EAE8E2] rounded-2xl p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
                                <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-[#777777]">
                                    <span>Edition 2026</span>
                                    <span className="text-[#A88965]">Multi-Category</span>
                                </div>
                                <div className="my-auto py-8 border-y border-[#EAE8E2]/80">
                                    <p className="text-xs uppercase tracking-widest text-[#777777] mb-3">
                                        Departments
                                    </p>
                                    <ul className="space-y-2.5 text-lg font-normal text-[#171717]">
                                        <li>Electronics &amp; Gadgets</li>
                                        <li>Fashion &amp; Accessories</li>
                                        <li>Home &amp; Living</li>
                                        <li>Beauty &amp; Personal Care</li>
                                        <li>Lifestyle Essentials</li>
                                    </ul>
                                </div>
                                <div className="flex items-center justify-between text-xs text-[#777777]">
                                    <span>Designed for longevity</span>
                                    <Link
                                        to="/about"
                                        className="text-[#171717] underline underline-offset-4 hover:text-[#A88965]"
                                    >
                                        Read Our Story
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Category Discovery */}
            {categories.length > 0 && (
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                    <div className="flex items-end justify-between mb-8 gap-4">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A88965] mb-2">
                                Departments
                            </p>
                            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#171717]">
                                Shop by Category
                            </h2>
                        </div>
                        <Link
                            to="/shop"
                            className="text-sm font-medium text-[#171717] hover:text-[#A88965] inline-flex items-center gap-1.5 transition-colors"
                        >
                            <span>View All</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {categories.slice(0, 8).map((cat) => (
                            <CategoryCard key={cat.slug || cat.id} category={cat} />
                        ))}
                    </div>
                </section>
            )}

            {/* Featured Products */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
                <div className="flex items-end justify-between mb-8 gap-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A88965] mb-2">
                            Curated Selection
                        </p>
                        <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#171717]">
                            Featured Products
                        </h2>
                    </div>
                    <Link
                        to="/shop"
                        className="text-sm font-medium text-[#171717] hover:text-[#A88965] inline-flex items-center gap-1.5 transition-colors"
                    >
                        <span>Shop All</span>
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

                {loading ? (
                    <ProductGridSkeleton count={4} />
                ) : error ? (
                    <ErrorState message={error} onRetry={loadProducts} />
                ) : featuredProducts.length === 0 ? (
                    <EmptyState
                        title="No products in catalog yet"
                        description="Once products are added to the backend database, they will appear here automatically."
                        actionLabel="Refresh Catalog"
                        onAction={loadProducts}
                    />
                ) : (
                    <ProductGrid products={featuredProducts} />
                )}
            </section>

            {/* Editorial Promotional Banner */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="bg-[#171717] text-[#FFFFFF] rounded-2xl p-8 sm:p-14 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-8 space-y-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A88965]">
                            Seasonal Edit
                        </p>
                        <h2 className="text-2xl sm:text-4xl font-medium tracking-tight leading-tight">
                            Considered design across technology, wardrobe, and space.
                        </h2>
                        <p className="text-sm sm:text-base text-[#EAE8E2]/75 max-w-xl leading-relaxed">
                            Every piece in our marketplace is vetted for material integrity,
                            functional clarity, and enduring value.
                        </p>
                    </div>
                    <div className="lg:col-span-4 lg:text-right">
                        <Link
                            to="/shop"
                            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#FFFFFF] text-[#171717] text-sm font-medium tracking-wide hover:bg-[#F7F7F5] transition-colors"
                        >
                            <span>Browse the Edit</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Trending & New Arrivals */}
            {!loading && !error && products.length > 0 && (
                <>
                    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
                        <div className="flex items-end justify-between mb-8 gap-4">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A88965] mb-2">
                                    In Demand
                                </p>
                                <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#171717]">
                                    Trending Now
                                </h2>
                            </div>
                        </div>
                        <ProductGrid products={trendingProducts} />
                    </section>

                    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
                        <div className="flex items-end justify-between mb-8 gap-4">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A88965] mb-2">
                                    Just Landed
                                </p>
                                <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#171717]">
                                    New Arrivals
                                </h2>
                            </div>
                        </div>
                        <ProductGrid
                            products={newArrivals}
                            badgeResolver={() => 'New Arrival'}
                        />
                    </section>
                </>
            )}

            {/* Brand Value Propositions */}
            <section className="border-t border-[#EAE8E2] bg-[#FFFFFF] mt-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        <div className="space-y-2.5">
                            <Sparkles className="w-5 h-5 text-[#A88965]" />
                            <h3 className="text-sm font-semibold text-[#171717]">Curated Quality</h3>
                            <p className="text-sm text-[#777777] leading-relaxed">
                                Verified goods across electronics, home, fashion, and lifestyle.
                            </p>
                        </div>
                        <div className="space-y-2.5">
                            <ShieldCheck className="w-5 h-5 text-[#A88965]" />
                            <h3 className="text-sm font-semibold text-[#171717]">Secure Checkout</h3>
                            <p className="text-sm text-[#777777] leading-relaxed">
                                Protected payments powered by Stripe and encrypted sessions.
                            </p>
                        </div>
                        <div className="space-y-2.5">
                            <Truck className="w-5 h-5 text-[#A88965]" />
                            <h3 className="text-sm font-semibold text-[#171717]">Reliable Delivery</h3>
                            <p className="text-sm text-[#777777] leading-relaxed">
                                Transparent order tracking from confirmation to doorstep.
                            </p>
                        </div>
                        <div className="space-y-2.5">
                            <RefreshCw className="w-5 h-5 text-[#A88965]" />
                            <h3 className="text-sm font-semibold text-[#171717]">Effortless Returns</h3>
                            <p className="text-sm text-[#777777] leading-relaxed">
                                Dedicated customer support for seamless exchanges and care.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
