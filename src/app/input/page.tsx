'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    PlusCircle,
    Send,
    Trash2,
    AlertTriangle,
    ShieldCheck,
    ShieldAlert,
    MapPin,
    Clock,
    CreditCard,
    Smartphone,
    IndianRupee
} from 'lucide-react';
import { processManualTransactionCheck } from '@/app/actions';
import { RoleGuard } from '@/components/auth/RoleGuard';

interface CheckResult {
    status: 'FRAUD' | 'SAFE';
    riskScore: number;
    reason: string;
}

export default function InputPage() {
    const [isProcessing, setIsProcessing] = useState(false);
    const [result, setResult] = useState<CheckResult | null>(null);

    // Form state
    const [formData, setFormData] = useState({
        fromAccount: '',
        toAccount: '',
        amount: '',
        location: '',
        timestamp: new Date().toISOString().slice(0, 16),
        merchantType: 'RETAIL',
        deviceType: 'MOBILE'
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleAnalyze = async () => {
        if (!formData.fromAccount || !formData.toAccount || !formData.amount) {
            alert('Please fill in required fields: From Account, To Account, and Amount');
            return;
        }

        setIsProcessing(true);
        setResult(null);

        try {
            const response = await processManualTransactionCheck({
                amount: parseFloat(formData.amount),
                location: formData.location || 'Unknown',
                timestamp: formData.timestamp,
                merchantType: formData.merchantType,
                deviceType: formData.deviceType,
                fromAccount: formData.fromAccount,
                toAccount: formData.toAccount
            });

            if (response.success && response.result) {
                // @ts-ignore
                setResult(response.result);
            } else {
                alert('Analysis failed: ' + (response.error || 'Unknown error'));
            }
        } catch (error) {
            alert('Error analyzing transaction. Please try again.');
        } finally {
            setIsProcessing(false);
        }
    };

    const clearForm = () => {
        setFormData({
            fromAccount: '',
            toAccount: '',
            amount: '',
            location: '',
            timestamp: new Date().toISOString().slice(0, 16),
            merchantType: 'RETAIL',
            deviceType: 'MOBILE'
        });
        setResult(null);
    };

    return (
        <div className="space-y-6 max-w-[1200px] mx-auto pb-10">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-100 italic tracking-tight">🕵️ Forensic Transaction Inspector</h1>
                    <p className="text-slate-400 mt-1">Directly analyze and store suspicious transactions in Supabase</p>
                </div>
                <Button variant="ghost" className="text-slate-500 hover:text-white" onClick={clearForm}>
                    <Trash2 className="w-4 h-4 mr-2" /> Reset Form
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                {/* 1. Clear Input Section */}
                <Card className="md:col-span-7 border-slate-800 bg-slate-900/40 backdrop-blur-sm shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-cyan-600"></div>
                    <CardHeader className="pb-4 border-b border-slate-800/50">
                        <CardTitle className="text-lg flex items-center gap-2 text-cyan-400">
                            <ShieldCheck className="w-5 h-5" />
                            Transaction Details
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6 space-y-5">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
                                    <CreditCard size={12} /> From Account (Sender)
                                </label>
                                <input
                                    type="text"
                                    name="fromAccount"
                                    value={formData.fromAccount}
                                    onChange={handleInputChange}
                                    placeholder="e.g. ACC_889911"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 outline-none transition-all placeholder:text-slate-700 font-mono"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
                                    <CreditCard size={12} /> To Account (Receiver)
                                </label>
                                <input
                                    type="text"
                                    name="toAccount"
                                    value={formData.toAccount}
                                    onChange={handleInputChange}
                                    placeholder="e.g. ACC_223344"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 outline-none transition-all placeholder:text-slate-700 font-mono"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
                                    <IndianRupee size={12} /> Transaction Amount
                                </label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 font-bold">₹</span>
                                    <input
                                        type="number"
                                        name="amount"
                                        value={formData.amount}
                                        onChange={handleInputChange}
                                        placeholder="0.00"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-4 py-3 text-sm focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 outline-none transition-all placeholder:text-slate-700 font-bold text-slate-100"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
                                    <MapPin size={12} /> Transaction Location
                                </label>
                                <input
                                    type="text"
                                    name="location"
                                    value={formData.location}
                                    onChange={handleInputChange}
                                    placeholder="e.g. Mumbai, Maharashtra"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 outline-none transition-all placeholder:text-slate-700"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
                                    <Clock size={12} /> Transaction Time
                                </label>
                                <input
                                    type="datetime-local"
                                    name="timestamp"
                                    value={formData.timestamp}
                                    onChange={handleInputChange}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 outline-none transition-all"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
                                    <ShieldAlert size={12} /> Merchant Type
                                </label>
                                <select
                                    name="merchantType"
                                    value={formData.merchantType}
                                    onChange={handleInputChange}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 outline-none transition-all text-slate-300"
                                >
                                    <option value="RETAIL">Retail Store</option>
                                    <option value="ONLINE_SERVICES">Online Service / SaaS</option>
                                    <option value="ATM">ATM Withdrawal</option>
                                    <option value="GAMING">Online Gaming / Gambling</option>
                                    <option value="CRYPTO">Crypto Exchange</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
                                    <Smartphone size={12} /> Device Type
                                </label>
                                <select
                                    name="deviceType"
                                    value={formData.deviceType}
                                    onChange={handleInputChange}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 outline-none transition-all text-slate-300"
                                >
                                    <option value="MOBILE">Mobile Phone (App)</option>
                                    <option value="DESKTOP">Desktop Computer</option>
                                    <option value="TABLET">Tablet Device</option>
                                    <option value="HEADLESS">Headless / Unknown Bot</option>
                                </select>
                            </div>
                        </div>

                        <Button
                            onClick={handleAnalyze}
                            disabled={isProcessing}
                            className="w-full py-6 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-md rounded-xl shadow-lg shadow-cyan-950/40 transition-all active:scale-95"
                        >
                            {isProcessing ? (
                                <div className="flex items-center gap-3">
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    RUNNING FORENSICS...
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <Send size={18} /> PROCESS & ANALYZE TRANSACTION
                                </div>
                            )}
                        </Button>
                    </CardContent>
                </Card>

                {/* 2. Clear Output Section */}
                <div className="md:col-span-5 flex flex-col gap-6">
                    <Card className={`border-slate-800 overflow-hidden transition-all duration-500 ${result ? 'opacity-100 translate-y-0' : 'opacity-50 grayscale pointer-events-none'}`}>
                        <CardHeader className={`py-4 ${result?.status === 'FRAUD' ? 'bg-red-900/30' : result?.status === 'SAFE' ? 'bg-emerald-900/30' : 'bg-slate-800'}`}>
                            <CardTitle className="text-md flex items-center justify-between">
                                <span>Investigation Result</span>
                                {result && (
                                    <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest ${result.status === 'FRAUD' ? 'bg-red-600' : 'bg-emerald-600'}`}>
                                        {result.status}
                                    </span>
                                )}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-8 pb-10 flex flex-col items-center text-center">
                            {!result ? (
                                <>
                                    <div className="w-20 h-20 rounded-full border-4 border-dashed border-slate-800 flex items-center justify-center mb-6">
                                        <AlertTriangle className="text-slate-800" size={40} />
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-600">Awaiting Analysis</h3>
                                    <p className="text-sm text-slate-700 mt-2 px-6">Submit a transaction to trigger the logic and see the forensic breakdown here.</p>
                                </>
                            ) : (
                                <>
                                    <div className={`w-36 h-36 rounded-full flex items-center justify-center mb-6 relative ${result.status === 'FRAUD' ? 'bg-red-950/20 border-red-500/50' : 'bg-emerald-950/20 border-emerald-500/50'} border-4 shadow-2xl`}>
                                        <div className="flex flex-col items-center">
                                            <span className={`text-4xl font-black ${result.status === 'FRAUD' ? 'text-red-500' : 'text-emerald-500'}`}>{result.riskScore}%</span>
                                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Risk Score</span>
                                        </div>
                                        <div className={`absolute -bottom-2 px-4 py-1 rounded-lg border-2 font-bold ${result.status === 'FRAUD' ? 'bg-red-900 border-red-500 text-white' : 'bg-emerald-900 border-emerald-500 text-white'}`}>
                                            {result.status}
                                        </div>
                                    </div>

                                    <div className="w-full space-y-4 text-left mt-2">
                                        <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
                                            <p className="text-[10px] font-black text-slate-500 uppercase mb-1 tracking-widest">Transaction Status</p>
                                            <p className={`text-lg font-bold ${result.status === 'FRAUD' ? 'text-red-400' : 'text-emerald-400'}`}>
                                                {result.status === 'FRAUD' ? '⚠️ TRANSACTION FLAGGED' : '✅ TRANSACTION CLEARED'}
                                            </p>
                                        </div>
                                        <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
                                            <p className="text-[10px] font-black text-slate-500 uppercase mb-1 tracking-widest">Detection Reason</p>
                                            <p className="text-slate-300 text-sm leading-relaxed">
                                                {result.reason}
                                            </p>
                                        </div>
                                    </div>
                                    <p className="text-[10px] text-slate-600 mt-6 uppercase tracking-widest font-medium">Record persistent in Supabase Dashboard</p>
                                </>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="border-slate-800 bg-slate-900/20">
                        <CardHeader className="py-3">
                            <CardTitle className="text-xs text-slate-500 uppercase font-black tracking-widest flex items-center gap-2">
                                <PlusCircle size={14} /> Quick Tips
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-xs text-slate-500 space-y-3 pb-6">
                            <p>• Transactions above ₹50,000 are automatically flagged for manual review.</p>
                            <p>• Structuring (just below ₹10k) is a high-confidence signal for laundering.</p>
                            <p>• Headless or VPN-based transactions add significant weight to the risk score.</p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
