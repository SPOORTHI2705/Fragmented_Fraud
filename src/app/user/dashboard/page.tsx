'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldCheck, IndianRupee, History, Send, CreditCard, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function UserDashboard() {
    const [user, setUser] = useState<any>(null);
    const [profile, setProfile] = useState<any>(null);
    const [account, setAccount] = useState<any>(null);
    const [transactions, setTransactions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const fetchUserData = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                router.push('/login');
                return;
            }

            const userId = session.user.id;
            setUser(session.user);

            // Fetch Profile
            const { data: prof } = await supabase.from('profiles').select('*').eq('id', userId).single();
            setProfile(prof);

            // Fetch Account
            let { data: acc } = await supabase.from('accounts').select('*').eq('user_id', userId).single();

            // Auto-Initialize if account is missing
            if (!acc) {
                console.log('Account missing, initializing...');
                const newAccNo = 'SAL' + Math.floor(1000000000 + Math.random() * 9000000000).toString();
                const { data: newAcc, error } = await supabase.from('accounts').insert({
                    user_id: userId,
                    account_number: newAccNo,
                    owner_name: prof?.full_name || session.user.email || 'User',
                    balance: 100000,
                    risk_score: 0,
                    is_frozen: false
                }).select('*').single();

                if (!error) acc = newAcc;
            }

            setAccount(acc);

            if (acc) {
                // Fetch Transactions
                const { data: txs } = await supabase
                    .from('transactions')
                    .select('*')
                    .or(`from_account_id.eq.${acc.id},to_account_id.eq.${acc.id}`)
                    .order('timestamp', { ascending: false })
                    .limit(5);
                setTransactions(txs || []);
            }

            setLoading(false);
        };

        fetchUserData();
    }, [router]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/login');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-cyan-500/30 border-t-cyan-500"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 p-6">
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-cyan-950/30 rounded-2xl border border-cyan-800/50">
                            <ShieldCheck className="w-8 h-8 text-cyan-400" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-white">Salaar Personal</h1>
                            <p className="text-slate-400">Welcome back, {profile?.full_name || 'User'}</p>
                        </div>
                    </div>
                    <button onClick={handleLogout} className="p-2 text-slate-500 hover:text-white transition-colors">
                        <LogOut size={24} />
                    </button>
                </div>

                {/* Balance Card */}
                <Card className="bg-gradient-to-br from-cyan-600 to-blue-700 border-none shadow-2xl shadow-cyan-900/20 text-white overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                        <ShieldCheck size={120} />
                    </div>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium opacity-80 uppercase tracking-widest flex items-center gap-2">
                            <CreditCard size={14} /> Available Balance
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-5xl font-black flex items-baseline gap-2">
                            <span className="text-3xl opacity-60">₹</span>
                            {account?.balance?.toLocaleString() || '0.00'}
                        </div>
                        <div className="mt-6 flex items-center gap-2 bg-white/10 w-fit px-3 py-1 rounded-full text-xs font-bold">
                            ACCOUNT: {account?.account_number || 'LOADING...'}
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Quick Actions */}
                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Send className="w-5 h-5 text-cyan-400" /> Quick Transfer
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase">Beneficiary Account</label>
                                <input className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-cyan-500/50 transition-all outline-none" placeholder="Enter Account Number" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase">Amount (₹)</label>
                                <input className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-cyan-500/50 transition-all outline-none" placeholder="0.00" type="number" />
                            </div>
                            <button className="w-full py-4 bg-cyan-600 hover:bg-cyan-500 rounded-xl font-bold transition-all mt-2">
                                SEND MONEY
                            </button>
                        </CardContent>
                    </Card>

                    {/* Recent Transactions */}
                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <History className="w-5 h-5 text-cyan-400" /> History
                            </CardTitle>
                            <span className="text-xs text-slate-500 font-bold uppercase cursor-pointer hover:text-white transition-colors">View All</span>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {transactions.length === 0 ? (
                                <p className="text-center text-slate-600 py-10">No recent activity</p>
                            ) : (
                                transactions.map((tx) => (
                                    <div key={tx.id} className="flex items-center justify-between p-3 bg-slate-950/50 rounded-xl border border-slate-800/50">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-lg ${tx.from_account_id === account.id ? 'bg-red-900/20 text-red-500' : 'bg-emerald-900/20 text-emerald-500'}`}>
                                                <IndianRupee size={16} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-100">{tx.transaction_type || 'Transfer'}</p>
                                                <p className="text-[10px] text-slate-500">{new Date(tx.timestamp).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                        <p className={`font-bold ${tx.from_account_id === account.id ? 'text-slate-100' : 'text-emerald-500'}`}>
                                            {tx.from_account_id === account.id ? '-' : '+'}₹{tx.amount.toLocaleString()}
                                        </p>
                                    </div>
                                ))
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
