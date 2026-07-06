// API_URL is defined in auth.js
const token = getToken(); // Triggers redirect if not logged in
let riskChart = null;

// Initialize
async function init() {
    const role = localStorage.getItem("redthread_role");
    document.getElementById("userRoleBadge").innerText = role ? role.charAt(0).toUpperCase() + role.slice(1) : "Founder";

    try {
        const res = await fetch(`${API_URL}/startups/mine`, {
            headers: { "Authorization": `Bearer ${token}` }
        });
        if (res.ok) {
            const data = await res.json();
            if (data.has_startup) {
                const s = data.startup;
                // Prefill Registration Section (Optional, could just hide it)
                document.getElementById("reg_startup_id").value = s.id;
                document.getElementById("reg_name").value = s.name;
                document.getElementById("reg_stage").value = s.stage;

                // Prefill Metrics Section
                document.getElementById("startup_id").value = s.id;
                document.getElementById("stage").value = s.stage;
                document.getElementById("github_repo").value = s.github_repo;
                document.getElementById("github_token").value = s.github_token;
                document.getElementById("stripe_secret_key").value = s.stripe_secret_key;
                document.getElementById("slack_bot_token").value = s.slack_token;
                document.getElementById("openai_api_key").value = s.openai_api_key;
            }
        }
    } catch (err) {
        console.error("Failed to fetch startup data", err);
    }
}

// 1. Handle Startup Registration
document.getElementById("registrationForm")?.addEventListener("submit", async function (e) {
    e.preventDefault();
    
    const data = {
        id: document.getElementById("reg_startup_id").value,
        name: document.getElementById("reg_name").value,
        stage: document.getElementById("reg_stage").value
    };

    const res = await fetch(`${API_URL}/startups/`, {
        method: "POST",
        headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });

    if (res.ok) {
        alert("Startup registered! You can now submit metrics.");
        document.getElementById("registrationForm").reset();
        // Auto-fill the metric submission form so the user doesn't have to manual copy-paste
        document.getElementById("startup_id").value = data.id;
        document.getElementById("stage").value = data.stage;
    } else {
        const err = await res.json();
        alert(`Error: ${err.detail}`);
    }
});

// Auto-fill functionality for integrations testing
document.getElementById("autoFillBtn")?.addEventListener("click", function (e) {
    e.preventDefault();
    if (!document.getElementById("startup_id").value) {
        document.getElementById("startup_id").value = "demo-startup";
    }
    document.getElementById("github_repo").value = "facebook/react";
    document.getElementById("github_token").value = "demo";
    document.getElementById("stripe_secret_key").value = "sk_test_1234demo";
    document.getElementById("slack_bot_token").value = "xoxb-demo";
    document.getElementById("openai_api_key").value = "demo";
});

// Manual Override UI Toggle
document.getElementById("toggleManualOverride")?.addEventListener("change", function(e) {
    const section = document.getElementById("manualMetricsSection");
    if (e.target.checked) section.classList.remove("hidden");
    else section.classList.add("hidden");
});

// Auto-Fill Manual Metrics (The Fallback)
document.getElementById("autoFillManualBtn")?.addEventListener("click", function(e) {
    e.preventDefault();
    document.getElementById("burnout_score").value = "0.85";
    document.getElementById("stability_score").value = "0.40";
    document.getElementById("execution_velocity").value = "0.55";
    document.getElementById("attrition_risk").value = "0.75";
    document.getElementById("pipeline_velocity").value = "0.45";
    document.getElementById("deal_aging_score").value = "0.60";
    document.getElementById("monthly_burn").value = "35000";
    document.getElementById("runway_months").value = "8.5";
    document.getElementById("burn_volatility").value = "0.12";
    document.getElementById("mrr_growth_rate").value = "0.08";
});

// 2. Handle Scoring Submission (Founders)
document.getElementById("riskForm")?.addEventListener("submit", async function (e) {
    e.preventDefault();
    
    // Changing button text to show loading because API integrations take time
    const submitBtn = e.target.querySelector("button[type='submit']");
    const originalText = submitBtn.innerText;
    submitBtn.innerText = "Analyzing Live Data... ⌛";
    submitBtn.disabled = true;

    const data = {
        startup_id: document.getElementById("startup_id").value,
        stage: document.getElementById("stage").value,
        github_repo: document.getElementById("github_repo").value,
        github_token: document.getElementById("github_token").value,
        stripe_secret_key: document.getElementById("stripe_secret_key").value,
        slack_token: document.getElementById("slack_bot_token").value,
        openai_api_key: document.getElementById("openai_api_key").value,
        
        // Manual Metrics Fallback Base
        burnout_score: parseFloat(document.getElementById("burnout_score").value) || 0.5,
        stability_score: parseFloat(document.getElementById("stability_score").value) || 0.5,
        execution_velocity: parseFloat(document.getElementById("execution_velocity").value) || 0.5,
        attrition_risk: parseFloat(document.getElementById("attrition_risk").value) || 0.5,
        pipeline_velocity: parseFloat(document.getElementById("pipeline_velocity").value) || 0.5,
        deal_aging_score: parseFloat(document.getElementById("deal_aging_score").value) || 0.5,
        monthly_burn: parseFloat(document.getElementById("monthly_burn").value) || 10000,
        runway_months: parseFloat(document.getElementById("runway_months").value) || 12,
        burn_volatility: parseFloat(document.getElementById("burn_volatility").value) || 0.1,
        mrr_growth_rate: parseFloat(document.getElementById("mrr_growth_rate").value) || 0.0
    };

    const res = await fetch(`${API_URL}/scoring/`, {
        method: "POST",
        headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });

    const result = await res.json();
    submitBtn.innerText = originalText;
    submitBtn.disabled = false;
    
    if (!res.ok) return alert(`Error: ${result.detail || "Submission failed"}`);

    document.getElementById("result").classList.remove("hidden");
    document.getElementById("riskInsights").classList.remove("hidden"); // Show insights
    document.getElementById("finalScore").innerText = result.redthread_score;

    // Display Drivers
    const driverList = document.getElementById("driverList");
    driverList.innerHTML = result.primary_drivers.map(d => `<li>${d.toUpperCase()}</li>`).join("");

    // Display Explanations & Recs
    document.getElementById("riskExplanation").innerText = result.why_this_is_happening.join(" ");
    document.getElementById("riskRecommendations").innerText = result.recommended_actions.join(" ");

    loadTimeline(data.startup_id);
});

// 3. Chart.js Timeline
async function loadTimeline(startup_id) {
    const res = await fetch(`${API_URL}/dashboard/startup/${startup_id}/timeline`, {
        headers: { "Authorization": `Bearer ${token}` }
    });
    const data = await res.json();
    
    const labels = data.points.map(p => p.timestamp.split("T")[0]);
    const scores = data.points.map(p => p.score);

    const ctx = document.getElementById("riskChart");
    if (riskChart) riskChart.destroy();
    
    riskChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: "Risk Score History",
                data: scores,
                borderColor: "#ef4444",
                tension: 0.3,
                fill: false
            }]
        },
        options: { responsive: true, scales: { y: { min: 0, max: 100 } } }
    });
}

// 4. Tab UI logic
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
            
            // Mock alert for missing sections just to show interactivity
            if (e.target.innerText !== "Overview") {
                // Do something or just pretend it's changing
            }
        });
    });

    const sidebarLinks = document.querySelectorAll('.sidebar-link');
    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            sidebarLinks.forEach(l => {
                if(l.innerText !== "Register Project" && l.innerText !== "Submit Metrics") {
                    l.classList.remove('active', 'text-zinc-400');
                    l.classList.add('text-zinc-500');
                }
            });
            const clicked = e.currentTarget;
            if(clicked.innerText !== "Register Project" && clicked.innerText !== "Submit Metrics") {
                clicked.classList.add('active', 'text-zinc-400');
                clicked.classList.remove('text-zinc-500');
            }
        });
    });
}

// Boot up
setupTabs();
init();
