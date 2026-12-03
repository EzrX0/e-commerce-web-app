import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import ShopPage from './ShopPage';

export default function CategoryPage({ categories = [] }) {
    const { slug } = useParams();
    const category = categories.find((c) => c.slug === slug);

    return (
        <div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
                <Link
                    to="/shop"
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#777777] hover:text-[#171717] transition-colors"
                >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Back to Shop
                </Link>
            </div>
            <ShopPage
                categories={categories}
                forcedCategory={slug}
                pageTitle={category?.name || slug?.replace(/-/g, ' ')}
            />
        </div>
    );
}
