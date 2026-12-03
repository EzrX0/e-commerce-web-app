import React, { useEffect, useRef } from 'react';
import { Loader2, AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({
    isOpen,
    title = 'Confirm Action',
    message = 'Are you sure you want to continue?',
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    destructive = false,
    loading = false,
    onConfirm,
    onCancel,
}) {
    const dialogRef = useRef(null);
    const cancelBtnRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return;

        const prevFocused = document.activeElement;
        cancelBtnRef.current?.focus();

        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && !loading) {
                e.preventDefault();
                onCancel();
                return;
            }
            if (e.key === 'Tab' && dialogRef.current) {
                const focusables = dialogRef.current.querySelectorAll(
                    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
                );
                if (focusables.length === 0) return;
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            if (prevFocused && typeof prevFocused.focus === 'function') {
                prevFocused.focus();
            }
        };
    }, [isOpen, loading, onCancel]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="fixed inset-0 bg-[#171717]/40 backdrop-blur-[2px]"
                onClick={() => !loading && onCancel()}
                aria-hidden="true"
            />
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="confirm-dialog-title"
                aria-describedby="confirm-dialog-desc"
                className="relative z-10 w-full max-w-md bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl p-6 sm:p-7"
            >
                <div className="flex items-start gap-3.5">
                    {destructive && (
                        <div className="w-9 h-9 rounded-xl border border-red-200 bg-red-50 text-red-700 flex items-center justify-center shrink-0">
                            <AlertTriangle className="w-4 h-4" />
                        </div>
                    )}
                    <div className="space-y-2 flex-1">
                        <h2
                            id="confirm-dialog-title"
                            className="text-base font-medium text-[#171717]"
                        >
                            {title}
                        </h2>
                        <p
                            id="confirm-dialog-desc"
                            className="text-sm text-[#777777] leading-relaxed"
                        >
                            {message}
                        </p>
                    </div>
                </div>

                <div className="mt-6 flex items-center justify-end gap-3">
                    <button
                        ref={cancelBtnRef}
                        type="button"
                        disabled={loading}
                        onClick={onCancel}
                        className="px-4 py-2 rounded-xl border border-[#EAE8E2] bg-[#FFFFFF] text-sm text-[#171717] hover:border-[#171717] transition-colors disabled:opacity-50"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        disabled={loading}
                        onClick={onConfirm}
                        className={`px-4 py-2 rounded-xl text-sm font-medium text-[#FFFFFF] inline-flex items-center gap-2 transition-colors disabled:opacity-50 ${
                            destructive
                                ? 'bg-red-700 hover:bg-red-800'
                                : 'bg-[#171717] hover:bg-[#2c2c2c]'
                        }`}
                    >
                        {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        <span>{confirmLabel}</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
