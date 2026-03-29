"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        company: ''
    });
    const [files, setFiles] = useState({ financials: null, team: null, operations: null });

    const handleFileChange = (e, type) => {
        if(e.target.files && e.target.files[0]) {
            setFiles({...files, [type]: e.target.files[0].name });
        }
    };

    const handleNext = (e) => {
        e.preventDefault();
        if(formData.firstName && formData.email && formData.password && formData.company) {
            setStep(2);
        } else {
            alert("Please fill in all required fields to continue.");
        }
    };

    return (
        <div className="min-h-screen w-full flex bg-[#F6F7F9] items-center justify-center p-4 sm:p-6 lg:p-8 font-sans">
            <div className="max-w-[1000px] w-full bg-white rounded-3xl overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col md:flex-row min-h-[640px]">
                
                {/* Left Panel - Premium Bold Orange */}
                <div className="hidden md:flex flex-col w-[45%] p-10 lg:p-14 bg-gradient-to-br from-[#FF8C00] via-[#FF5722] to-[#E3350D] relative overflow-hidden shadow-inner">
                    <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white/20 via-transparent to-transparent"></div>
                    <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                    
                    <div className="flex items-center space-x-2 mb-auto relative z-10">
                        <span className="font-bold text-xl text-white tracking-tight">RedThread</span>
                    </div>
                    
                    <div className="mt-auto relative z-10">
                        <p className="text-[13px] font-semibold text-white/80 mb-3 uppercase tracking-wider">You can easily</p>
                        <h2 className="text-[32px] font-bold text-white leading-[1.15] tracking-tight drop-shadow-sm">
                            Get access to your predictive hub for startup clarity and survival.
                        </h2>
                    </div>
                </div>

                {/* Right Panel - Form */}
                <div className="w-full md:w-[55%] flex flex-col p-8 sm:p-12 lg:p-16 justify-center bg-white">
                    <div className="w-full max-w-[360px] mx-auto">
                        
                        {/* Asterisk Logo */}
                        <div className="mb-6 flex justify-between items-center">
                            <svg className="w-8 h-8 text-[#FF6332]" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2L13.4 8.6L20 10L13.4 11.4L12 18L10.6 11.4L4 10L10.6 8.6L12 2Z" />
                            </svg>
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Step {step} of 2</span>
                        </div>

                        {step === 1 ? (
                            <>
                                <h1 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">Create an account</h1>
                                <p className="text-[13px] text-slate-500 mb-8 leading-relaxed">
                                    Access your tasks, notes, and projects anytime, anywhere - and keep everything flowing in one place.
                                </p>

                                <form onSubmit={handleNext} className="space-y-4">
                                    <div className="flex space-x-3">
                                        <div className="flex-1">
                                            <input
                                                type="text" placeholder="First name*" required
                                                value={formData.firstName} onChange={e=>setFormData({...formData, firstName: e.target.value})}
                                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#FF6332]/20 focus:border-[#FF6332] text-sm text-slate-900 transition-all placeholder:text-slate-400"
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <input
                                                type="text" placeholder="Last name"
                                                value={formData.lastName} onChange={e=>setFormData({...formData, lastName: e.target.value})}
                                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#FF6332]/20 focus:border-[#FF6332] text-sm text-slate-900 transition-all placeholder:text-slate-400"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <input
                                            type="email" placeholder="Your email*" required
                                            value={formData.email} onChange={e=>setFormData({...formData, email: e.target.value})}
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#FF6332]/20 focus:border-[#FF6332] text-sm text-slate-900 transition-all placeholder:text-slate-400"
                                        />
                                    </div>
                                    
                                    <div className="relative">
                                        <input
                                            type="password" placeholder="Create password*" required
                                            value={formData.password} onChange={e=>setFormData({...formData, password: e.target.value})}
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#FF6332]/20 focus:border-[#FF6332] text-sm text-slate-900 transition-all placeholder:text-slate-400"
                                        />
                                        <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                                        </button>
                                    </div>

                                    <div>
                                        <input
                                            type="text" placeholder="Company name*" required
                                            value={formData.company} onChange={e=>setFormData({...formData, company: e.target.value})}
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#FF6332]/20 focus:border-[#FF6332] text-sm text-slate-900 transition-all placeholder:text-slate-400"
                                        />
                                    </div>

                                    <button type="submit" className="w-full bg-[#0A0D14] hover:bg-black text-white text-[15px] font-semibold py-3.5 rounded-xl transition-all mt-6 shadow-md shadow-slate-900/10">
                                        Create account
                                    </button>
                                </form>

                                <div className="flex items-center my-6">
                                    <div className="flex-1 border-t border-slate-100"></div>
                                    <span className="px-4 text-[11px] font-medium text-slate-400 uppercase tracking-wider">or continue with</span>
                                    <div className="flex-1 border-t border-slate-100"></div>
                                </div>

                                <div className="grid grid-cols-3 gap-3 mb-8">
                                    <button className="flex items-center justify-center py-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                                        <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#EA4335" d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z"/></svg>
                                    </button>
                                    <button className="flex items-center justify-center py-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                                        <svg className="w-5 h-5 text-black" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                                    </button>
                                    <button className="flex items-center justify-center py-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                                        <svg className="w-5 h-5 text-black" fill="currentColor" viewBox="0 0 24 24"><path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.76 1.18-.09 2.31-.93 3.57-.79 1.58.17 2.94.86 3.75 2.12-3.16 1.98-2.61 5.68.3 6.9-1.01 2.34-3.04 5.37-5.75 5.39zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>
                                    </button>
                                </div>

                                <div className="text-center text-[13px] text-slate-500">
                                    Already have an account? <Link href="/signin/founder" className="text-[#FF6332] font-semibold hover:underline">Log in</Link>
                                </div>
                            </>
                        ) : (
                            <>
                                <h1 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">Import Data</h1>
                                <p className="text-[13px] text-slate-500 mb-8 leading-relaxed">
                                    Upload your CSVs to feed the RedThread ML engine and complete setup.
                                </p>

                                <div className="space-y-5 mb-8">
                                    {/* Upload Group 1 */}
                                    <div>
                                        <label className="block text-[13px] font-semibold text-slate-800 mb-1.5">Financials Data <span className="text-slate-400 font-normal">(Stripe/QB)</span></label>
                                        <div className="flex items-center h-12 border border-slate-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-[#FF6332]/20 focus-within:border-[#FF6332]">
                                            <div className="flex-1 px-4 text-sm text-slate-500 truncate bg-slate-50/50">
                                                {files.financials || "Upload financials.csv"}
                                            </div>
                                            <label className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 h-full flex items-center text-sm font-semibold cursor-pointer border-l border-slate-200 transition-colors">
                                                Browse
                                                <input type="file" accept=".csv" className="hidden" onChange={e => handleFileChange(e, 'financials')} />
                                            </label>
                                        </div>
                                    </div>

                                    {/* Upload Group 2 */}
                                    <div>
                                        <label className="block text-[13px] font-semibold text-slate-800 mb-1.5">Team / HR Data <span className="text-slate-400 font-normal">(Deel/Gusto)</span></label>
                                        <div className="flex items-center h-12 border border-slate-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-[#FF6332]/20 focus-within:border-[#FF6332]">
                                            <div className="flex-1 px-4 text-sm text-slate-500 truncate bg-slate-50/50">
                                                {files.team || "Upload team_hr.csv"}
                                            </div>
                                            <label className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 h-full flex items-center text-sm font-semibold cursor-pointer border-l border-slate-200 transition-colors">
                                                Browse
                                                <input type="file" accept=".csv" className="hidden" onChange={e => handleFileChange(e, 'team')} />
                                            </label>
                                        </div>
                                    </div>

                                    {/* Upload Group 3 */}
                                    <div>
                                        <label className="block text-[13px] font-semibold text-slate-800 mb-1.5">Operations Data <span className="text-slate-400 font-normal">(Jira/HubSpot)</span></label>
                                        <div className="flex items-center h-12 border border-slate-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-[#FF6332]/20 focus-within:border-[#FF6332]">
                                            <div className="flex-1 px-4 text-sm text-slate-500 truncate bg-slate-50/50">
                                                {files.operations || "Upload operations.csv"}
                                            </div>
                                            <label className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 h-full flex items-center text-sm font-semibold cursor-pointer border-l border-slate-200 transition-colors">
                                                Browse
                                                <input type="file" accept=".csv" className="hidden" onChange={e => handleFileChange(e, 'operations')} />
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex space-x-3 mt-6">
                                    <button type="button" onClick={() => setStep(1)} className="px-6 py-3.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-[15px] hover:bg-slate-50 transition-colors">
                                        Back
                                    </button>
                                    <button type="button" onClick={() => {
                                        alert("Data Uploaded! Redirecting to dashboard...");
                                        router.push('/internal');
                                    }} className="flex-1 bg-[#0A0D14] hover:bg-black text-white text-[15px] font-semibold py-3.5 rounded-xl transition-all shadow-md shadow-slate-900/10">
                                        Complete Sign Up
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
                
            </div>
        </div>
    );
}
