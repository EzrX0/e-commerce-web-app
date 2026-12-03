import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function ErrorState({
    title = 'Unable to load content',
    message = 'An unexpected error occurred while communicating with the server.',
    onRetry,
}) {
    return (
        <div className="bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl px-6 py-12 text-center max-w-xl mx-auto">
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#EAE8E2] bg-[#F7F7F5] text-[#A88965] mb-4">
                <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="text-base font-medium text-[#171717] mb-1.5">{title}</h3>
            <p className="text-sm text-[#777777] leading-relaxed mb-5">{message}</p>
            {onRetry && (
                <button
                    type="button"
                    onClick={onRetry}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#171717] text-[#171717] text-sm font-medium hover:bg-[#171717] hover:text-[#FFFFFF] transition-colors"
                >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Try Again
                </button>
            )}
        </div>
    );
}
