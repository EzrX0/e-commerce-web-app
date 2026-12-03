import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { getProducts } from '../api/products';
import { extractApiError } from '../api/client';
import ProductGrid from '../components/products/ProductGrid';
import FilterSidebar from '../components/products/FilterSidebar';
import SortDropdown from '../components/products/SortDropdown';
import SearchBar from '../components/layout/SearchBar';
import { ProductGridSkeleton } from '../components/common/LoadingSkeleton';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';

export default function ShopPage({ categories = [], forcedCategory = null, pageTitle = 'Shop All' }) {
    const [searchParams, setSearchParams] = useSearchParams();
    const categoryParam = forcedCategory || searchParams.get('category') || '';
    const searchParam = searchParams.get('search') || '';
    const pageParam = Number(searchParams.get('page') || 1);

    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [sortBy, setSortBy] = useState('featured');
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

    const [pagination, setPagination] = useState({ data: [], current_page: 1, last_page: 1, total: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchCatalog = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getProducts({
                category: categoryParam || undefined,
                search: searchParam || undefined,
                page: pageParam,
            });
            setPagination({
                data: Array.isArray(data?.data) ? data.data : [],
                current_page: data?.current_page || 1,
                last_page: data?.last_page || 1,
                total: data?.total ?? (Array.isArray(data?.data) ? data.data.length : 0),
            });
        } catch (err) {
            setError(extractApiError(err, 'Unable to load products.'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCatalog();
    }, [categoryParam, searchParam, pageParam]);

    const updateParam = (key, value) => {
        const next = new URLSearchParams(searchParams);
        if (value) {
            next.set(key, value);
        } else {
            next.delete(key);
        }
        if (key !== 'page') next.delete('page');
        setSearchParams(next);
    };

    const clearFilters = () => {
        setMinPrice('');
        setMaxPrice('');
        setSortBy('featured');
        setSearchParams({});
    };

    const filteredAndSorted = useMemo(() => {
        let list = [...pagination.data];

        const min = minPrice !== '' ? Number(minPrice) : null;
        const max = maxPrice !== '' ? Number(maxPrice) : null;

        if (min !== null && !Number.isNaN(min)) {
            list = list.filter((p) => Number(p.base_price) >= min);
        }
        if (max !== null && !Number.isNaN(max)) {
            list = list.filter((p) => Number(p.base_price) <= max);
        }

        if (sortBy === 'price_asc') {
            list.sort((a, b) => Number(a.base_price) - Number(b.base_price));
        } else if (sortBy === 'price_desc') {
            list.sort((a, b) => Number(b.base_price) - Number(a.base_price));
        } else if (sortBy === 'newest') {
            list.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
        }

        return list;
    }, [pagination.data, minPrice, maxPrice, sortBy]);

    const hasActiveFilters = Boolean(
        (!forcedCategory && categoryParam) || searchParam || minPrice || maxPrice
    );

    const activeCategoryObj = categories.find((c) => c.slug === categoryParam);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            {/* Header */}
            <div className="border-b border-[#EAE8E2] pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A88965] mb-2">
                        Catalog
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#171717]">
                        {activeCategoryObj ? activeCategoryObj.name : pageTitle}
                    </h1>
                </div>
                <div className="w-full md:w-80">
                    <SearchBar initialQuery={searchParam} />
                </div>
            </div>

            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-3 flex-wrap">
                    <button
                        type="button"
                        onClick={() => setMobileFiltersOpen((v) => !v)}
                        className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 bg-[#FFFFFF] border border-[#EAE8E2] text-sm text-[#171717]"
                    >
                        <SlidersHorizontal className="w-4 h-4" />
                        <span>Filters</span>
                    </button>

                    <p className="text-sm text-[#777777]">
                        Showing <span className="text-[#171717] font-medium">{filteredAndSorted.length}</span>{' '}
                        {pagination.total > filteredAndSorted.length ? `of ${pagination.total} ` : ''}
                        products
                    </p>

                    {/* Active filter indicators */}
                    {searchParam && (
                        <button
                            type="button"
                            onClick={() => updateParam('search', '')}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#FFFFFF] border border-[#EAE8E2] text-xs text-[#171717]"
                        >
                            <span>Search: &ldquo;{searchParam}&rdquo;</span>
                            <X className="w-3 h-3" />
                        </button>
                    )}
                    {!forcedCategory && categoryParam && (
                        <button
                            type="button"
                            onClick={() => updateParam('category', '')}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#FFFFFF] border border-[#EAE8E2] text-xs text-[#171717]"
                        >
                            <span>{activeCategoryObj?.name || categoryParam}</span>
                            <X className="w-3 h-3" />
                        </button>
                    )}
                </div>

                <SortDropdown value={sortBy} onChange={setSortBy} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Desktop Filter Sidebar */}
                {!forcedCategory && (
                    <div className="hidden lg:block lg:col-span-3">
                        <FilterSidebar
                            categories={categories}
                            selectedCategory={categoryParam}
                            onSelectCategory={(slug) => updateParam('category', slug)}
                            minPrice={minPrice}
                            maxPrice={maxPrice}
                            onMinPriceChange={setMinPrice}
                            onMaxPriceChange={setMaxPrice}
                            onClearFilters={clearFilters}
                            hasActiveFilters={hasActiveFilters}
                        />
                    </div>
                )}

                {/* Mobile Filters Drawer */}
                {mobileFiltersOpen && (
                    <div className="lg:hidden col-span-full bg-[#FFFFFF] border border-[#EAE8E2] p-5 mb-4">
                        <FilterSidebar
                            categories={forcedCategory ? [] : categories}
                            selectedCategory={categoryParam}
                            onSelectCategory={(slug) => {
                                updateParam('category', slug);
                                setMobileFiltersOpen(false);
                            }}
                            minPrice={minPrice}
                            maxPrice={maxPrice}
                            onMinPriceChange={setMinPrice}
                            onMaxPriceChange={setMaxPrice}
                            onClearFilters={clearFilters}
                            hasActiveFilters={hasActiveFilters}
                        />
                    </div>
                )}

                {/* Product Grid */}
                <div className={forcedCategory ? 'lg:col-span-12' : 'lg:col-span-9'}>
                    {loading ? (
                        <ProductGridSkeleton count={6} />
                    ) : error ? (
                        <ErrorState message={error} onRetry={fetchCatalog} />
                    ) : filteredAndSorted.length === 0 ? (
                        <EmptyState
                            title="No matching products"
                            description="Try adjusting your search or filter criteria."
                            actionLabel={hasActiveFilters ? 'Clear Filters' : 'Browse All'}
                            onAction={hasActiveFilters ? clearFilters : fetchCatalog}
                        />
                    ) : (
                        <>
                            <ProductGrid
                                products={filteredAndSorted}
                                columns={forcedCategory ? 4 : 3}
                            />

                            {/* Pagination */}
                            {pagination.last_page > 1 && (
                                <div className="mt-12 flex items-center justify-center gap-2">
                                    <button
                                        type="button"
                                        disabled={pagination.current_page <= 1}
                                        onClick={() =>
                                            updateParam('page', String(pagination.current_page - 1))
                                        }
                                        className="px-4 py-2 border border-[#EAE8E2] bg-[#FFFFFF] text-sm text-[#171717] disabled:opacity-40 hover:border-[#171717] transition-colors"
                                    >
                                        Previous
                                    </button>
                                    <span className="px-4 py-2 text-sm text-[#777777]">
                                        Page {pagination.current_page} of {pagination.last_page}
                                    </span>
                                    <button
                                        type="button"
                                        disabled={pagination.current_page >= pagination.last_page}
                                        onClick={() =>
                                            updateParam('page', String(pagination.current_page + 1))
                                        }
                                        className="px-4 py-2 border border-[#EAE8E2] bg-[#FFFFFF] text-sm text-[#171717] disabled:opacity-40 hover:border-[#171717] transition-colors"
                                    >
                                        Next
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
