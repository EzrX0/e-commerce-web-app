import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import LoadingSkeleton from '../common/LoadingSkeleton';

export default function AdminRoute({ children }) {
    const { user, isAuthenticated, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F7F7F5] flex items-center justify-center p-6">
                <div className="w-full max-w-md bg-[#FFFFFF] border border-[#EAE8E2] p-8">
                    <LoadingSkeleton lines={4} />
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        const redirect = encodeURIComponent(location.pathname + location.search);
        return <Navigate to={`/login?redirect=${redirect}`} replace />;
    }

    if (user?.role !== 'admin') {
        return (
            <div className="min-h-screen bg-[#F7F7F5] flex items-center justify-center p-6">
                <div className="w-full max-w-md bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl p-8 sm:p-10 text-center">
                    <div className="inline-flex items-center justify-center w-11 h-11 border border-[#EAE8E2] bg-[#F7F7F5] text-[#A88965] mb-5">
                        <ShieldAlert className="w-5 h-5" />
                    </div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A88965] mb-2">
                        Access Restricted
                    </p>
                    <h1 className="text-2xl font-medium tracking-tight text-[#171717] mb-2">
                        Not Authorized
                    </h1>
                    <p className="text-sm text-[#777777] leading-relaxed mb-6">
                        Your account does not have administrator permissions to access this area.
                    </p>
                    <Link
                        to="/"
                        className="inline-flex items-center justify-center px-6 py-2.5 bg-[#171717] text-[#FFFFFF] text-sm font-medium tracking-wide hover:bg-[#2c2c2c] transition-colors"
                    >
                        Back to Store
                    </Link>
                </div>
            </div>
        );
    }

    return children;
}
