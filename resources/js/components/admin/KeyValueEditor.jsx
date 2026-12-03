import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

export function objectToRows(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return [];
    return Object.entries(obj).map(([key, value]) => ({
        key,
        value: typeof value === 'object' ? JSON.stringify(value) : String(value ?? ''),
    }));
}

export function rowsToObject(rows) {
    const out = {};
    rows.forEach(({ key, value }) => {
        const trimmed = key.trim();
        if (trimmed) {
            out[trimmed] = value;
        }
    });
    return out;
}

export function findDuplicateKeys(rows) {
    const counts = {};
    rows.forEach((r) => {
        const k = r.key.trim();
        if (k) counts[k] = (counts[k] || 0) + 1;
    });
    return new Set(Object.keys(counts).filter((k) => counts[k] > 1));
}

export default function KeyValueEditor({
    rows = [],
    onChange,
    keyPlaceholder = 'Attribute (e.g. color)',
    valuePlaceholder = 'Value (e.g. Matte Black)',
    addLabel = 'Add Attribute',
}) {
    const duplicates = findDuplicateKeys(rows);

    const handleRowChange = (index, field, val) => {
        const next = rows.map((row, idx) => (idx === index ? { ...row, [field]: val } : row));
        onChange(next);
    };

    const handleAdd = () => {
        onChange([...rows, { key: '', value: '' }]);
    };

    const handleRemove = (index) => {
        onChange(rows.filter((_, idx) => idx !== index));
    };

    return (
        <div className="space-y-2.5">
            {rows.length === 0 ? (
                <p className="text-xs text-[#777777]">No attributes added.</p>
            ) : (
                <div className="space-y-2">
                    {rows.map((row, idx) => {
                        const isDup = row.key.trim() && duplicates.has(row.key.trim());
                        return (
                            <div key={idx} className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        value={row.key}
                                        onChange={(e) => handleRowChange(idx, 'key', e.target.value)}
                                        placeholder={keyPlaceholder}
                                        aria-label="Attribute key"
                                        className={`flex-1 min-w-0 bg-[#FFFFFF] border px-3 py-2 text-sm text-[#171717] focus:outline-none ${
                                            isDup
                                                ? 'border-red-500'
                                                : 'border-[#EAE8E2] focus:border-[#171717]'
                                        }`}
                                    />
                                    <input
                                        type="text"
                                        value={row.value}
                                        onChange={(e) => handleRowChange(idx, 'value', e.target.value)}
                                        placeholder={valuePlaceholder}
                                        aria-label="Attribute value"
                                        className="flex-1 min-w-0 bg-[#FFFFFF] border border-[#EAE8E2] px-3 py-2 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleRemove(idx)}
                                        aria-label="Remove attribute row"
                                        className="p-2 border border-[#EAE8E2] bg-[#FFFFFF] text-[#777777] hover:text-red-600 hover:border-red-300 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                                {isDup && (
                                    <p className="text-xs text-red-600">
                                        Duplicate key &ldquo;{row.key.trim()}&rdquo;
                                    </p>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            <button
                type="button"
                onClick={handleAdd}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#EAE8E2] bg-[#FFFFFF] text-xs font-medium text-[#171717] hover:border-[#171717] transition-colors"
            >
                <Plus className="w-3.5 h-3.5" />
                <span>{addLabel}</span>
            </button>
        </div>
    );
}
