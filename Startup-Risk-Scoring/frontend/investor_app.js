// API_URL is defined in auth.js
const token = getToken(); // Triggers redirect if not logged in

// Initialize Dashboard
async function init() {
    console.log("Initializing Investor Dashboard...");
    const role = localStorage.getItem("redthread_role");
    document.getElementById("userRoleBadge").innerText = role ? role.charAt(0).toUpperCase() + role.slice(1) : "Investor";

    try {
        const portfolioRes = await fetch(`${API_URL}/dashboard/portfolio`, {
            headers: { "Authorization": `Bearer ${token}` }
        });

        if (portfolioRes.ok) {
            const data = await portfolioRes.json();
            loadPortfolio(data);
            loadLeaderboard();
        } else {
            console.error("Server returned an error:", portfolioRes.status);
            alert("Failed to load portfolio intelligence. Check console for details.");
        }
    } catch (err) {
        console.error("Network or Script Error:", err);
    }
}

// Load Investor Tables
function loadPortfolio(data) {
    const table = document.querySelector("#portfolioTable tbody");
    if (!table) return;
    table.innerHTML = "";
    data.startups.forEach(s => {
        table.innerHTML += `<tr class="hover:bg-sovereign-card/50 transition-colors">
            <td class="px-5 py-4 text-xs font-medium text-zinc-200 border-b border-sovereign-border whitespace-nowrap"><div class="flex items-center gap-2"><div class="w-1.5 h-1.5 rounded-full ${s.score > 60 ? 'bg-amber-400' : 'bg-emerald'}"></div>${s.name}</div></td>
            <td class="px-5 py-4 text-[10px] font-mono text-sovereign-muted border-b border-sovereign-border whitespace-nowrap">${s.stage}</td>
            <td class="px-5 py-4 text-xs font-bold ${s.score > 80 ? 'text-crimson' : s.score > 60 ? 'text-amber-400' : 'text-emerald'} border-b border-sovereign-border whitespace-nowrap">${s.score}</td>
            <td class="px-5 py-4 text-xs font-mono text-zinc-400 border-b border-sovereign-border whitespace-nowrap">${s.behavioral}</td>
            <td class="px-5 py-4 text-xs font-mono text-zinc-400 border-b border-sovereign-border whitespace-nowrap">${s.organizational}</td>
            <td class="px-5 py-4 text-xs font-mono text-zinc-400 border-b border-sovereign-border whitespace-nowrap">${s.churn}</td>
            <td class="px-5 py-4 text-xs font-mono text-zinc-400 border-b border-sovereign-border whitespace-nowrap">${s.financial}</td>
        </tr>`;
    });
}

async function loadLeaderboard() {
    const res = await fetch(`${API_URL}/dashboard/leaderboard`, {
        headers: { "Authorization": `Bearer ${token}` }
    });
    if (!res.ok) return; 
    const data = await res.json();
    
    const table = document.querySelector("#leaderboardTable tbody");
    if (!table) return;
    table.innerHTML = "";
    data.leaderboard.forEach(s => {
        table.innerHTML += `<tr class="hover:bg-sovereign-card/50 transition-colors">
            <td class="px-5 py-4 text-[10px] font-mono text-sovereign-muted border-b border-sovereign-border w-16">#${s.rank}</td>
            <td class="px-5 py-4 text-xs font-medium text-zinc-200 border-b border-sovereign-border">${s.name}</td>
            <td class="px-5 py-4 text-xs font-bold font-mono ${s.score > 80 ? 'text-crimson' : s.score > 60 ? 'text-amber-400' : 'text-emerald'} border-b border-sovereign-border">${s.score}</td>
            <td class="px-5 py-4 text-[10px] font-mono border-b border-sovereign-border">
                <span class="px-2 py-0.5 rounded uppercase tracking-wider font-bold ${s.status === 'Critical' ? 'bg-crimson/15 text-crimson' : s.status === 'High' ? 'bg-amber-400/15 text-amber-400' : s.status === 'Moderate' ? 'bg-blue-400/15 text-blue-400' : 'bg-emerald/15 text-emerald'}">${s.status}</span>
            </td>
        </tr>`;
    });
}

function setupTabs() {
    const topTabs = document.querySelectorAll('.flex.items-center.gap-0 button');
    topTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            topTabs.forEach(t => {
                t.classList.remove('tab-active');
                t.classList.add('text-zinc-500', 'hover:text-zinc-300', 'border-b-2', 'border-transparent');
            });
            e.target.classList.add('tab-active');
            e.target.classList.remove('text-zinc-500', 'hover:text-zinc-300', 'border-b-2', 'border-transparent');
        });
    });

    const sidebarIcons = document.querySelectorAll('.sidebar-icon');
    sidebarIcons.forEach(icon => {
        icon.addEventListener('click', (e) => {
            sidebarIcons.forEach(i => i.classList.remove('active', 'text-zinc-400'));
            // Default inactive state is handled by CSS, no extra class needed.
            const clicked = e.currentTarget;
            clicked.classList.add('active', 'text-zinc-400');
        });
    });
}

// Boot up
setupTabs();
init();
