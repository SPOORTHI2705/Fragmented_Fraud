'use client';

import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, Mail, Lock, User, AlertCircle, TrendingUp, ArrowLeft } from 'lucide-react';

function generateAccountNumber() {
    return 'SAL' + Math.floor(1000000000 + Math.random() * 9000000000).toString();
}

export default function RegisterPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        fullName: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Step 1: Sign up the user
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email: formData.email,
                password: formData.password,
                options: {
                    data: {
                        full_name: formData.fullName,
                        role: 'USER' // All manual signups default to USER
                    }
                }
            });

            if (authError) {
                if (authError.message.includes('Database error')) {
                    setError('Account exists or database issue. Try logging in instead.');
                } else if (authError.message.includes('already registered')) {
                    setError('This email is already registered. Please login instead.');
                } else {
                    setError(authError.message);
                }
                setLoading(false);
                return;
            }

            if (!authData.user) {
                setError('Registration failed. Please try again.');
                setLoading(false);
                return;
            }

            // Note: The database trigger handle_new_user() will automatically 
            // create the profile and bank account. However, we'll keep a failsafe
            // check here if possible or ensure the trigger is mentioned to the user.

            // Failsafe: Try to manually create the account if the trigger hasn't been set up
            const userId = authData.user.id;
            const accountNumber = generateAccountNumber();

            // We wait a tiny bit to let the trigger work
            await new Promise(resolve => setTimeout(resolve, 800));

            const { data: existingAcc } = await supabase.from('accounts').select('id').eq('user_id', userId).single();

            if (!existingAcc) {
                console.log('Trigger didn\'t create account, running failsafe...');
                await supabase.from('accounts').insert({
                    user_id: userId,
                    account_number: accountNumber,
                    owner_name: formData.fullName,
                    balance: 100000,
                    risk_score: 0,
                    is_frozen: false
                });
            }

            setSuccess(true);
            setLoading(false);

            // Redirect to login after 2 seconds
            setTimeout(() => {
                router.push('/login');
            }, 2500);

        } catch (err: any) {
            setError(err.message || 'Registration failed');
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
                    <p className="text-slate-500 mt-2">The Future of Secure Banking</p>
                </div>

                {/* Card */}
                <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-2">
                        <span className="text-[10px] font-black text-cyan-500/50 uppercase tracking-tighter">Instant Identity v2.1</span>
                    </div>

                    <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                        <User size={20} className="text-cyan-400" />
                        Join the Family
                    </h2>

                    {success ? (
                        <div className="text-center py-10 space-y-4 animate-in fade-in zoom-in duration-500">
                            <div className="w-20 h-20 bg-emerald-500/20 border-2 border-emerald-500 rounded-full flex items-center justify-center mx-auto text-4xl mb-6">
                                ✅
                            </div>
                            <h3 className="text-white text-2xl font-black">
                                WELCOME ABOARD!
                            </h3>
                            <p className="text-slate-400 px-6 leading-relaxed">
                                Your account is ready. We've credited <strong className="text-emerald-400">₹1,00,000</strong> to your new balance as a welcome gift.
                            </p>
                            <div className="pt-4 flex items-center justify-center gap-2 text-slate-500 text-sm italic">
                                <TrendingUp size={14} /> Redirecting to login...
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleRegister} className="space-y-5">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 uppercase ml-1">Full Legal Name</label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500" size={18} />
                                    <input
                                        type="text"
                                        value={formData.fullName}
                                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                        className="w-full pl-12 pr-4 py-4 bg-slate-950/80 border border-slate-800 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all text-base"
                                        placeholder="e.g. Vikram Sen"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 uppercase ml-1">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500" size={18} />
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full pl-12 pr-4 py-4 bg-slate-950/80 border border-slate-800 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all text-base"
                                        placeholder="you@email.com"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 uppercase ml-1">Choose Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500" size={18} />
                                    <input
                                        type="password"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        className="w-full pl-12 pr-4 py-4 bg-slate-950/80 border border-slate-800 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all text-base"
                                        placeholder="at least 6 chars"
                                        required
                                        minLength={6}
                                    />
                                </div>
                            </div>

                            <div className="bg-cyan-950/30 border border-cyan-800/30 rounded-2xl p-4 flex items-start gap-3">
                                <TrendingUp className="text-cyan-400 shrink-0 mt-0.5" size={18} />
                                <p className="text-slate-400 text-xs leading-relaxed">
                                    <strong className="text-cyan-300 font-black italic uppercase tracking-tighter mr-1">OFFER:</strong>
                                    New customers receive a <strong className="text-emerald-400">₹1L Welcome Bonus</strong> instantly upon verification.
                                </p>
                            </div>

                            {error && (
                                <div className="bg-red-900/20 border border-red-800/50 text-red-400 px-4 py-4 rounded-xl text-sm flex items-center gap-3 animate-shake">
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
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        🚀 Open My Account
                                    </>
                                )}
                            </button>
                        </form>
                    )}

                    <div className="mt-8 text-center text-slate-500 text-sm">
                        Member already?{' '}
                        <Link href="/login" className="text-cyan-400 font-bold hover:underline">
                            Login here
                        </Link>
                    </div>
                </div>

                {/* Back Link */}
                <div className="mt-6 text-center">
                    <Link href="/login" className="text-slate-600 hover:text-slate-400 text-xs flex items-center justify-center gap-2 transition-colors">
                        <ArrowLeft size={12} /> Back to Sign In
                    </Link>
                </div>
            </div>
        </div>
    );
}
