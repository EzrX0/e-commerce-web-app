import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';

export default function SearchBar({ initialQuery = '', onClose, autoFocus = false }) {
    const [query, setQuery] = useState(initialQuery);
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();
        const trimmed = query.trim();
        if (trimmed) {
            navigate(`/shop?search=${encodeURIComponent(trimmed)}`);
        } else {
            navigate('/shop');
        }
        if (onClose) onClose();
    };

    return (
        <form onSubmit={handleSubmit} className="relative w-full">
            <Search className="w-4 h-4 text-[#777777] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search electronics, fashion, home, beauty..."
                autoFocus={autoFocus}
                className="w-full bg-[#F7F7F5] border border-[#EAE8E2] pl-10 pr-10 py-2.5 text-sm text-[#171717] placeholder:text-[#777777] focus:outline-none focus:border-[#171717] transition-colors"
            />
            {query && (
                <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777777] hover:text-[#171717]"
                >
                    <X className="w-4 h-4" />
                </button>
            )}
        </form>
    );
}
