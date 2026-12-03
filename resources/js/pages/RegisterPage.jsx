import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../api/client';

export default function RegisterPage() {
    const { register } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (form.password !== form.password_confirmation) {
            setError('Passwords do not match.');
            return;
        }
        setSubmitting(true);
        try {
            const user = await register(form);
            showToast(`Welcome to ATELIER, ${user.name}.`, { type: 'success' });
            navigate('/account');
        } catch (err) {
            setError(extractApiError(err, 'Unable to create account.'));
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
                    Create Account
                </h1>

                {error && (
                    <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-xs text-red-700">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label
                            htmlFor="reg-name"
                            className="block text-xs uppercase tracking-wider text-[#777777] mb-1.5"
                        >
                            Full Name
                        </label>
                        <input
                            id="reg-name"
                            type="text"
                            required
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            className="w-full border border-[#EAE8E2] px-3.5 py-2.5 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="reg-email"
                            className="block text-xs uppercase tracking-wider text-[#777777] mb-1.5"
                        >
                            Email Address
                        </label>
                        <input
                            id="reg-email"
                            type="email"
                            required
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            className="w-full border border-[#EAE8E2] px-3.5 py-2.5 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="reg-password"
                            className="block text-xs uppercase tracking-wider text-[#777777] mb-1.5"
                        >
                            Password (min. 8 characters)
                        </label>
                        <input
                            id="reg-password"
                            type="password"
                            required
                            minLength={8}
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            className="w-full border border-[#EAE8E2] px-3.5 py-2.5 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="reg-password-confirm"
                            className="block text-xs uppercase tracking-wider text-[#777777] mb-1.5"
                        >
                            Confirm Password
                        </label>
                        <input
                            id="reg-password-confirm"
                            type="password"
                            required
                            minLength={8}
                            value={form.password_confirmation}
                            onChange={(e) =>
                                setForm({ ...form, password_confirmation: e.target.value })
                            }
                            className="w-full border border-[#EAE8E2] px-3.5 py-2.5 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-3.5 rounded-xl bg-[#171717] text-[#FFFFFF] text-sm font-medium tracking-wide hover:bg-[#2c2c2c] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                        <span>Create Account</span>
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-[#777777]">
                    Already have an account?{' '}
                    <Link to="/login" className="text-[#171717] font-medium underline underline-offset-4">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}
