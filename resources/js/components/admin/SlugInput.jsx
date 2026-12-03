import React, { useEffect, useState } from 'react';

export function slugify(text) {
    return String(text || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
}

export default function SlugInput({
    id = 'product-slug',
    value,
    sourceValue = '',
    autoSyncDefault = true,
    onChange,
    error = '',
}) {
    const [manual, setManual] = useState(!autoSyncDefault);

    useEffect(() => {
        if (!manual && sourceValue !== undefined) {
            onChange(slugify(sourceValue));
        }
    }, [sourceValue, manual]);

    return (
        <div>
            <div className="flex items-center justify-between mb-1.5">
                <label
                    htmlFor={id}
                    className="block text-xs uppercase tracking-wider text-[#777777]"
                >
                    Slug *
                </label>
                {manual && (
                    <button
                        type="button"
                        onClick={() => {
                            setManual(false);
                            onChange(slugify(sourceValue));
                        }}
                        className="text-[11px] text-[#A88965] hover:text-[#171717]"
                    >
                        Sync from name
                    </button>
                )}
            </div>
            <input
                id={id}
                type="text"
                required
                value={value}
                onChange={(e) => {
                    setManual(true);
                    onChange(slugify(e.target.value));
                }}
                className={`w-full bg-[#FFFFFF] border px-3.5 py-2.5 text-sm text-[#171717] focus:outline-none ${
                    error ? 'border-red-500' : 'border-[#EAE8E2] focus:border-[#171717]'
                }`}
            />
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </div>
    );
}
