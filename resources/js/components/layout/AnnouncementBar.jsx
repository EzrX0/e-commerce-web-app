import React, { useState } from 'react';
import { X } from 'lucide-react';

export default function AnnouncementBar() {
    const [dismissed, setDismissed] = useState(false);

    if (dismissed) return null;

    return (
        <div className="bg-[#171717] text-[#F7F7F5] text-xs tracking-wide py-2 px-4 relative">
            <div className="max-w-7xl mx-auto flex items-center justify-center text-center">
                <p className="font-normal">
                    Complimentary shipping on curated orders &nbsp;·&nbsp;{' '}
                    <span className="text-[#A88965]">New Season Essentials Now Available</span>
                </p>
            </div>
            <button
                type="button"
                onClick={() => setDismissed(true)}
                aria-label="Close announcement"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777777] hover:text-[#FFFFFF] p-1 transition-colors"
            >
                <X className="w-3.5 h-3.5" />
            </button>
        </div>
    );
}
