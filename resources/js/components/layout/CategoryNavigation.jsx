import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function CategoryNavigation({ categories = [], onSelect }) {
    if (!categories || categories.length === 0) {
        return (
            <div className="px-4 py-3 text-xs text-[#777777]">
                Browse all products in the{' '}
                <Link to="/shop" onClick={onSelect} className="underline text-[#171717]">
                    Shop
                </Link>
                .
            </div>
        );
    }

    return (
        <ul className="divide-y divide-[#EAE8E2]">
            {categories.map((cat) => (
                <li key={cat.slug || cat.id}>
                    <Link
                        to={`/category/${cat.slug}`}
                        onClick={onSelect}
                        className="flex items-center justify-between px-4 py-2.5 text-sm text-[#171717] hover:bg-[#F7F7F5] transition-colors"
                    >
                        <span>{cat.name}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#777777]" />
                    </Link>
                </li>
            ))}
        </ul>
    );
}
