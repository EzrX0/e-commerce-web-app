import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../api/client';

export default function LoginPage() {
    const { login } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const redirectParam = searchParams.get('redirect');

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            const user = await login({ email, password });
            showToast(`Welcome back, ${user.name}.`, { type: 'success' });
            const defaultTarget = user?.role === 'admin' ? '/admin' : '/account';
            const target =
                redirectParam && redirectParam.startsWith('/') ? redirectParam : defaultTarget;
            navigate(target, { replace: true });
        } catch (err) {
            setError(extractApiError(err, 'Invalid credentials.'));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
            <div className="bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl p-8 sm:p-10">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A88965] mb-2">
                    Customer Account
                </p>
                <h1 className="text-2xl font-medium tracking-tight text-[#171717] mb-6">
                    Sign In
                </h1>

                {error && (
                    <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-xs text-red-700">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label
                            htmlFor="login-email"
                            className="block text-xs uppercase tracking-wider text-[#777777] mb-1.5"
                        >
                            Email Address
                        </label>
                        <input
                            id="login-email"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full border border-[#EAE8E2] px-3.5 py-2.5 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="login-password"
                            className="block text-xs uppercase tracking-wider text-[#777777] mb-1.5"
                        >
                            Password
                        </label>
                        <input
                            id="login-password"
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full border border-[#EAE8E2] px-3.5 py-2.5 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-3.5 rounded-xl bg-[#171717] text-[#FFFFFF] text-sm font-medium tracking-wide hover:bg-[#2c2c2c] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                        <span>Sign In</span>
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-[#777777]">
                    New to ATELIER?{' '}
                    <Link to="/register" className="text-[#171717] font-medium underline underline-offset-4">
                        Create an account
                    </Link>
                </p>
            </div>
        </div>
    );
}
