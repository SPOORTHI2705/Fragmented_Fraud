'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { ShieldCheck, Mail, Lock, AlertCircle, LogIn } from 'lucide-react';
import { getUserRole } from '@/app/actions';

export default function LoginPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Check if already logged in
    useEffect(() => {
        const checkSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                const role = await getUserRole(session.user.id);
                if (role === 'ADMIN' || role === 'EMPLOYEE') {
                    router.push('/');
                } else {
                    router.push('/user/dashboard');
                }
            }
        };
        checkSession();
    }, [router]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const { data, error: authError } = await supabase.auth.signInWithPassword({
                email: formData.email,
                password: formData.password,
            });

            if (authError) {
                setError(authError.message);
                setLoading(false);
                return;
            }

            if (data.session) {
                const role = await getUserRole(data.session.user.id);
                if (role === 'ADMIN' || role === 'EMPLOYEE') {
                    router.push('/');
                } else {
                    router.push('/user/dashboard');
                }
            }
        } catch (err: any) {
            setError(err.message || 'Login failed. Please try again.');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center mb-4">
                        <ShieldCheck className="w-12 h-12 text-cyan-400" />
                    </div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
                        🏦 Salaar Bank
                    </h1>
                    <p className="text-slate-500 mt-2">Secure Banking Portal</p>
                </div>

                {/* Login Card */}
                <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-2">
                        <span className="text-[10px] font-black text-cyan-500/50 uppercase tracking-tighter">Mobile Secure v2.0</span>
                    </div>

                    <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                        <LogIn size={20} className="text-cyan-400" />
                        Account Sign In
                    </h2>

                    <form onSubmit={handleLogin} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase ml-1">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500" size={18} />
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full pl-12 pr-4 py-4 bg-slate-950/80 border border-slate-800 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all text-base"
                                    placeholder="Enter your email"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase ml-1">Secure Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500" size={18} />
                                <input
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="w-full pl-12 pr-4 py-4 bg-slate-950/80 border border-slate-800 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all text-base"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="bg-red-900/20 border border-red-800/50 text-red-400 px-4 py-4 rounded-xl text-sm flex items-center gap-3 animate-shake text-center">
                                <AlertCircle size={18} className="shrink-0" />
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-cyan-600 hover:bg-cyan-500 active:scale-[0.98] text-white font-bold rounded-2xl transition-all disabled:opacity-50 shadow-lg shadow-cyan-950/20 flex items-center justify-center gap-3 text-lg mt-2"
                        >
                            {loading ? (
                                <>
                                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white"></div>
                                    Verifying...
                                </>
                            ) : (
                                <>
                                    <LogIn size={20} />
                                    Sign In Now
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 text-center text-slate-500 text-sm">
                        Don't have an account?{' '}
                        <Link href="/register" className="text-cyan-400 font-bold hover:underline">
                            Join Salaar Bank
                        </Link>
                    </div>
                </div>

                {/* Admin Link */}
                <div className="mt-6 text-center">
                    <Link href="/" className="text-slate-600 hover:text-slate-400 text-sm transition-colors">
                        ← Back to System Dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
}
