const API_URL = "http://127.0.0.1:8000";

async function handleAuth(event, type) {
    event.preventDefault();
    
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    
    let url = type === "login" ? `${API_URL}/auth/login` : `${API_URL}/auth/signup`;
    let options = {};

    if (type === "login") {
        const formData = new URLSearchParams();
        formData.append("username", email);
        formData.append("password", password);
        options = {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: formData
        };
    } else {
        const role = document.getElementById("role").value;
        options = {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password, role })
        };
    }

    try {
        const response = await fetch(url, options);
        const data = await response.json();

        if (response.ok) {
            const selectedRole = document.getElementById("role").value;
            if (type === "login" && selectedRole !== data.role) {
                alert(`Error: Role mismatch. You are registered as an ${data.role}.`);
                return;
            }

            localStorage.setItem("redthread_token", data.access_token);
            localStorage.setItem("redthread_role", data.role);
            alert(`${type} successful!`);
            
            if (data.role === "founder") {
                window.location.href = "founder_dashboard.html";
            } else {
                window.location.href = "investor_dashboard.html";
            }
        } else {
            alert(`Error: ${data.detail}`);
        }
    } catch (err) {
        alert("Server is offline.");
    }
}

function logout() {
    localStorage.removeItem("redthread_token");
    window.location.href = "index.html";
}

function getToken() {
   const token = localStorage.getItem("redthread_token");
    if (!token) {
        window.location.href = "index.html";
    }
    return token;
}

// Pre-fill role based on query parameter
window.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    const roleParam = params.get("role");
    const roleSelect = document.getElementById("role");
    if (roleSelect && roleParam && (roleParam === "founder" || roleParam === "investor")) {
        roleSelect.value = roleParam;
    }
});