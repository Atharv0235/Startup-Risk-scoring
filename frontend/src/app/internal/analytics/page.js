"use client";
import React from 'react';
import Link from 'next/link';

export default function AnalyticsDashboard() {
  return (
    <div className="dark bg-[#0f1514] text-[#dee4e1] font-body selection:bg-primary-container selection:text-on-primary-container min-h-screen" style={{ fontFamily: "'Manrope', sans-serif" }}>
      {/* TopNavBar */}
      <header className="bg-[#0f1514] text-[#76d6d5] flex justify-between items-center px-8 h-16 w-full sticky top-0 z-50 border-b border-outline-variant/10">
        <div className="flex items-center gap-8">
          <h1 className="text-2xl font-bold font-serif text-[#76d6d5]">OpsConsole</h1>
          <nav className="hidden md:flex gap-6 items-center">
            <Link className="text-[#bdc9c8] font-medium hover:text-[#69dbad] transition-colors duration-200" href="/internal">Dashboard</Link>
            <Link className="text-[#76d6d5] border-b-2 border-[#76d6d5] pb-1 font-bold hover:text-[#69dbad] transition-colors duration-200" href="/internal/analytics">Analytics</Link>
            <Link className="text-[#bdc9c8] font-medium hover:text-[#69dbad] transition-colors duration-200" href="/internal/reports">Reports</Link>
            <a className="text-[#bdc9c8] font-medium hover:text-[#69dbad] transition-colors duration-200" href="#">Settings</a>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative group">
            <span className="material-symbols-outlined text-[#bdc9c8] group-hover:text-[#76d6d5] cursor-pointer">notifications</span>
          </div>
          <span className="material-symbols-outlined text-[#bdc9c8] hover:text-[#76d6d5] cursor-pointer">help_outline</span>
          <div className="h-8 w-8 rounded-full bg-surface-container-high flex items-center justify-center overflow-hidden">
            <img alt="User profile avatar" className="h-full w-full object-cover" data-alt="User profile avatar portrait" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDSAHrlxUQavfW-m-ePVkXzunTm86DD0rnEqhQlmfAlhZPtU-d9eR6hRBtMw-fhAubaAvwYZLQ0XOznfCbd0UzVZhRqCHmLoQByDGw6vuJXzRLRfznTB2GaBhp18YGJGYzF3MI8QarEKCAQMuLDZYGjS5TXn4jCXuW9nfkpxlBDVhPhAJPyhsPN8eKg56OJtOZ3A-1hH3aYch7rmTXyRLTQdgJCjfSBte9by_oSBfZ2d7jBov0Repq4b1Ja5xW5SsYpBLUX7R_vAB_e"/>
          </div>
        </div>
      </header>
      
      <div className="flex min-h-[calc(100vh-64px)]">
        {/* SideNavBar */}
        <aside className="bg-[#0f1514] text-[#76d6d5] flex flex-col h-[calc(100vh-64px)] w-64 py-6 px-4 gap-4 sticky top-16 hidden lg:flex border-r border-outline-variant/10">
          <div className="flex items-center gap-3 px-2 mb-4">
            <div className="h-10 w-10 rounded-xl bg-[#141c1b] flex items-center justify-center border border-outline-variant/20">
              <span className="material-symbols-outlined text-primary" data-icon="dashboard">dashboard</span>
            </div>
            <div>
              <div className="text-[#76d6d5] font-serif font-bold">Core Ops</div>
              <div className="text-[0.6875rem] uppercase tracking-widest text-[#bdc9c8] opacity-80">Active Session</div>
            </div>
          </div>
          <nav className="flex flex-col gap-1 flex-grow">
            <a className="flex items-center gap-3 px-3 py-2 text-[#bdc9c8] opacity-80 hover:bg-[#1a2120] hover:text-[#69dbad] transition-all duration-300 rounded-xl" href="#">
              <span className="material-symbols-outlined" data-icon="dashboard">dashboard</span>
              <span className="text-[0.6875rem] uppercase tracking-widest">Overview</span>
            </a>
            <a className="flex items-center gap-3 px-3 py-2 bg-[#1a2120] text-[#76d6d5] rounded-xl font-bold border-l-4 border-[#76d6d5] transition-all duration-300" href="#">
              <span className="material-symbols-outlined" data-icon="settings_input_component">settings_input_component</span>
              <span className="text-[0.6875rem] uppercase tracking-widest">Systems</span>
            </a>
            <a className="flex items-center gap-3 px-3 py-2 text-[#bdc9c8] opacity-80 hover:bg-[#1a2120] hover:text-[#69dbad] transition-all duration-300 rounded-xl" href="#">
              <span className="material-symbols-outlined" data-icon="router">router</span>
              <span className="text-[0.6875rem] uppercase tracking-widest">Infrastructure</span>
            </a>
            <a className="flex items-center gap-3 px-3 py-2 text-[#bdc9c8] opacity-80 hover:bg-[#1a2120] hover:text-[#69dbad] transition-all duration-300 rounded-xl" href="#">
              <span className="material-symbols-outlined" data-icon="terminal">terminal</span>
              <span className="text-[0.6875rem] uppercase tracking-widest">Logs</span>
            </a>
          </nav>
          <div className="mt-auto border-t border-outline-variant border-opacity-10 pt-4 flex flex-col gap-1">
            <a className="flex items-center gap-3 px-3 py-2 text-[#bdc9c8] opacity-80 hover:bg-[#1a2120] hover:text-[#69dbad] transition-all duration-300 rounded-xl" href="#">
              <span className="material-symbols-outlined" data-icon="support_agent">support_agent</span>
              <span className="text-[0.6875rem] uppercase tracking-widest">Support</span>
            </a>
            <Link className="flex items-center gap-3 px-3 py-2 text-[#bdc9c8] opacity-80 hover:bg-[#1a2120] hover:text-[#69dbad] transition-all duration-300 rounded-xl" href="/auth">
              <span className="material-symbols-outlined" data-icon="logout">logout</span>
              <span className="text-[0.6875rem] uppercase tracking-widest">Logout</span>
            </Link>
          </div>
        </aside>

        {/* Main Content Canvas */}
        <main className="flex-1 bg-surface-container-low p-8 overflow-y-auto">
          <header className="mb-10 max-w-5xl">
            <h2 className="text-4xl font-headline font-bold text-on-surface newsreader-tight mb-2">Historical Analytics</h2>
            <p className="text-on-surface-variant max-w-2xl leading-relaxed">Deep synthesis of system throughput and architectural resilience. A curated view of your ensemble health over the last 90 cycles.</p>
          </header>

          {/* Bento Grid */}
          <div className="grid grid-cols-12 gap-6 max-w-7xl">
            {/* Historical Trends (Large Hero Widget) */}
            <div className="col-span-12 lg:col-span-8 bg-surface-container rounded-xl p-6 flex flex-col gap-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-headline font-semibold text-on-surface">Historical Trends</h3>
                  <span className="text-[0.6875rem] label-technical text-secondary uppercase tracking-widest">Ensemble Health Index</span>
                </div>
                <div className="flex gap-2">
                  <button className="px-3 py-1 rounded-full bg-surface-container-highest text-[0.6875rem] label-technical uppercase text-on-surface font-bold tracking-widest">30D</button>
                  <button className="px-3 py-1 rounded-full bg-primary-container text-[0.6875rem] label-technical uppercase text-on-primary-container font-bold tracking-widest">90D</button>
                </div>
              </div>
              {/* SVG Chart Mock */}
              <div className="flex-1 min-h-[300px] relative flex items-end gap-1">
                <div className="absolute inset-0 border-b border-l border-outline-variant opacity-10"></div>
                {/* Generating a mock wave graph using CSS gradients or height blocks */}
                <div className="flex-1 h-[40%] bg-surface-container-highest rounded-t-lg transition-all hover:bg-primary-container opacity-40"></div>
                <div className="flex-1 h-[60%] bg-surface-container-highest rounded-t-lg transition-all hover:bg-primary-container opacity-40"></div>
                <div className="flex-1 h-[55%] bg-surface-container-highest rounded-t-lg transition-all hover:bg-primary-container opacity-40"></div>
                <div className="flex-1 h-[70%] bg-surface-container-highest rounded-t-lg transition-all hover:bg-primary-container opacity-40"></div>
                <div className="flex-1 h-[85%] bg-primary rounded-t-lg"></div>
                <div className="flex-1 h-[75%] bg-surface-container-highest rounded-t-lg transition-all hover:bg-primary-container opacity-40"></div>
                <div className="flex-1 h-[65%] bg-surface-container-highest rounded-t-lg transition-all hover:bg-primary-container opacity-40"></div>
                <div className="flex-1 h-[80%] bg-surface-container-highest rounded-t-lg transition-all hover:bg-primary-container opacity-40"></div>
                <div className="flex-1 h-[95%] bg-secondary rounded-t-lg"></div>
                <div className="flex-1 h-[70%] bg-surface-container-highest rounded-t-lg transition-all hover:bg-primary-container opacity-40"></div>
                <div className="flex-1 h-[50%] bg-surface-container-highest rounded-t-lg transition-all hover:bg-primary-container opacity-40"></div>
                <div className="flex-1 h-[45%] bg-surface-container-highest rounded-t-lg transition-all hover:bg-primary-container opacity-40"></div>
              </div>
            </div>

            {/* Burnout vs Output Density (Heatmap Widget) */}
            <div className="col-span-12 lg:col-span-4 bg-surface-container rounded-xl p-6 flex flex-col gap-6">
              <div>
                <h3 className="text-xl font-headline font-semibold text-on-surface">Burnout Density</h3>
                <span className="text-[0.6875rem] label-technical text-error uppercase tracking-widest">Stress Mapping</span>
              </div>
              <div className="grid grid-cols-5 grid-rows-5 gap-2 flex-1">
                {/* Heatmap Grid */}
                <div className="bg-surface-container-highest rounded-lg opacity-20"></div>
                <div className="bg-surface-container-highest rounded-lg opacity-40"></div>
                <div className="bg-secondary rounded-lg opacity-60"></div>
                <div className="bg-surface-container-highest rounded-lg opacity-30"></div>
                <div className="bg-surface-container-highest rounded-lg opacity-10"></div>
                
                <div className="bg-surface-container-highest rounded-lg opacity-50"></div>
                <div className="bg-primary-container rounded-lg"></div>
                <div className="bg-primary rounded-lg"></div>
                <div className="bg-surface-container-highest rounded-lg opacity-40"></div>
                <div className="bg-surface-container-highest rounded-lg opacity-20"></div>
                
                <div className="bg-surface-container-highest rounded-lg opacity-30"></div>
                <div className="bg-primary rounded-lg"></div>
                <div className="bg-secondary rounded-lg"></div>
                <div className="bg-primary-container rounded-lg"></div>
                <div className="bg-surface-container-highest rounded-lg opacity-10"></div>
                
                <div className="bg-surface-container-highest rounded-lg opacity-20"></div>
                <div className="bg-surface-container-highest rounded-lg opacity-40"></div>
                <div className="bg-primary-container rounded-lg"></div>
                <div className="bg-surface-container-highest rounded-lg opacity-30"></div>
                <div className="bg-surface-container-highest rounded-lg opacity-10"></div>
                
                <div className="bg-surface-container-highest rounded-lg opacity-10"></div>
                <div className="bg-surface-container-highest rounded-lg opacity-20"></div>
                <div className="bg-surface-container-highest rounded-lg opacity-30"></div>
                <div className="bg-surface-container-highest rounded-lg opacity-20"></div>
                <div className="bg-surface-container-highest rounded-lg opacity-10"></div>
              </div>
              <div className="flex justify-between items-center text-[0.6875rem] label-technical uppercase tracking-widest text-on-surface-variant font-bold">
                <span>Low Velocity</span>
                <span>High Friction</span>
              </div>
            </div>

            {/* Node Breakdown (List/Table Widget) */}
            <div className="col-span-12 bg-surface-container rounded-xl p-8 overflow-hidden">
              <div className="flex justify-between items-end mb-8">
                <div>
                  <h3 className="text-2xl font-headline font-semibold text-on-surface">Node Breakdown</h3>
                  <p className="text-sm text-on-surface-variant">Granular status of individual processing clusters.</p>
                </div>
                <button className="text-primary text-sm font-medium hover:underline">Download CSV</button>
              </div>
              <div className="w-full space-y-4">
                {/* Node Row */}
                <div className="flex items-center p-4 bg-surface-container-low rounded-xl group hover:bg-surface-container-high transition-colors">
                  <div className="w-12 h-12 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container mr-4">
                    <span className="material-symbols-outlined">hub</span>
                  </div>
                  <div className="flex-grow grid grid-cols-4 items-center gap-4">
                    <div>
                      <div className="text-on-surface font-semibold">Alpha-01</div>
                      <div className="text-[0.6875rem] label-technical tracking-widest text-on-surface-variant uppercase">Eu-West Edge</div>
                    </div>
                    <div>
                      <div className="text-on-surface">98.4%</div>
                      <div className="text-[0.6875rem] label-technical tracking-widest text-on-surface-variant uppercase">Uptime</div>
                    </div>
                    <div>
                      <div className="text-secondary">Optimal</div>
                      <div className="text-[0.6875rem] label-technical tracking-widest text-on-surface-variant uppercase">System State</div>
                    </div>
                    <div className="text-right">
                      <span className="material-symbols-outlined text-outline cursor-pointer hover:text-primary">more_vert</span>
                    </div>
                  </div>
                </div>

                {/* Node Row */}
                <div className="flex items-center p-4 bg-surface-container-low rounded-xl group hover:bg-surface-container-high transition-colors">
                  <div className="w-12 h-12 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container mr-4">
                    <span className="material-symbols-outlined">dns</span>
                  </div>
                  <div className="flex-grow grid grid-cols-4 items-center gap-4">
                    <div>
                      <div className="text-on-surface font-semibold">Sigma-09</div>
                      <div className="text-[0.6875rem] label-technical tracking-widest text-on-surface-variant uppercase">Us-East Central</div>
                    </div>
                    <div>
                      <div className="text-on-surface">82.1%</div>
                      <div className="text-[0.6875rem] label-technical tracking-widest text-on-surface-variant uppercase">Uptime</div>
                    </div>
                    <div>
                      <div className="text-primary">Throttled</div>
                      <div className="text-[0.6875rem] label-technical tracking-widest text-on-surface-variant uppercase">System State</div>
                    </div>
                    <div className="text-right">
                      <span className="material-symbols-outlined text-outline cursor-pointer hover:text-primary">more_vert</span>
                    </div>
                  </div>
                </div>

                {/* Node Row */}
                <div className="flex items-center p-4 bg-surface-container-low rounded-xl group hover:bg-surface-container-high transition-colors">
                  <div className="w-12 h-12 rounded-full bg-surface-container-highest flex items-center justify-center text-on-surface mr-4">
                    <span className="material-symbols-outlined">memory</span>
                  </div>
                  <div className="flex-grow grid grid-cols-4 items-center gap-4">
                    <div>
                      <div className="text-on-surface font-semibold">Delta-Lite</div>
                      <div className="text-[0.6875rem] label-technical tracking-widest text-on-surface-variant uppercase">Ap-South Node</div>
                    </div>
                    <div>
                      <div className="text-on-surface">99.9%</div>
                      <div className="text-[0.6875rem] label-technical tracking-widest text-on-surface-variant uppercase">Uptime</div>
                    </div>
                    <div>
                      <div className="text-secondary">Optimal</div>
                      <div className="text-[0.6875rem] label-technical tracking-widest text-on-surface-variant uppercase">System State</div>
                    </div>
                    <div className="text-right">
                      <span className="material-symbols-outlined text-outline cursor-pointer hover:text-primary">more_vert</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
