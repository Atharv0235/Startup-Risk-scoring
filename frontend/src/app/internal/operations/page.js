"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";
import Link from "next/link";
import "./dashboard.css";

const API_BASE = "http://localhost:8000";

export default function OperationsDashboard() {
  const [orgData, setOrgData] = useState(null);
  const [behData, setBehData] = useState(null);
  const [stage, setStage] = useState("Series A");

  useEffect(() => {
    const load = async () => {
      try {
        const [oRes, bRes] = await Promise.all([
          fetch(`${API_BASE}/api/org?stage=${encodeURIComponent(stage)}`),
          fetch(`${API_BASE}/api/behavioral?stage=${encodeURIComponent(stage)}`),
        ]);
        if (oRes.ok) setOrgData(await oRes.json());
        if (bRes.ok) setBehData(await bRes.json());
      } catch (e) {
        console.warn('[RedThread Ops] API offline:', e.message);
      }
    };
    load();
  }, [stage]);
  useEffect(() => {
    // Add custom styles
    const style = document.createElement('style');
    style.innerHTML = `
      .glass-card {
        background: rgba(38, 38, 38, 0.7);
        backdrop-filter: blur(24px);
        border-top: 0.5px solid rgba(170, 255, 220, 0.2);
      }
      .neon-glow {
        box-shadow: 0 0 48px 0 rgba(0, 234, 178, 0.1);
      }
      .custom-scrollbar::-webkit-scrollbar {
        width: 4px;
      }
      .custom-scrollbar::-webkit-scrollbar-track {
        background: #0e0e0e;
      }
      .custom-scrollbar::-webkit-scrollbar-thumb {
        background: #262626;
        border-radius: 10px;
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
<aside className="h-screen w-64 fixed left-0 top-0 bg-[#0e0e0e] border-r border-white/5 flex flex-col p-6 space-y-8 z-50 shadow-[0_0_50px_rgba(0,253,193,0.05)]">
<div className="flex flex-col space-y-1">
<span className="text-2xl font-black tracking-tighter text-[#00fdc1]">Founder's Hub</span>
<span className="text-[10px] uppercase tracking-[0.2em] text-on-surface-variant font-bold">Obsidian Dashboard</span>
</div>
<nav className="flex-1 space-y-2">
{/* Intelligence */}
<Link className="flex items-center space-x-3 px-4 py-3 text-[#adaaaa] hover:text-[#00fdc1] hover:bg-[#262626]/30 transition-all duration-300 rounded-full active:scale-95 group" href="/internal">
<span className="material-symbols-outlined text-xl">insights</span>
<span className="text-sm font-medium">Intelligence</span>
</Link>
{/* Financials */}
<Link className="flex items-center space-x-3 px-4 py-3 text-[#adaaaa] hover:text-[#00fdc1] hover:bg-[#262626]/30 transition-all duration-300 rounded-full active:scale-95 group" href="/internal/financials">
<span className="material-symbols-outlined text-xl">payments</span>
<span className="text-sm font-medium">Financials</span>
</Link>
{/* Operations (ACTIVE) */}
<Link className="flex items-center space-x-3 px-4 py-3 text-[#00fdc1] font-bold bg-[#262626]/50 backdrop-blur-xl rounded-full scale-[0.98] transition-transform duration-200 group" href="/internal/operations">
<span className="material-symbols-outlined text-xl">settings_applications</span>
<span className="text-sm font-medium">Operations</span>
</Link>
{/* Network */}
<Link className="flex items-center space-x-3 px-4 py-3 text-[#adaaaa] hover:text-[#00fdc1] hover:bg-[#262626]/30 transition-all duration-300 rounded-full active:scale-95 group" href="#">
<span className="material-symbols-outlined text-xl">hub</span>
<span className="text-sm font-medium">Network</span>
</Link>
</nav>
<div className="pt-6 border-t border-white/5 flex items-center space-x-3">
<img alt="Founder Profile" className="w-10 h-10 rounded-full border border-primary/20" data-alt="Portrait of a visionary tech founder in high-contrast cinematic lighting with a minimalist tech background" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBJ0EsuksWNs9rJ9eOZ7OmX8DlnMLNYnh7sEY7J722fZfkM5twEmiQTYoo5Zav_IjRA6SqVh4O63U6gSetdh1eNY4ZxsUZQ3B_iBNG30LO-NR729f3YirURnQ2mDNMepmbd6niINHg1TGVeWrkD4AbVvx22kKIrnQVisMwmnrr93mWV-cuwGFQeEfR4ZjakjwzzkBCLEV96T9qI4K5aqEybtJmLQHbP-tDd027oIwrQWmxlTdP1h4oaeuEgvcFRZSdF4fHgctmUnqU"/>
<div className="flex flex-col">
<span className="text-xs font-bold text-on-surface">Alex Obsidian</span>
<span className="text-[10px] text-on-surface-variant">Primary Admin</span>
</div>
</div>
</aside>
{/* Main Canvas */}
<main className="ml-64 w-[calc(100%-16rem)] h-screen overflow-y-auto custom-scrollbar">
{/* TopNavBar Anchor */}
<header className="flex justify-between items-center px-12 py-4 w-full bg-[#0e0e0e]/80 backdrop-blur-2xl border-b border-white/5 sticky top-0 z-40">
<div className="flex items-center space-x-8">
<span className="text-xl font-black text-[#00fdc1] tracking-tighter">Obsidian</span>
<nav className="hidden lg:flex items-center gap-6">
<Link className="text-[#adaaaa] hover:text-white pb-4 text-[11px] uppercase tracking-widest font-medium transition-all" href="/internal">Overview</Link>
<Link className="text-[#adaaaa] hover:text-white pb-4 text-[11px] uppercase tracking-widest font-medium transition-all" href="/internal/financials">Financials</Link>
<Link className="text-[#00fdc1] border-b-2 border-[#00fdc1] pb-4 text-[11px] uppercase tracking-widest font-medium" href="/internal/operations">Operations</Link>
<Link className="text-[#adaaaa] hover:text-white pb-4 text-[11px] uppercase tracking-widest font-medium transition-all" href="/internal/reports">Reports</Link>
</nav>
</div>
<div className="flex items-center space-x-6">
<div className="relative group">
<span className="absolute inset-y-0 left-3 flex items-center text-on-surface-variant group-focus-within:text-primary transition-colors">
<span className="material-symbols-outlined text-sm">search</span>
</span>
<input className="bg-surface-container-lowest border-none rounded-full py-1.5 pl-10 pr-4 text-[10px] tracking-widest focus:ring-1 focus:ring-primary/40 w-48 text-on-surface transition-all placeholder:text-on-surface-variant/50" placeholder="QUERY SYSTEM..." type="text"/>
</div>
<div className="flex items-center space-x-4">
<button className="text-on-surface-variant hover:text-primary transition-all">
<span className="material-symbols-outlined">notifications</span>
</button>
<img alt="Founder Avatar" className="w-8 h-8 rounded-full bg-surface-container-highest" data-alt="Abstract minimalist digital profile representation with teal accents and sleek geometric forms" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBM0J595jCxncfiBFpfiT3oKHjmmesw4uJWDPeGaGDmUAqSeS37t30LjfpKqYXOZ5SHMN-N5TKelmydf7rt7U3OrT-d0b7e5vCV7rDqcckJvG4v3x6h_xJYN0LO7dV9i1zQWgUsPcQtBfJXvXn-4POmviBpH9sqijaNACbxqT__AfAizWqjjx509oLTS4fWQrDQoNzHmelpxP4wXr-CVtMT0LM8XBwkWmF-V-TS6Oe4JvPOQc5OdoJ_SJ6-Mvv2ikjGDbfiMpEOxwI"/>
</div>
</div>
</header>
{/* Content Body */}
<div className="p-12 space-y-12">
{/* Hero Operational Metrics (Bento Grid) */}
<section className="grid grid-cols-12 gap-6">
{/* Large Storage Anchor */}
<div className="col-span-12 lg:col-span-7 glass-card p-8 rounded-lg flex flex-col justify-between neon-glow min-h-[320px]">
<div>
<span className="text-[0.6875rem] font-bold tracking-[0.1em] uppercase text-on-surface-variant">Storage Utilization</span>
<div className="mt-4 flex items-baseline space-x-4">
<h1 className="text-6xl font-black tracking-[-0.04em] text-on-surface">4.2 <span className="text-2xl text-primary">TB</span></h1>
<span className="text-primary-dim font-semibold text-sm">+12% vs last cycle</span>
</div>
</div>
<div className="mt-8 space-y-4">
<div className="flex justify-between text-[10px] tracking-widest uppercase text-on-surface-variant">
<span>Primary Partition</span>
<span>84% Capacity</span>
</div>
<div className="w-full h-1.5 bg-surface-container-lowest rounded-full overflow-hidden">
<div className="h-full bg-gradient-to-r from-primary to-primary-dim w-[84%]"></div>
</div>
</div>
</div>
{/* Execution Velocity — real data */}
<div className="col-span-12 lg:col-span-5 space-y-6">
<div className="glass-card p-6 rounded-lg h-1/2 flex items-center justify-between">
<div className="space-y-1">
<span className="text-[0.6875rem] font-bold tracking-[0.1em] uppercase text-on-surface-variant">Execution Velocity</span>
<div className="text-3xl font-bold">
  {orgData ? orgData.avg_execution_velocity.toFixed(2) : '—'}
  <span className="text-sm font-normal text-on-surface-variant"> / 1.0</span>
</div>
</div>
<div className="w-24 h-12 flex items-end space-x-1">
{orgData && Array.from({length:5}, (_,i) => (
  <div key={i} className="w-full bg-primary-fixed rounded-sm"
    style={{height: `${(0.5 + orgData.avg_execution_velocity * 0.5 + (i % 3) * 0.1) * 48}px`,
    opacity: 0.4 + i * 0.15}}></div>
))}
{!orgData && <div className="w-full bg-primary/20 h-full rounded-sm"></div>}
</div>
</div>
<div className="glass-card p-6 rounded-lg h-1/2 flex items-center justify-between">
<div className="space-y-1">
<span className="text-[0.6875rem] font-bold tracking-[0.1em] uppercase text-on-surface-variant">Attrition Risk</span>
<div className="text-3xl font-bold">
  {orgData ? `${(orgData.avg_attrition_risk * 100).toFixed(1)}` : '—'}
  <span className="text-sm font-normal text-on-surface-variant">%</span>
</div>
</div>
<div className="flex items-center space-x-2 text-tertiary">
<span className="material-symbols-outlined">waves</span>
<span className="text-[10px] font-bold tracking-widest uppercase">
  {orgData ? (orgData.avg_attrition_risk < 0.4 ? 'Healthy' : 'Elevated') : 'Live'}
</span>
</div>
</div>
</div>
</section>
{/* Custom Report Builder Section */}
<section className="space-y-6">
<div className="flex items-end justify-between">
<h2 className="text-2xl font-bold tracking-tight text-on-surface">Custom Report Builder</h2>
<span className="text-[10px] tracking-[0.2em] uppercase text-on-surface-variant mb-1">Operational Engine v2.0</span>
</div>
<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
{/* Configurator Card */}
<div className="md:col-span-2 glass-card p-8 rounded-lg space-y-8">
<div className="grid grid-cols-2 gap-8">
<div className="space-y-4">
<label className="text-[10px] tracking-[0.1em] uppercase text-on-surface-variant block">Primary Metric</label>
<div className="bg-surface-container-lowest p-4 rounded-md border border-outline-variant/20 flex justify-between items-center group cursor-pointer hover:border-primary/40 transition-colors">
<span className="text-sm font-semibold">Fiscal Drift</span>
<span className="material-symbols-outlined text-primary text-sm">check_circle</span>
</div>
</div>
<div className="space-y-4">
<label className="text-[10px] tracking-[0.1em] uppercase text-on-surface-variant block">Secondary Parameter</label>
<div className="bg-surface-container-lowest p-4 rounded-md border border-outline-variant/20 flex justify-between items-center group cursor-pointer hover:border-primary/40 transition-colors">
<span className="text-sm font-semibold">Velocity</span>
<span className="material-symbols-outlined text-on-surface-variant text-sm group-hover:text-primary">radio_button_unchecked</span>
</div>
</div>
</div>
<div className="pt-4 flex justify-end space-x-4">
<button className="px-6 py-2 rounded-full border border-outline-variant text-[10px] font-bold uppercase tracking-widest text-on-surface-variant hover:text-white transition-colors">Clear Engine</button>
<button className="px-8 py-2 rounded-full bg-primary-fixed text-on-primary-fixed text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all flex items-center space-x-2">
<span>Initialize Build</span>
<span className="material-symbols-outlined text-xs">bolt</span>
</button>
</div>
</div>
{/* AI Insight Card */}
<div className="bg-tertiary-container/5 border border-tertiary/10 p-8 rounded-lg flex flex-col justify-between backdrop-blur-sm">
<div className="space-y-4">
<span className="material-symbols-outlined text-tertiary">auto_awesome</span>
<p className="text-sm text-tertiary/80 leading-relaxed font-medium">
  {orgData && behData
    ? `${stage} cohort: execution velocity ${orgData.avg_execution_velocity.toFixed(2)}, pipeline velocity ${orgData.avg_pipeline_velocity.toFixed(2)}, burnout score ${(behData.avg_burnout_score * 100).toFixed(1)}%. ${behData.avg_burnout_score > 0.6 ? 'Burnout risk elevated — consider workload rebalancing.' : 'Team operating within healthy bounds.'}`
    : 'Loading operational intelligence…'}
</p>
</div>
<a className="text-[10px] font-bold uppercase tracking-widest text-tertiary flex items-center group" href="#">
                            LEARN MORE
                            <span className="material-symbols-outlined text-sm ml-2 group-hover:translate-x-1 transition-transform">arrow_forward</span>
</a>
</div>
</div>
</section>
{/* Reports & Exports Lists */}
<section className="grid grid-cols-1 lg:grid-cols-2 gap-12">
{/* Recent Reports */}
<div className="space-y-6">
<div className="flex items-center space-x-4">
<h3 className="text-sm font-bold tracking-[0.1em] uppercase text-on-surface">Recent Reports</h3>
<div className="h-[1px] flex-1 bg-outline-variant/20"></div>
</div>
<div className="space-y-4">
{/* Report Item */}
<div className="flex items-center justify-between p-4 bg-surface-container-high/40 rounded-lg hover:bg-surface-container-highest transition-colors group">
<div className="flex items-center space-x-4">
<div className="w-10 h-10 rounded bg-surface-container-lowest flex items-center justify-center text-primary">
<span className="material-symbols-outlined">description</span>
</div>
<div>
<div className="text-sm font-bold">Q3_Efficiency_Audit.pdf</div>
<div className="text-[10px] text-on-surface-variant uppercase tracking-tighter">Generated 2h ago • 4.5MB</div>
</div>
</div>
<button className="opacity-0 group-hover:opacity-100 transition-opacity">
<span className="material-symbols-outlined text-on-surface-variant hover:text-white">download</span>
</button>
</div>
{/* Report Item */}
<div className="flex items-center justify-between p-4 bg-surface-container-high/40 rounded-lg hover:bg-surface-container-highest transition-colors group border-l-2 border-primary-dim">
<div className="flex items-center space-x-4">
<div className="w-10 h-10 rounded bg-surface-container-lowest flex items-center justify-center text-primary">
<span className="material-symbols-outlined">data_object</span>
</div>
<div>
<div className="text-sm font-bold">Fiscal_Drift_Log.json</div>
<div className="text-[10px] text-on-surface-variant uppercase tracking-tighter">Generated 5h ago • 1.2MB</div>
</div>
</div>
<button className="opacity-0 group-hover:opacity-100 transition-opacity">
<span className="material-symbols-outlined text-on-surface-variant hover:text-white">download</span>
</button>
</div>
</div>
</div>
{/* Scheduled Exports */}
<div className="space-y-6">
<div className="flex items-center space-x-4">
<h3 className="text-sm font-bold tracking-[0.1em] uppercase text-on-surface">Scheduled Exports</h3>
<div className="h-[1px] flex-1 bg-outline-variant/20"></div>
</div>
<div className="space-y-4">
{/* Export Item */}
<div className="flex items-center justify-between p-4 border border-outline-variant/10 rounded-lg">
<div className="flex items-center space-x-4">
<div className="w-2 h-2 rounded-full bg-primary-fixed"></div>
<div>
<div className="text-sm font-bold">Weekly Performance Snapshot</div>
<div className="text-[10px] text-on-surface-variant uppercase tracking-widest">Next Run: Mon 08:00 UTC</div>
</div>
</div>
<span className="text-[10px] font-black text-on-surface-variant bg-surface-container-highest px-2 py-1 rounded">S3 BUCKET</span>
</div>
{/* Export Item */}
<div className="flex items-center justify-between p-4 border border-outline-variant/10 rounded-lg">
<div className="flex items-center space-x-4">
<div className="w-2 h-2 rounded-full bg-secondary"></div>
<div>
<div className="text-sm font-bold">Daily Node Latency Log</div>
<div className="text-[10px] text-on-surface-variant uppercase tracking-widest">Next Run: T-minus 4h</div>
</div>
</div>
<span className="text-[10px] font-black text-on-surface-variant bg-surface-container-highest px-2 py-1 rounded">WEBHOOK</span>
</div>
</div>
</div>
</section>
</div>
{/* Subtle Footer Signature */}
<footer className="px-12 py-12 flex justify-between items-center opacity-30 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-700">
<span className="text-[9px] tracking-[0.5em] uppercase font-black">Secure Obsidian Core // Encryption Active</span>
<span className="text-[9px] tracking-[0.5em] uppercase font-black">Build 9.2.1-Final</span>
</footer>
</main>

    </div>
  );
}
