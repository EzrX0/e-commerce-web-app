import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export default function ToastNotification() {
    const { toasts, dismissToast } = useToast();

    if (toasts.length === 0) return null;

    return (
        <div
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
        >
            {toasts.map((toast) => {
                const Icon =
                    toast.type === 'success'
                        ? CheckCircle2
                        : toast.type === 'error'
                        ? AlertCircle
                        : Info;
                const iconColor =
                    toast.type === 'success'
                        ? 'text-emerald-700'
                        : toast.type === 'error'
                        ? 'text-red-600'
                        : 'text-[#A88965]';

                return (
                    <div
                        key={toast.id}
                        className="pointer-events-auto flex items-start gap-3 bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl text-[#171717] px-4 py-3.5 shadow-[0_8px_24px_rgba(23,23,23,0.08)] transition-all duration-200"
                        role="status"
                    >
                        <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconColor}`} />
                        <p className="text-sm leading-snug flex-1">{toast.message}</p>
                        <button
                            type="button"
                            onClick={() => dismissToast(toast.id)}
                            aria-label="Dismiss notification"
                            className="text-[#777777] hover:text-[#171717] transition-colors p-0.5"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}
