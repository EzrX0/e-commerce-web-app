import React from 'react';
import { Link } from 'react-router-dom';
import { PackageOpen } from 'lucide-react';

export default function EmptyState({
    icon: Icon = PackageOpen,
    title = 'Nothing here yet',
    description = 'We could not find any items matching your criteria.',
    actionLabel,
    actionTo,
    onAction,
}) {
    return (
        <div className="bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl px-6 py-16 text-center max-w-xl mx-auto">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl border border-[#EAE8E2] bg-[#F7F7F5] text-[#777777] mb-5">
                <Icon className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-medium tracking-tight text-[#171717] mb-2">{title}</h3>
            <p className="text-sm text-[#777777] leading-relaxed mb-6">{description}</p>
            {actionLabel && actionTo && (
                <Link
                    to={actionTo}
                    className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-[#171717] text-[#FFFFFF] text-sm font-medium tracking-wide hover:bg-[#2c2c2c] transition-colors"
                >
                    {actionLabel}
                </Link>
            )}
            {actionLabel && onAction && !actionTo && (
                <button
                    type="button"
                    onClick={onAction}
                    className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-[#171717] text-[#FFFFFF] text-sm font-medium tracking-wide hover:bg-[#2c2c2c] transition-colors"
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
}
