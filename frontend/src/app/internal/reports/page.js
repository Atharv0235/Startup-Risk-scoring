"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";
import Link from "next/link";
import "./dashboard.css";

const API_BASE = "http://localhost:8000";

export default function ReportsDashboard() {
  const [scoreData, setScoreData] = useState(null);
  const [stage, setStage] = useState("Series A");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/score?stage=${encodeURIComponent(stage)}`);
        if (res.ok) setScoreData(await res.json());
      } catch (e) {
        console.warn('[RedThread Reports] API offline:', e.message);
      }
    };
    load();
  }, [stage]);
  useEffect(() => {
    // Add custom styles
    const style = document.createElement('style');
    style.innerHTML = `
        .material-symbols-outlined {
            font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
        .glass-card {
            background: rgba(38, 38, 38, 0.7);
            backdrop-filter: blur(40px);
            border-top: 1px solid rgba(170, 255, 220, 0.15);
        }
        .obsidian-glow {
            box-shadow: 0 0 50px rgba(0, 253, 193, 0.05);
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
      
{/* SideNavBar Anchor */}
<aside className="h-screen w-64 fixed left-0 top-0 bg-[#0e0e0e] border-r border-white/5 flex flex-col p-6 space-y-8 z-[60] obsidian-glow">
<div className="flex items-center space-x-3 mb-4">
<div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center">
<span className="material-symbols-outlined text-on-primary-fixed" style={{ 'fontVariationSettings': '"FILL" 1' }}>diamond</span>
</div>
<div>
<h1 className="text-2xl font-black tracking-tighter text-[#00fdc1]">Founder's Hub</h1>
<p className="text-[10px] uppercase tracking-[0.2em] text-on-surface-variant font-medium">Obsidian Dashboard</p>
</div>
</div>
<nav className="flex-1 space-y-2">
<Link className="flex items-center space-x-3 px-4 py-3 text-[#adaaaa] hover:text-[#00fdc1] hover:bg-[#262626]/30 transition-all duration-300 rounded-full group" href="/internal">
<span className="material-symbols-outlined text-xl">insights</span>
<span className="font-medium">Intelligence</span>
</Link>
<Link className="flex items-center space-x-3 px-4 py-3 text-[#adaaaa] hover:text-[#00fdc1] hover:bg-[#262626]/30 transition-all duration-300 rounded-full group" href="/internal/financials">
<span className="material-symbols-outlined text-xl">payments</span>
<span className="font-medium">Financials</span>
</Link>
<Link className="flex items-center space-x-3 px-4 py-3 text-[#adaaaa] hover:text-[#00fdc1] hover:bg-[#262626]/30 transition-all duration-300 rounded-full group" href="/internal/operations">
<span className="material-symbols-outlined text-xl">settings_applications</span>
<span className="font-medium">Operations</span>
</Link>
<Link className="flex items-center space-x-3 px-4 py-3 text-[#adaaaa] hover:text-[#00fdc1] hover:bg-[#262626]/30 transition-all duration-300 rounded-full group" href="#">
<span className="material-symbols-outlined text-xl">hub</span>
<span className="font-medium">Network</span>
</Link>
</nav>
<div className="pt-6 border-t border-white/5">
<div className="flex items-center space-x-4">
<img alt="Founder Profile" className="w-10 h-10 rounded-full object-cover grayscale hover:grayscale-0 transition-all cursor-pointer" data-alt="portrait of a focused professional male founder in a modern studio with dark dramatic lighting" src="https://lh3.googleusercontent.com/aida-public/AB6AXuASluMvkCk5cejNR4I1gwk_XI0FedPVNF4EyZGsN0ddc6J_YQR1VQIDzzZIw1115KlLK9iOaswztlojHV8f5sDNJ3aRaLFfmfBRBgCQFHWOsGH3bc-MZ2FXQOZ1AszFGBo1HVswLiCs2tNBPTN2JdISKgWxn9OnaIRt06H3StvV0qp74AkrJJFvppefIsaBuPNmJjjKDuBn0Myxn2vGJXhcFVPKKs0EU-wK3jEtel2RRQJTXfEtloitlv0DQiADlsd-3rk-LTtJLvc"/>
<div className="overflow-hidden">
<p className="text-sm font-bold truncate">Alex Sterling</p>
<p className="text-[10px] text-on-surface-variant truncate">Chief Executive</p>
</div>
</div>
</div>
</aside>
{/* Main Canvas */}
<main className="ml-64 min-h-screen">
{/* TopNavBar Anchor */}
<header className="w-full sticky top-0 z-50 bg-[#0e0e0e]/80 backdrop-blur-2xl border-b border-white/5 flex justify-between items-center px-12 py-4">
<div className="flex items-center space-x-12">
<span className="text-xl font-black text-[#00fdc1] tracking-tighter uppercase">Obsidian</span>
<nav className="hidden lg:flex items-center gap-6">
<Link className="text-[#adaaaa] hover:text-white pb-4 text-[11px] uppercase tracking-widest font-medium transition-all" href="/internal">Overview</Link>
<Link className="text-[#adaaaa] hover:text-white pb-4 text-[11px] uppercase tracking-widest font-medium transition-all" href="/internal/financials">Financials</Link>
<Link className="text-[#adaaaa] hover:text-white pb-4 text-[11px] uppercase tracking-widest font-medium transition-all" href="/internal/operations">Operations</Link>
<Link className="text-[#00fdc1] border-b-2 border-[#00fdc1] pb-4 text-[11px] uppercase tracking-widest font-medium" href="/internal/reports">Reports</Link>
</nav>
</div>
<div className="flex items-center space-x-6">
<div className="relative group">
<span className="material-symbols-outlined text-on-surface-variant group-hover:text-[#00fdc1] transition-all cursor-pointer">search</span>
</div>
<div className="relative group">
<span className="material-symbols-outlined text-on-surface-variant group-hover:text-[#00fdc1] transition-all cursor-pointer">notifications</span>
<span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full"></span>
</div>
<img alt="Founder Avatar" className="w-8 h-8 rounded-full border border-white/10" data-alt="close up of a professional face in high contrast lighting, moody obsidian aesthetic" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDJEX8uVHSgNcplaKPFXWb_fGK78MHRkv8GlXG6jx9c8zbKIoJl7HehE6ngR6dgaCXBrRgwFT5sxQ07N9xRXZW0F-qNdyJVEu4cycqmRJ-OPmWXr4ePNEsO0ECBnFOEEpaOiaMCkghbbo2ENXBYeUv7sCxXFHpUd2j-0wnzxAZuUTRrSXOpa7sZsaUwSuD126v73ibzNcNATtN4aeMVv8WhMWz4zRZYrDEiZmq1bM3BNZJ28CqyrFb7bYj7LFmeJyzrNI0O2kQnOjc"/>
</div>
</header>
{/* Content Shell */}
<div className="p-12 space-y-12 max-w-7xl mx-auto">
{/* Hero Section: Custom Report Builder */}
<section className="relative overflow-hidden rounded-lg bg-surface-container-low p-12 flex flex-col md:flex-row items-center justify-between border border-white/5">
<div className="z-10 relative max-w-xl">
<span className="inline-block px-3 py-1 bg-primary-container/10 text-primary-fixed text-[10px] font-bold tracking-[0.2em] uppercase rounded-full mb-6">Intelligence Suite</span>
<h2 className="text-5xl font-black tracking-tighter mb-6 leading-tight">Custom Report <br/><span className="text-primary-dim">Intelligence Builder.</span></h2>
<p className="text-on-surface-variant text-lg mb-8 leading-relaxed">Synthesize multi-vector financial data into high-fidelity executive summaries. Deploy AI-driven audits in seconds.</p>
<button className="bg-primary-fixed text-on-primary-fixed font-bold py-4 px-10 rounded-full flex items-center space-x-3 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300">
<span>Initialize Builder</span>
<span className="material-symbols-outlined" style={{ 'fontVariationSettings': '"FILL" 1' }}>auto_awesome</span>
</button>
</div>
<div className="relative mt-12 md:mt-0 w-full md:w-1/2 aspect-video glass-card rounded-lg overflow-hidden border border-white/10 obsidian-glow">
<img alt="Analytics Visualization" className="w-full h-full object-cover opacity-50 mix-blend-luminosity" data-alt="dark abstract data visualization with glowing teal lines and holographic interface elements on a black background" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBBTKcogOpyRw7bzkq7RW4B42DX8WtegQnAFQQ2iMvP9-7hZymjfWKQVK5APWwHBthKm0EH4EvcHBl6ElIxgNlGr97Kmgr0g9KDGDd2tCOn1pChj8bh2Ef0sektlWcn4AvnkJaFciOID2-RYdjMxMh4Q8ypIotZ__0znyhW2kciXHfU8Ow_Lug1QziJOwMH95AWD_EdOWoYlM1VULnCGz7hVul866rfC52NHSXFzsWskUQgEEqV8vQNBD3GSyjGEyj9_8k3N1uBWmA"/>
<div className="absolute inset-0 bg-gradient-to-tr from-surface via-transparent to-primary/10"></div>
</div>
</section>
{/* Metric Cards Bento Grid */}
<section className="grid grid-cols-1 md:grid-cols-3 gap-8">
{/* Risk Scores Overview Card */}
<div className="glass-card p-8 rounded-lg flex flex-col justify-between group cursor-default">
<div>
<div className="flex justify-between items-start mb-12">
<span className="text-[10px] font-bold tracking-[0.2em] uppercase text-on-surface-variant">RedThread Score</span>
<span className="material-symbols-outlined text-primary-dim group-hover:rotate-12 transition-transform">analytics</span>
</div>
<h3 className="text-6xl font-black tracking-tighter mb-2 italic">
  {scoreData ? scoreData.health_score : '—'}
</h3>
</div>
<div className="pt-4 border-t border-white/5 mt-4">
<p className="text-[10px] text-primary uppercase tracking-widest font-bold">
  {scoreData ? `Risk: ${scoreData.redthread_risk_score}% · ${stage}` : 'Loading…'}
</p>
</div>
</div>
{/* Intelligence Storage */}
<div className="glass-card p-8 rounded-lg flex flex-col justify-between group cursor-default">
<div>
<div className="flex justify-between items-start mb-12">
<span className="text-[10px] font-bold tracking-[0.2em] uppercase text-on-surface-variant">Data Vault Status</span>
<span className="material-symbols-outlined text-tertiary group-hover:scale-110 transition-transform">database</span>
</div>
<h3 className="text-6xl font-black tracking-tighter mb-2 italic">84<span className="text-2xl not-italic ml-1">%</span></h3>
</div>
<div className="w-full bg-surface-container-lowest h-1.5 rounded-full overflow-hidden mt-4">
<div className="bg-tertiary h-full w-[84%]" style={{ 'boxShadow': '0 0 10px rgba(117, 224, 255, 0.5)' }}></div>
</div>
</div>
{/* Quick Action Card */}
<div className="bg-primary-container p-8 rounded-lg flex flex-col justify-between hover:bg-primary-fixed transition-colors cursor-pointer group shadow-2xl shadow-primary/20">
<div>
<span className="text-[10px] font-bold tracking-[0.2em] uppercase text-on-primary-container">Priority Action</span>
<h3 className="text-3xl font-black tracking-tight text-on-primary-container mt-4 leading-tight">Generate <br/>Quarterly Audit</h3>
</div>
<div className="flex justify-end">
<span className="material-symbols-outlined text-5xl text-on-primary-container group-hover:translate-x-2 transition-transform">arrow_right_alt</span>
</div>
</div>
</section>
{/* Bottom Content Grid */}
<section className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
{/* Recent Reports Feed */}
<div className="lg:col-span-2 space-y-8">
<div className="flex justify-between items-end">
<h4 className="text-2xl font-black tracking-tight uppercase">Recent Reports</h4>
<a className="text-[10px] font-bold tracking-widest uppercase text-on-surface-variant hover:text-primary-dim transition-colors" href="#">View Archive</a>
</div>
<div className="space-y-4">
{/* Report Item 1 */}
<div className="surface-container-highest p-6 rounded-lg flex items-center justify-between border border-transparent hover:border-primary-dim/30 hover:bg-surface-variant transition-all duration-300 group">
<div className="flex items-center space-x-6">
<div className="w-12 h-12 rounded bg-surface-container-lowest flex items-center justify-center text-primary-dim">
<span className="material-symbols-outlined text-2xl" style={{ 'fontVariationSettings': '"FILL" 1' }}>description</span>
</div>
<div>
<p className="font-bold tracking-tight">Q3 Fiscal Velocity Audit</p>
<p className="text-[10px] text-on-surface-variant uppercase tracking-widest mt-1">Generated 2h ago • 14.2 MB</p>
</div>
</div>
<div className="flex items-center space-x-4 opacity-0 group-hover:opacity-100 transition-opacity">
<button className="p-2 hover:bg-surface-container-lowest rounded-full text-on-surface-variant hover:text-primary transition-all">
<span className="material-symbols-outlined">download</span>
</button>
<button className="p-2 hover:bg-surface-container-lowest rounded-full text-on-surface-variant hover:text-primary transition-all">
<span className="material-symbols-outlined">share</span>
</button>
</div>
</div>
{/* Report Item 2 */}
<div className="surface-container-highest p-6 rounded-lg flex items-center justify-between border border-transparent hover:border-primary-dim/30 hover:bg-surface-variant transition-all duration-300 group">
<div className="flex items-center space-x-6">
<div className="w-12 h-12 rounded bg-surface-container-lowest flex items-center justify-center text-tertiary">
<span className="material-symbols-outlined text-2xl" style={{ 'fontVariationSettings': '"FILL" 1' }}>pie_chart</span>
</div>
<div>
<p className="font-bold tracking-tight">Operational Overhead Breakdown</p>
<p className="text-[10px] text-on-surface-variant uppercase tracking-widest mt-1">Generated yesterday • 8.1 MB</p>
</div>
</div>
<div className="flex items-center space-x-4 opacity-0 group-hover:opacity-100 transition-opacity">
<button className="p-2 hover:bg-surface-container-lowest rounded-full text-on-surface-variant hover:text-primary transition-all">
<span className="material-symbols-outlined">download</span>
</button>
<button className="p-2 hover:bg-surface-container-lowest rounded-full text-on-surface-variant hover:text-primary transition-all">
<span className="material-symbols-outlined">share</span>
</button>
</div>
</div>
{/* Report Item 3 */}
<div className="surface-container-highest p-6 rounded-lg flex items-center justify-between border border-transparent hover:border-primary-dim/30 hover:bg-surface-variant transition-all duration-300 group">
<div className="flex items-center space-x-6">
<div className="w-12 h-12 rounded bg-surface-container-lowest flex items-center justify-center text-error">
<span className="material-symbols-outlined text-2xl" style={{ 'fontVariationSettings': '"FILL" 1' }}>analytics</span>
</div>
<div>
<p className="font-bold tracking-tight">Market Volatility Impact Study</p>
<p className="text-[10px] text-on-surface-variant uppercase tracking-widest mt-1">Generated 4 days ago • 22.5 MB</p>
</div>
</div>
<div className="flex items-center space-x-4 opacity-0 group-hover:opacity-100 transition-opacity">
<button className="p-2 hover:bg-surface-container-lowest rounded-full text-on-surface-variant hover:text-primary transition-all">
<span className="material-symbols-outlined">download</span>
</button>
<button className="p-2 hover:bg-surface-container-lowest rounded-full text-on-surface-variant hover:text-primary transition-all">
<span className="material-symbols-outlined">share</span>
</button>
</div>
</div>
</div>
</div>
{/* Scheduled Exports */}
<div className="space-y-8">
<div className="flex justify-between items-end">
<h4 className="text-2xl font-black tracking-tight uppercase">Scheduled</h4>
<button className="material-symbols-outlined text-on-surface-variant hover:text-primary-dim transition-all">add_circle</button>
</div>
<div className="space-y-6">
{/* Scheduled Card 1 */}
<div className="glass-card p-6 rounded-lg space-y-4">
<div className="flex justify-between items-start">
<span className="bg-surface-container-lowest px-2 py-1 text-[8px] font-black uppercase tracking-[0.2em] text-tertiary rounded">Daily Export</span>
<span className="text-[10px] font-bold text-on-surface-variant">08:00 AM</span>
</div>
<p className="font-bold text-sm tracking-tight">Active Burn Rate Sync</p>
<div className="flex -space-x-2">
<img className="w-8 h-8 rounded-full border-2 border-surface object-cover" data-alt="portrait of a professional woman with confident expression, minimalist dark background" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDY8fCbd-95emMtlcg4EpF_jxITvDGXTN5rwWeXfsXfDYl14uA6V7-d7hkw3PIo44djOOuEt6bHv1W_72rVJhB0yJVpM9cRL2noTpYdyex6uNF-CofK-8CHVv7HDjBp_vmbWlwC__kxyEopWxL4BtAci2WCrSGNapTOIIf2hOzog6dNyHF9n2cAMfGNGADocbpnbygHz8JRrv2uS-sQ6h5NCHWPb5D4sfe49YOFaTuSRaGNAvvRabIKyUD94gnR8HCsnPBn6IBQzIM"/>
<img className="w-8 h-8 rounded-full border-2 border-surface object-cover" data-alt="close up of a tech executive male in a modern corporate setting with deep shadows" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDKtm3mbv9wwm_jxE4sk37Q_C7ZnCJXTfHZru1Y5qZfHHOJBBSOVqRffUnltn5LzURoxKX_bNcgHsroBEM_ntvuEz6L0_3exwMbOB5g6YqgDvnKkGhqFQdzokmXMjg3qRGT7u9_hEXT8vIPN8XuqYRJu8J0tuq5OL-KUu7vNHvcLEBahJr1AW6oSdqG18B7uCItSaQpkydZuOw7-uJw6l0KiNa82c1wm1WlIvipEZ34flDP5p8fatMGEVBs-iYKmdiINkQVY5qgedk"/>
<div className="w-8 h-8 rounded-full border-2 border-surface bg-surface-variant flex items-center justify-center text-[10px] font-bold">+3</div>
</div>
</div>
{/* Scheduled Card 2 */}
<div className="glass-card p-6 rounded-lg space-y-4">
<div className="flex justify-between items-start">
<span className="bg-surface-container-lowest px-2 py-1 text-[8px] font-black uppercase tracking-[0.2em] text-primary rounded">Weekly Export</span>
<span className="text-[10px] font-bold text-on-surface-variant">Fri, 05:00 PM</span>
</div>
<p className="font-bold text-sm tracking-tight">Shareholder Profitability Digest</p>
<div className="flex -space-x-2">
<img className="w-8 h-8 rounded-full border-2 border-surface object-cover" data-alt="professional portrait of a man with glasses and serious expression, dark studio style" src="https://lh3.googleusercontent.com/aida-public/AB6AXuALz_hhMvnoJGwTMbQgEUKtKK6BjCfzSh3fF5ZkBVstbmgab_t4_NIxnqFhaLM2tMDXSfBORk3xpaTZgwlJzgoEwZW_UfUCh5QxbmC4zL_vj246-WTnK8IwDXZ64mSo-qpegapeHdAqAvr5CAcCEzK_hISPTkg374kOM-vdiejmKQy9U38lVjWpQ0EkRsfbzQv4tNjlqFHyh6pMfOuieEkDxCYnD2pEy4yUvSaMKigrXo50W6qw2b7wskPgboVM8tUCqZE6YmOl7dE"/>
<div className="w-8 h-8 rounded-full border-2 border-surface bg-surface-variant flex items-center justify-center text-[10px] font-bold">JD</div>
</div>
</div>
</div>
{/* AI Insights Panel */}
<div className="p-6 rounded-lg bg-tertiary-container/5 border border-tertiary/20">
<div className="flex items-center space-x-2 mb-4">
<span className="material-symbols-outlined text-tertiary" style={{ 'fontVariationSettings': '"FILL" 1' }}>auto_awesome</span>
<span className="text-[10px] font-bold uppercase tracking-widest text-tertiary">AI Observation</span>
</div>
<p className="text-xs text-on-surface-variant leading-relaxed">
  {scoreData
    ? `Behavioral risk: ${scoreData.behavioral_risk}%, Financial: ${scoreData.financial_risk}%, Org: ${scoreData.org_risk}%, Churn: ${scoreData.churn_risk}%. ${scoreData.health_score > 60 ? 'Overall trajectory is positive — reports indicate strong survival probability.' : 'Risk elevated — recommend generating a full due-diligence audit.'}`
    : 'Loading AI intelligence…'}
</p>
</div>
</div>
</section>
</div>
</main>
{/* FAB Action (Suppressed as per rules on Detail/Dashboard pages if needed, but keeping for Builder shortcut) */}
<div className="fixed bottom-8 right-8 z-[70]">
<button className="w-16 h-16 bg-primary-fixed text-on-primary-fixed rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 group">
<span className="material-symbols-outlined text-3xl font-bold group-hover:rotate-90 transition-transform">add</span>
</button>
</div>

    </div>
  );
}
