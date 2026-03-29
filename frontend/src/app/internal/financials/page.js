"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";
import Link from "next/link";
import "./dashboard.css";

const API_BASE = "http://localhost:8000";

export default function FinancialsDashboard() {
  const [finData, setFinData] = useState(null);
  const [scoreData, setScoreData] = useState(null);
  const [stage, setStage] = useState("Series A");

  useEffect(() => {
    const load = async () => {
      try {
        const [fRes, sRes] = await Promise.all([
          fetch(`${API_BASE}/api/financials?stage=${encodeURIComponent(stage)}`),
          fetch(`${API_BASE}/api/score?stage=${encodeURIComponent(stage)}`),
        ]);
        if (fRes.ok) setFinData(await fRes.json());
        if (sRes.ok) setScoreData(await sRes.json());
      } catch (e) {
        console.warn('[RedThread Financials] API offline:', e.message);
      }
    };
    load();
  }, [stage]);
  useEffect(() => {
    // Add custom styles
    const style = document.createElement('style');
    style.innerHTML = `
        .glass-card {
            background: linear-gradient(135deg, rgba(38, 38, 38, 0.7) 0%, rgba(19, 19, 19, 0.8) 100%);
            backdrop-filter: blur(40px);
            border-top: 0.5px solid rgba(170, 255, 220, 0.2);
        }
        .material-symbols-outlined {
            font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
        .bg-obsidian-mesh {
            background-color: #0e0e0e;
            background-image: 
                radial-gradient(at 0% 0%, rgba(0, 253, 193, 0.03) 0px, transparent 50%),
                radial-gradient(at 100% 100%, rgba(117, 224, 255, 0.03) 0px, transparent 50%);
        }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <div className="bg-surface text-on-surface font-body antialiased bg-obsidian-mesh min-h-screen z-[100] relative">
      <Script src="https://cdn.tailwindcss.com?plugins=forms,container-queries" strategy="beforeInteractive" />
      <Script id="tailwind-config" strategy="beforeInteractive">
        {`tailwind.config = {
        darkMode: "class",
        theme: {
          extend: {
            colors: {
              "outline-variant": "#494847",
              "tertiary": "#75e0ff",
              "primary-dim": "#00eab2",
              "on-tertiary-fixed-variant": "#004e5f",
              "on-primary-fixed-variant": "#00644b",
              "surface": "#0e0e0e",
              "primary-fixed-dim": "#00eab2",
              "on-surface-variant": "#adaaaa",
              "on-error": "#490006",
              "on-primary": "#00654b",
              "outline": "#777575",
              "on-secondary": "#005d4f",
              "surface-tint": "#aaffdc",
              "error": "#ff716c",
              "on-secondary-container": "#ddfff5",
              "primary-container": "#01fdc1",
              "background": "#0e0e0e",
              "on-tertiary": "#004e5f",
              "surface-dim": "#0e0e0e",
              "surface-container-lowest": "#000000",
              "tertiary-fixed-dim": "#00c6ed",
              "on-secondary-fixed-variant": "#006858",
              "surface-container-low": "#131313",
              "secondary-dim": "#39edce",
              "secondary-fixed": "#4ffcdc",
              "error-dim": "#d7383b",
              "surface-variant": "#262626",
              "surface-container-high": "#201f1f",
              "on-primary-fixed": "#004532",
              "on-primary-container": "#005c44",
              "on-secondary-fixed": "#00483d",
              "inverse-primary": "#006c51",
              "on-error-container": "#ffa8a3",
              "error-container": "#9f0519",
              "on-background": "#ffffff",
              "secondary-container": "#006b5b",
              "secondary-fixed-dim": "#39edce",
              "on-surface": "#ffffff",
              "inverse-surface": "#fcf8f8",
              "surface-container-highest": "#262626",
              "on-tertiary-container": "#004553",
              "tertiary-fixed": "#00d5fe",
              "tertiary-container": "#00d5fe",
              "surface-container": "#1a1919",
              "secondary": "#4ffcdc",
              "primary": "#aaffdc",
              "on-tertiary-fixed": "#002f39",
              "surface-bright": "#2c2c2c",
              "tertiary-dim": "#00c6ed",
              "inverse-on-surface": "#565554",
              "primary-fixed": "#00fabf"
            },
            fontFamily: {
              "headline": ["Inter"],
              "body": ["Inter"],
              "label": ["Inter"]
            },
            borderRadius: {"DEFAULT": "1rem", "lg": "2rem", "xl": "3rem", "full": "9999px"},
          },
        },
      }`}
      </Script>
      
{/* SideNavBar (Shared Component) */}
<aside className="h-screen w-64 fixed left-0 top-0 bg-[#0e0e0e] dark:bg-[#0e0e0e] bg-[#131313] border-r border-white/5 shadow-[0_0_50px_rgba(0,253,193,0.05)] flex flex-col h-full p-6 space-y-8 font-['Inter'] antialiased tracking-tight z-50">
<div className="flex items-center space-x-3 mb-4">
<div className="w-10 h-10 rounded-full overflow-hidden bg-surface-container-highest flex items-center justify-center border border-primary/20">
<img alt="Founder Profile" className="w-full h-full object-cover" data-alt="professional portrait of a high-tech founder with sharp features and thoughtful expression in dramatic cinematic lighting" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD4Jcs88_UnID89nxuVh6ixlnHljtDrVb11wkLD0iqn8gRmwJOgIFjuVcN3yVU_rGhwDMiyMLYem-UkrxS4l2Mr8cT_4CjlCWCUxTd6aFl7mOxvmERoYr7uuHwdntguJcSspoXhbu5rADbxYBuPrtfeYpWXqDU97TKA0upDz1esxDFzARpGhJKvawQhIrm9RFHA19dws2_Shv-1b0G9Xbn3q6LBFcNpWs5rTFt_iEskXCGkkaSdAlQTD9Oe5_1O3m9tqCSp4ZSlqhQ"/>
</div>
<div>
<h2 className="text-[#00fdc1] text-2xl font-black tracking-tighter">Founder's Hub</h2>
<p className="text-xs text-on-surface-variant font-medium tracking-widest uppercase">Obsidian Dashboard</p>
</div>
</div>
<nav className="flex-1 space-y-2">
<Link className="flex items-center px-4 py-3 text-[#adaaaa] hover:text-[#00fdc1] hover:bg-[#262626]/30 transition-all duration-300 rounded-full group" href="/internal">
<span className="material-symbols-outlined mr-3">insights</span> Intelligence
</Link>
<Link className="flex items-center px-4 py-3 text-[#00fdc1] font-bold bg-[#262626]/50 backdrop-blur-xl rounded-full scale-[0.98] transition-transform duration-200 group" href="/internal/financials">
<span className="material-symbols-outlined mr-3">payments</span> Financials
</Link>
<Link className="flex items-center px-4 py-3 text-[#adaaaa] hover:text-[#00fdc1] hover:bg-[#262626]/30 transition-all duration-300 rounded-full group" href="/internal/operations">
<span className="material-symbols-outlined mr-3">settings_applications</span> Operations
</Link>
<Link className="flex items-center px-4 py-3 text-[#adaaaa] hover:text-[#00fdc1] hover:bg-[#262626]/30 transition-all duration-300 rounded-full group" href="#">
<span className="material-symbols-outlined mr-3">hub</span> Network
</Link>
</nav>
<div className="pt-6 border-t border-white/5 mt-auto">
<div className="flex items-center justify-between p-3 bg-surface-container-lowest rounded-xl">
<span className="text-[0.65rem] font-bold tracking-[0.2em] text-on-surface-variant uppercase">Status</span>
<span className="flex h-2 w-2 rounded-full bg-primary animate-pulse"></span>
</div>
</div>
</aside>
{/* Main Content Wrapper */}
<div className="ml-64 min-h-screen flex flex-col">
{/* TopNavBar (Shared Component) */}
<header className="w-full sticky top-0 z-40 bg-[#0e0e0e]/80 dark:bg-[#0e0e0e]/80 backdrop-blur-2xl border-b border-white/5 flex justify-between items-center px-12 py-4 font-['Inter'] text-sm font-medium tracking-widest uppercase">
<div className="flex items-center gap-12">
<span className="text-xl font-black text-[#00fdc1] tracking-tighter normal-case">Obsidian</span>
<nav className="hidden lg:flex items-center gap-6">
<Link className="text-[#adaaaa] hover:text-white pb-4 text-[11px] uppercase tracking-widest font-medium transition-all" href="/internal">Overview</Link>
<Link className="text-[#00fdc1] border-b-2 border-[#00fdc1] pb-4 text-[11px] uppercase tracking-widest font-medium" href="/internal/financials">Financials</Link>
<Link className="text-[#adaaaa] hover:text-white pb-4 text-[11px] uppercase tracking-widest font-medium transition-all" href="/internal/operations">Operations</Link>
<Link className="text-[#adaaaa] hover:text-white pb-4 text-[11px] uppercase tracking-widest font-medium transition-all" href="/internal/reports">Reports</Link>
</nav>
</div>
<div className="flex items-center gap-6">
<div className="relative group">
<span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-on-surface-variant">
<span className="material-symbols-outlined text-sm">search</span>
</span>
<input className="bg-surface-container-lowest border-none rounded-full py-2 pl-10 pr-6 text-[0.6875rem] tracking-widest focus:ring-1 focus:ring-primary/40 transition-all w-64 text-on-surface" placeholder="QUERY INTELLIGENCE..." type="text"/>
</div>
<button className="text-on-surface-variant hover:text-[#00fdc1] transition-all">
<span className="material-symbols-outlined">notifications</span>
</button>
<div className="w-8 h-8 rounded-full border border-white/10 overflow-hidden">
<img alt="Founder Avatar" className="w-full h-full object-cover" data-alt="close up avatar of a professional entrepreneur in tech with a focused and clean aesthetic" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDClUFZjL1mffkujYVbpBO7MeVnevKkekvbiTWxB23S6lUyFm2eAMSZSLFxa8IShUUbjExAJV0-8QPCSmm4sYlewyspb2UDDB3T9YzKXasIkh6dp3_5Hozm0kV6RLQW08zBwxVyCRgxOmblnPRi6dF0LfOPf0mP5FOXZKl0CKjoaxP-DOeO8NSLikrwg5BchLy0jPz_L0CPbK8YeG7rFRLlhhZcAgvMTrAetQAS0f00wXwXQ8Q0Ph0rUMi9TGkxZND73f8A-GmUtXA"/>
</div>
</div>
</header>
{/* Financial Dashboard Canvas */}
<main className="p-12 space-y-12 max-w-7xl mx-auto w-full">
{/* Hero Metrics: High-Precision Display */}
<section className="grid grid-cols-1 md:grid-cols-3 gap-8">
{/* Monthly Burn Card — real data */}
<div className="glass-card p-8 rounded-lg relative overflow-hidden group">
<div className="absolute -right-8 -top-8 w-32 h-32 bg-error/5 rounded-full blur-3xl group-hover:bg-error/10 transition-all duration-500"></div>
<label className="text-[0.6875rem] font-bold tracking-[0.15em] text-on-surface-variant uppercase mb-4 block">Monthly Net Burn</label>
<div className="flex items-baseline gap-2">
<span className="text-4xl font-black tracking-tighter text-on-surface">
  {finData ? `$${Math.round(finData.avg_monthly_burn / 1000)}K` : '—'}
</span>
<span className="text-error text-xs font-bold font-mono">
  {finData ? `${(finData.avg_burn_volatility * 100).toFixed(1)}% vol` : ''}
</span>
</div>
<div className="mt-8 flex gap-1 h-1 items-end">
{finData && Array.from({length:5}, (_,i) => (
  <div key={i} className="bg-error w-full rounded-full"
    style={{height: `${(0.4 + Math.sin(i) * 0.3 + finData.avg_burn_volatility * 0.3) * 12}px`, opacity: 0.4 + i * 0.15}}>
  </div>
))}
{!finData && <div className="h-1 bg-error w-full rounded-full opacity-40"></div>}
</div>
</div>
{/* Runway Card — real data */}
<div className="glass-card p-8 rounded-lg relative overflow-hidden group">
<div className="absolute -right-8 -top-8 w-32 h-32 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-all duration-500"></div>
<label className="text-[0.6875rem] font-bold tracking-[0.15em] text-on-surface-variant uppercase mb-4 block">Est. Runway</label>
<div className="flex items-baseline gap-2">
<span className="text-4xl font-black tracking-tighter text-on-surface">
  {finData ? `${finData.avg_runway_months.toFixed(1)} Mo` : '—'}
</span>
<span className="text-primary-fixed text-xs font-bold font-mono">
  {scoreData ? `Risk ${scoreData.financial_risk}%` : ''}
</span>
</div>
<div className="mt-8 flex items-center justify-between">
<span className="text-[0.6rem] text-on-surface-variant tracking-widest uppercase">{stage} cohort avg</span>
<div className="w-32 h-1 bg-surface-container-highest rounded-full overflow-hidden">
  <div className="bg-primary-fixed h-full" style={{width: finData ? `${Math.min(100, finData.avg_runway_months / 24 * 100).toFixed(0)}%` : '0%'}}></div>
</div>
</div>
</div>
{/* MRR Growth Card — real data */}
<div className="glass-card p-8 rounded-lg relative overflow-hidden group">
<div className="absolute -right-8 -top-8 w-32 h-32 bg-tertiary/5 rounded-full blur-3xl group-hover:bg-tertiary/10 transition-all duration-500"></div>
<label className="text-[0.6875rem] font-bold tracking-[0.15em] text-on-surface-variant uppercase mb-4 block">MRR Growth Rate</label>
<div className="flex items-baseline gap-2">
<span className="text-4xl font-black tracking-tighter text-on-surface">
  {finData ? `+${finData.avg_mrr_growth_rate.toFixed(1)}%` : '—'}
</span>
<span className="text-tertiary text-xs font-bold font-mono">
  {scoreData ? `Health ${scoreData.health_score}` : ''}
</span>
</div>
<div className="mt-8 flex items-center gap-2">
<span className="material-symbols-outlined text-tertiary text-sm">auto_awesome</span>
<span className="text-[0.6rem] text-on-surface-variant tracking-widest uppercase italic">
  {scoreData ? `RedThread Ensemble · ${stage}` : 'AI Projected Confidence: —'}
</span>
</div>
</div>
</section>
{/* Main Intelligence Layout: Asymmetric Bento */}
<section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
{/* Cash Flow Dynamics (Area Chart Simulation) */}
<div className="lg:col-span-8 glass-card p-10 rounded-lg">
<div className="flex justify-between items-start mb-12">
<div>
<h3 className="text-xl font-black tracking-tighter text-on-surface mb-1">Cash Flow Dynamics</h3>
<p className="text-[0.6875rem] text-on-surface-variant tracking-widest uppercase">Capital Inflow vs Operational Outflow</p>
</div>
<div className="flex gap-4">
<div className="flex items-center gap-2">
<span className="w-2 h-2 rounded-full bg-primary"></span>
<span className="text-[0.6rem] text-on-surface-variant uppercase tracking-widest">Inflow</span>
</div>
<div className="flex items-center gap-2">
<span className="w-2 h-2 rounded-full bg-error"></span>
<span className="text-[0.6rem] text-on-surface-variant uppercase tracking-widest">Outflow</span>
</div>
</div>
</div>
{/* Chart Placeholder with Editorial Style */}
<div className="relative h-64 w-full flex items-end gap-1">
{/* Simulated Area Graph background with gradients */}
<div className="absolute inset-0 flex items-end">
<svg className="w-full h-full opacity-30" preserveAspectRatio="none">
<defs>
<linearGradient id="primaryGradient" x1="0" x2="0" y1="0" y2="1">
<stop offset="0%" stopColor="#aaffdc" stopOpacity="0.8"></stop>
<stop offset="100%" stopColor="#aaffdc" stopOpacity="0"></stop>
</linearGradient>
</defs>
<path d="M0 200 Q 100 150, 200 180 T 400 100 T 600 120 T 800 50 L 800 256 L 0 256 Z" fill="url(#primaryGradient)"/>
<path d="M0 200 Q 100 150, 200 180 T 400 100 T 600 120 T 800 50" fill="none" stroke="#aaffdc" strokeWidth="2"/>
</svg>
</div>
{/* Axis Labels */}
<div className="absolute bottom-[-24px] w-full flex justify-between text-[0.6rem] text-on-surface-variant font-mono">
<span>JAN</span><span>FEB</span><span>MAR</span><span>APR</span><span>MAY</span><span>JUN</span><span>JUL</span>
</div>
<div className="absolute left-[-40px] h-full flex flex-col justify-between text-[0.6rem] text-on-surface-variant font-mono">
<span>$200K</span><span>$100K</span><span>$0</span>
</div>
</div>
</div>
{/* Allocation Intelligence */}
<div className="lg:col-span-4 glass-card p-10 rounded-lg flex flex-col">
<h3 className="text-xl font-black tracking-tighter text-on-surface mb-8">Allocation Intelligence</h3>
<div className="space-y-8 flex-1">
{/* Infrastructure */}
<div className="space-y-3">
<div className="flex justify-between items-center">
<span className="text-[0.6875rem] font-bold tracking-widest uppercase text-on-surface-variant">Infrastructure &amp; Cloud</span>
<span className="text-sm font-mono font-bold">$42.4K</span>
</div>
<div className="w-full h-1.5 bg-surface-container-highest rounded-full">
<div className="h-full bg-tertiary rounded-full shadow-[0_0_12px_rgba(117,224,255,0.4)]" style={{ 'width': '35%' }}></div>
</div>
<p className="text-[0.6rem] italic text-on-surface-variant opacity-60">Optimized via AWS Savings Plan</p>
</div>
{/* Talent */}
<div className="space-y-3">
<div className="flex justify-between items-center">
<span className="text-[0.6875rem] font-bold tracking-widest uppercase text-on-surface-variant">Talent &amp; Payroll</span>
<span className="text-sm font-mono font-bold">$89.2K</span>
</div>
<div className="w-full h-1.5 bg-surface-container-highest rounded-full">
<div className="h-full bg-primary-fixed rounded-full shadow-[0_0_12px_rgba(0,250,191,0.4)]" style={{ 'width': '72%' }}></div>
</div>
<p className="text-[0.6rem] italic text-on-surface-variant opacity-60">Full-time: 14 | Contract: 3</p>
</div>
{/* Marketing */}
<div className="space-y-3">
<div className="flex justify-between items-center">
<span className="text-[0.6875rem] font-bold tracking-widest uppercase text-on-surface-variant">Growth &amp; Marketing</span>
<span className="text-sm font-mono font-bold">$12.8K</span>
</div>
<div className="w-full h-1.5 bg-surface-container-highest rounded-full">
<div className="h-full bg-outline-variant rounded-full" style={{ 'width': '15%' }}></div>
</div>
<p className="text-[0.6rem] italic text-on-surface-variant opacity-60">Search Ads &amp; Content Production</p>
</div>
</div>
<button className="mt-8 py-3 rounded-full bg-primary-fixed text-on-primary-fixed text-[0.6875rem] font-black tracking-[0.2em] uppercase hover:scale-[1.02] transition-transform active:scale-[0.98]">
                        Full Allocation Audit
                    </button>
</div>
</section>
{/* Bottom Contextual Section */}
<section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
{/* AI Financial Insight */}
<div className="p-8 bg-tertiary-fixed/5 rounded-lg border-l-4 border-tertiary flex gap-6 items-start">
<span className="material-symbols-outlined text-tertiary text-3xl">psychology_alt</span>
<div>
<h4 className="text-xs font-bold tracking-widest uppercase text-tertiary mb-2">Obsidian Intelligence Insight</h4>
<p className="text-on-surface-variant leading-relaxed text-sm">
  {finData && scoreData
    ? `Based on ${stage} cohort data: avg burn $${Math.round(finData.avg_monthly_burn/1000)}k/mo, runway ${finData.avg_runway_months.toFixed(1)} months, MRR growth +${finData.avg_mrr_growth_rate.toFixed(1)}%. Financial risk at ${scoreData.financial_risk}%. ${scoreData.financial_risk > 55 ? 'Consider reducing burn to extend runway.' : 'Financials look healthy — maintain current trajectory.'}`
    : 'Loading AI financial intelligence…'}
</p>
</div>
</div>
{/* Strategic Checklist */}
<div className="glass-card p-8 rounded-lg flex items-center justify-between">
<div className="flex items-center gap-6">
<div className="w-12 h-12 rounded-full border border-primary/20 flex items-center justify-center">
<span className="material-symbols-outlined text-primary">verified</span>
</div>
<div>
<h4 className="text-sm font-bold text-on-surface">Fiscal Compliance Shield</h4>
<p className="text-[0.6875rem] text-on-surface-variant tracking-wider uppercase">Quarterly Tax &amp; Audit Ready</p>
</div>
</div>
<button className="px-6 py-2 rounded-full border border-outline-variant hover:border-primary-fixed text-[0.6rem] font-bold tracking-widest uppercase transition-all">
                        View Records
                    </button>
</div>
</section>
</main>
{/* Subtle Footer */}
<footer className="mt-auto p-12 flex justify-between items-center text-[0.65rem] text-on-surface-variant font-mono tracking-widest opacity-40 uppercase">
<span>Terminal ID: OBS-FIN-992</span>
<span>Last Sync: 12.04.24 14:32:01</span>
<span>Secure Node: Zurich-01</span>
</footer>
</div>

    </div>
  );
}
