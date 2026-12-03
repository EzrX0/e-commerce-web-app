import React from 'react';
import { Menu, LogOut } from 'lucide-react';

export default function AdminTopbar({ title, user, onOpenMenu, onLogout }) {
    return (
        <header className="h-16 bg-[#FFFFFF] border-b border-[#EAE8E2] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
            <div className="flex items-center gap-3 min-w-0">
                <button
                    type="button"
                    onClick={onOpenMenu}
                    aria-label="Open admin navigation"
                    className="lg:hidden p-1.5 -ml-1.5 text-[#171717] hover:text-[#777777]"
                >
                    <Menu className="w-5 h-5" />
                </button>
                <h1 className="text-base sm:text-lg font-medium tracking-tight text-[#171717] truncate">
                    {title}
                </h1>
            </div>

            <div className="flex items-center gap-4 shrink-0">
                <span className="hidden sm:inline text-xs text-[#777777]">
                    Signed in as <strong className="font-medium text-[#171717]">{user?.name}</strong>
                </span>
                <button
                    type="button"
                    onClick={onLogout}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#EAE8E2] bg-[#FFFFFF] text-xs font-medium text-[#171717] hover:border-[#171717] transition-colors"
                >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign out</span>
                </button>
            </div>
        </header>
    );
}
