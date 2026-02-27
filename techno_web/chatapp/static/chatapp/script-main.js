function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);

    // Change icon (moon <-> sun)
    const btn = document.getElementById("theme-btn");
    if (btn) {
        btn.innerHTML = isDark
            ? '<i class="fa-solid fa-sun"></i>'
            : '<i class="fa-solid fa-moon"></i>';
    }
}

function getCSRFToken() {
    const meta = document.querySelector('meta[name="csrf-token"]');
    return meta ? meta.getAttribute("content") : null;
}

function getUpdateUsernameUrl() {
    const profile = document.getElementById("profile");
    return profile?.dataset.updateUrl || "/profile/update-username/";
}


function initThemeToggle() {
    const btn = document.getElementById("theme-btn");
    if (!btn) return;

    const root = document.documentElement; // <html>

    function setTheme(theme) {
        const isDark = theme === "dark";
        root.classList.toggle("dark", isDark);
        localStorage.setItem("theme", theme);

        // Optionnel: changer l'icône
        const icon = btn.querySelector("i");
        if (icon) {
            icon.classList.toggle("fa-moon", !isDark);
            icon.classList.toggle("fa-sun", isDark);
        }
    }

    // état initial (cohérent avec le script dans <head>)
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") {
        setTheme(saved);
    } else {
        // si rien sauvegardé, on garde ce que le <head> a décidé
        setTheme(root.classList.contains("dark") ? "dark" : "light");
    }

    btn.addEventListener("click", () => {
        const nowDark = root.classList.contains("dark");
        setTheme(nowDark ? "light" : "dark");
    });
}


window.addEventListener('DOMContentLoaded', () => {
    // Initialize data-id for existing salon elements
    initThemeToggle();
    initInlineUsernameEdit();
    const existingSalons = document.querySelectorAll('#salons-list a');
    
    existingSalons.forEach(el => {
        // Extract salon ID from href like /main/username/123/
        const match = el.href.match(/\/main\/[^\/]+\/(\d+)\//);
        if (match && !el.dataset.id) {
            el.dataset.id = match[1];
        }
    });

    // Launch salon loading loop
    setInterval(loadSalons, 1000);
});

function loadSalons() {
    fetch(`/salons/`)
        .then(res => {
            if (!res.ok) throw new Error("Erreur HTTP " + res.status);
            return res.json();
        })
        .then(data => {
            const box = document.getElementById("salons-list");
            const username = box.dataset.username;

            // Build DOM salons map
            const domSalons = {};
            document.querySelectorAll('#salons-list a[data-id]').forEach(el => {
                domSalons[el.dataset.id] = el;
            });

            // Add new salons if they don't exist in DOM
            data.forEach((salon, index) => {
                const idStr = salon.id.toString();
                
                if (!domSalons[idStr]) {
                    // Create new salon element
                    const a = document.createElement("a");
                    a.href = `/main/${username}/${salon.id}/`;
                    a.className = "salon-item";
                    a.dataset.id = idStr;
                    
                    // Add owner/invited label
                    const ownerLabel = salon.is_me_creator 
                        ? '<span style="color: red;">(Owner)</span>' 
                        : '<span style="color: green;">(Invited)</span>';
                    
                    a.innerHTML = `
                        <p>${salon.salon_name} ${ownerLabel}</p>
                        <p>${salon.created_at}</p>
                    `;
                    
                    // Insert at the correct position based on server order
                    if (index === 0) {
                        box.prepend(a);
                    } else {
                        const prevSalonId = data[index - 1].id.toString();
                        const prevElement = domSalons[prevSalonId];
                        if (prevElement && prevElement.nextSibling) {
                            box.insertBefore(a, prevElement.nextSibling);
                        } else if (prevElement) {
                            prevElement.after(a);
                        } else {
                            box.prepend(a);
                        }
                    }
                }
            });

            // Remove salons not in server response
            Object.keys(domSalons).forEach(id => {
                if (!data.find(salon => salon.id.toString() === id)) {
                    domSalons[id].remove();
                }
            });
        })
        .catch(err => console.error("Erreur loadSalons:", err));
}



function showProfileError(msg) {
    let el = document.getElementById("profile-error");
    if (!el) {
        el = document.createElement("div");
        el.id = "profile-error";
        el.style.position = "fixed";
        el.style.top = "85px";
        el.style.right = "20px";
        el.style.padding = "10px 12px";
        el.style.borderRadius = "10px";
        el.style.fontSize = "13px";
        el.style.fontWeight = "600";
        el.style.zIndex = "9999";
        el.style.background = "rgba(229,62,62,0.12)";
        el.style.border = "1px solid rgba(229,62,62,0.35)";
        el.style.color = "#e53e3e";
        document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.display = "block";
    clearTimeout(window.__profileErrTimer);
    window.__profileErrTimer = setTimeout(() => {
        el.style.display = "none";
    }, 2500);
}

function initInlineUsernameEdit() {
    const profile = document.getElementById("profile");
    const nameEl = document.getElementById("profile-username");
    if (!profile || !nameEl) return;

    let editing = false;

    function startEdit() {
        if (editing) return;
        editing = true;

        const current = document.getElementById("profile-username").textContent.trim();

        const input = document.createElement("input");
        input.type = "text";
        input.value = current;
        input.className = "text-input";
        input.style.width = "160px";
        input.style.padding = "0.45rem 0.8rem";
        input.style.borderRadius = "12px";

        const p = document.getElementById("profile-username");
        p.replaceWith(input);

        input.focus();
        input.select();

        function restore(value) {
            const newP = document.createElement("p");
            newP.id = "profile-username";
            newP.textContent = value;
            input.replaceWith(newP);
            editing = false;
        }   

        async function submit() {
            const newName = input.value.trim();

            if (!newName || newName.toLowerCase() === current.toLowerCase()) {
                restore(current);
                return;
            }

            try {
                const csrftoken = getCSRFToken();
                const body = new URLSearchParams();
                body.set("new_username", newName);

                const url = getUpdateUsernameUrl();

                const res = await fetch(url, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                        "X-CSRFToken": csrftoken
                    },
                    body: body.toString()
                });

                const contentType = res.headers.get("content-type") || "";
                if (!contentType.includes("application/json")) {
                    const text = await res.text();
                    console.error("Non-JSON response:", res.status, text.slice(0, 300));
                    if (res.status === 403) showProfileError("CSRF bloqué (403). Recharge la page.");
                    else showProfileError("Erreur serveur (réponse non JSON).");
                    input.focus();
                    input.select();
                    return;
                }

                const data = await res.json();

                if (!res.ok || !data.ok) {
                    if (data.error === "taken") showProfileError("Ce nom est déjà utilisé.");
                    else if (data.error === "too_short") showProfileError("Nom trop court (min 3).");
                    else if (data.error === "too_long") showProfileError("Nom trop long (max 20).");
                    else if (data.error === "invalid_chars") showProfileError("Caractères invalides (a-z, 0-9, . _ -).");
                    else if (data.error === "not_authenticated") showProfileError("Veuillez vous reconnecter.");
                    else showProfileError("Erreur: impossible de changer le nom.");

                    input.focus();
                    input.select();
                    return;
                }

                restore(data.username);

            } catch (e) {
                console.error("Update username failed:", e);
                showProfileError("Erreur réseau: " + (e.message || "inconnue"));
                input.focus();
            }

        }

        input.addEventListener("keydown", (e) => {
            if (e.key === "Enter") submit();
            if (e.key === "Escape") restore(current);
        });

        input.addEventListener("blur", submit);
    }

    profile.addEventListener("click", (e) => {
        // ignore click si c'est sur un lien/bouton/input
        const tag = (e.target.tagName || "").toLowerCase();
        if (tag === "a" || tag === "button" || tag === "input") return;
        startEdit();
    });
}
