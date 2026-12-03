import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function CategoryCard({ category, productCount = null }) {
    return (
        <Link
            to={`/category/${category.slug}`}
            className="group relative bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl p-6 sm:p-7 flex flex-col justify-between min-h-[168px] hover:border-[#171717] transition-colors"
        >
            <div className="flex items-start justify-between gap-4">
                <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#A88965]">
                    Category
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#777777] group-hover:text-[#171717] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>

            <div className="mt-8">
                <h3 className="text-lg font-medium tracking-tight text-[#171717] group-hover:text-[#A88965] transition-colors">
                    {category.name}
                </h3>
                {productCount !== null && (
                    <p className="text-xs text-[#777777] mt-1">
                        {productCount} {productCount === 1 ? 'item' : 'items'}
                    </p>
                )}
            </div>
        </Link>
    );
}
