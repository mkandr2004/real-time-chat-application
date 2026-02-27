// Globals
let salonId = null;
let messagesDiv = null;
let memberElements = null;
let lastMessageId = 0;

function getCSRFToken() {
    const meta = document.querySelector('meta[name="csrf-token"]');
    return meta ? meta.getAttribute("content") : null;
}

function getUpdateUsernameUrl() {
    const profile = document.getElementById("profile");
    return profile?.dataset.updateUrl || "/profile/update-username/";
}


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
    // Elements principaux
    initThemeToggle();
    initInlineUsernameEdit();
    scrollToBottom();
    messagesDiv = document.getElementById('messages');
    const messagesListDiv = document.getElementById('messages-list');
    salonId = messagesListDiv.dataset.salonId;

    // Initialize lastMessageId from existing messages
    const messageElements = document.querySelectorAll('#messages-list .message');
    messageElements.forEach(msg => {
        const id = parseInt(msg.dataset.id);
        if (id > lastMessageId) lastMessageId = id;
    });

    // **CRITICAL: Initialize data-id for ALL existing salon elements**
    const existingSalons = document.querySelectorAll('#salons-list a');
    console.log('Found existing salons:', existingSalons.length);
    
    existingSalons.forEach(el => {
        const match = el.href.match(/\/(\d+)\//);
        if (match && !el.dataset.id) {
            el.dataset.id = match[1];
            console.log('Set data-id:', match[1], 'for salon:', el.textContent.trim());
        }
    });

    // Scroll initial
    scrollToBottom();

    // Scroll après envoi de message
    const form = document.getElementById('text-area');
    form.addEventListener('submit', (e) => {
        setTimeout(scrollToBottom, 100);
    });

    // ========================================
    // EMOJI PICKER CODE
    // ========================================
    const emojiIcon = document.querySelector('.emoji-icon');
    const messageInput = document.querySelector('input[name="my_message"]');
    
    // Create emoji picker container
    const emojiPicker = document.createElement('div');
    emojiPicker.className = 'emoji-picker';
    emojiPicker.style.display = 'none';
    
    // Popular emojis categorized
    const emojiCategories = {
        'Smileys': ['😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃', '😉', '😊', '😇', '🥰', '😍', '🤩', '😘', '😗', '😚', '😙', '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '🤥', '😌', '😔', '😪', '🤤', '😴'],
        'Emotions': ['😷', '🤒', '🤕', '🤢', '🤮', '🤧', '🥵', '🥶', '😵', '🤯', '🤠', '🥳', '😎', '🤓', '🧐', '😕', '😟', '🙁', '☹️', '😮', '😯', '😲', '😳', '🥺', '😦', '😧', '😨', '😰', '😥', '😢', '😭', '😱', '😖', '😣', '😞', '😓', '😩', '😫', '🥱'],
        'Gestures': ['👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '💪'],
        'Hearts': ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟'],
        'Animals': ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🐤', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🐛', '🦋', '🐌', '🐞', '🐢', '🐍', '🦎', '🐙', '🦑', '🦀', '🐡', '🐠', '🐟', '🐬', '🐳', '🐋', '🦈', '🐊', '🐅', '🐆', '🦓', '🦍', '🦧', '🐘', '🦛', '🦏', '🐪', '🐫', '🦒', '🦘', '🐃', '🐂', '🐄', '🐎', '🐖', '🐏', '🐑', '🦙', '🐐', '🦌', '🐕', '🐩', '🦮', '🐈', '🐓', '🦃', '🦚', '🦜', '🦢', '🦩', '🕊️', '🐇', '🦝', '🦨', '🦡', '🦦', '🦥', '🐁', '🐀', '🐿️', '🦔'],
        'Food': ['🍏', '🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🍈', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🍅', '🍆', '🥑', '🥦', '🥬', '🥒', '🌶️', '🌽', '🥕', '🧄', '🧅', '🥔', '🍠', '🥐', '🥯', '🍞', '🥖', '🥨', '🧀', '🥚', '🍳', '🧈', '🥞', '🧇', '🥓', '🥩', '🍗', '🍖', '🦴', '🌭', '🍔', '🍟', '🍕', '🥪', '🥙', '🧆', '🌮', '🌯', '🥗', '🥘', '🍝', '🍜', '🍲', '🍛', '🍣', '🍱', '🥟', '🦪', '🍤', '🍙', '🍚', '🍘', '🍥', '🥠', '🥮', '🍢', '🍡', '🍧', '🍨', '🍦', '🥧', '🧁', '🍰', '🎂', '🍮', '🍭', '🍬', '🍫', '🍿', '🍩', '🍪', '🌰', '🥜', '🍯'],
        'Activities': ['⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🏓', '🏸', '🏒', '🏑', '🥍', '🏏', '🥅', '⛳', '🏹', '🎣', '🤿', '🥊', '🥋', '🎽', '🛹', '🛷', '⛸️', '🥌', '🎿', '⛷️', '🏂', '🏋️', '🤼', '🤸', '🤺', '⛹️', '🤾', '🏌️', '🏇', '🧘', '🏊', '🤽', '🚣', '🧗', '🚴', '🚵', '🎪', '🎭', '🎨', '🎬', '🎤', '🎧', '🎼', '🎹', '🥁', '🎷', '🎺', '🎸', '🪕', '🎻', '🎲', '♟️', '🎯', '🎳', '🎮', '🎰', '🧩']
    };
    
    // Build emoji picker HTML
    let pickerHTML = '<div class="emoji-categories">';
    for (const [category, emojis] of Object.entries(emojiCategories)) {
        pickerHTML += `<div class="emoji-category">
            <div class="emoji-category-title">${category}</div>
            <div class="emoji-grid">`;
        emojis.forEach(emoji => {
            pickerHTML += `<span class="emoji-item">${emoji}</span>`;
        });
        pickerHTML += '</div></div>';
    }
    pickerHTML += '</div>';
    
    emojiPicker.innerHTML = pickerHTML;
    document.body.appendChild(emojiPicker);
    
    // Toggle emoji picker
    emojiIcon.addEventListener('click', (e) => {
        e.stopPropagation();
        const isVisible = emojiPicker.style.display === 'block';
        emojiPicker.style.display = isVisible ? 'none' : 'block';
        
        if (!isVisible) {
            // Position the picker near the icon
            const rect = emojiIcon.getBoundingClientRect();
            emojiPicker.style.position = 'absolute';
            emojiPicker.style.bottom = rect.top - 500 + 'px';
            emojiPicker.style.left = rect.left - 250 + 'px';
        }
    });
    
    // Add emoji to input when clicked
    emojiPicker.addEventListener('click', (e) => {
        if (e.target.classList.contains('emoji-item')) {
            const emoji = e.target.textContent;
            const cursorPos = messageInput.selectionStart;
            const textBefore = messageInput.value.substring(0, cursorPos);
            const textAfter = messageInput.value.substring(cursorPos);
            messageInput.value = textBefore + emoji + textAfter;
            messageInput.focus();
            messageInput.selectionStart = messageInput.selectionEnd = cursorPos + emoji.length;
        }
    });

    // Hide emoji picker when clicking outside
    document.addEventListener('click', (e) => {
        if (!emojiIcon.contains(e.target) && !emojiPicker.contains(e.target)) {
            emojiPicker.style.display = 'none';
        }
    });
    
    // ========================================
    // END OF EMOJI PICKER CODE
    // ========================================

    // ========================================
    // MODAL CODE
    // ========================================
    
    // Member removal confirmation modal
    let formToSubmit = null;

    const modal = document.getElementById('remove-member-modal');
    const modalConfirm = document.getElementById('modal-confirm');
    const modalCancel = document.getElementById('modal-cancel');
    const memberUsernameSpan = document.getElementById('member-username');

    // Intercept all remove member form submissions
    document.addEventListener('submit', (e) => {
        if (e.target.classList.contains('remove-member-form')) {
            e.preventDefault();
            
            // Get username from data attribute
            const username = e.target.dataset.username;
            
            // Update modal with username
            memberUsernameSpan.textContent = username;
            
            // Store the form reference
            formToSubmit = e.target;
            
            // Show modal
            modal.classList.add('show');
        }
    });

    modalConfirm.addEventListener('click', () => {
        if (formToSubmit) {
            formToSubmit.submit();
            formToSubmit = null;
        }
        modal.classList.remove('show');
    });

    modalCancel.addEventListener('click', () => {
        formToSubmit = null;
        modal.classList.remove('show');
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            formToSubmit = null;
            modal.classList.remove('show');
        }
    });

    // ========================================
    // END OF MODAL CODE
    // ========================================

    // launch message loading loop
    setInterval(loadMessages, 1000);
    // launch member loading loop
    setInterval(loadMembers, 1000);
    // launch salon loading loop
    setInterval(loadSalons, 1000);
}); 

// Scroll to bottom
function scrollToBottom() {
    if (!messagesDiv) return;
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

// load new messages from server
function loadMessages() {
    if (!salonId) return;

    // Fetch ALL messages to detect deletions
    fetch(`/messages/${salonId}/`)
        .then(res => {
            if (!res.ok) throw new Error("Erreur HTTP " + res.status);
            return res.json();
        })
        .then(data => {
            const box = document.getElementById("messages-list");

            // Build server messages map
            const serverMessages = {};
            data.forEach(msg => {
                serverMessages[msg.id] = msg;
            });

            // Build DOM messages map
            const domMessages = {};
            document.querySelectorAll('#messages-list .message').forEach(el => {
                domMessages[el.dataset.id] = el;
            });

            // Add new messages
            data.forEach(message => {
                if (!domMessages[message.id]) {
                    const div = document.createElement("div");
                    div.className = `message ${message.is_me ? "me" : "other"}`;
                    div.dataset.id = message.id;
                    div.innerHTML = `
                        ${message.can_delete ? `
                        <form method="post" class="remove-message-form">
                            <input type="hidden" name="remove_message" value="${message.id}">
                            <button type="submit" class="message-delete-btn">
                                <i class="fas fa-trash-alt"></i>
                            </button>
                        </form>` : ""}
                        <div class="message-header">
                            <span class="username">${message.username}</span>
                        </div>
                        <p class="message-text">${message.text}</p>
                        <span class="time">${message.time}</span>
                    `;
                    box.appendChild(div);
                    
                    // Update lastMessageId
                    lastMessageId = Math.max(lastMessageId, message.id);
                    
                    // Scroll to new message
                    scrollToBottom();
                }
            });

            // Remove deleted messages
            Object.keys(domMessages).forEach(id => {
                if (!serverMessages[id]) {
                    domMessages[id].remove();
                }
            });
        })
        .catch(err => console.error("Erreur loadMessages:", err));
}

function isNearBottom(container, threshold = 120) {
    if (!container) return true;
    const distance = container.scrollHeight - container.scrollTop - container.clientHeight;
    return distance < threshold;
}

// load members from server
function loadMembers() {
    if (!salonId) return;

    fetch(`/members/${salonId}/`)
        .then(res => {
            if (!res.ok) throw new Error("Erreur HTTP " + res.status);
            return res.json();
        })
        .then(data => {
            const box = document.getElementById("members-list");

            const shouldStickToBottom = isNearBottom(messagesDiv);
            // Build DOM members map
            const domMembers = {};
            document.querySelectorAll('#members-list .member-item').forEach(el => {
                domMembers[el.dataset.id] = el;
            });

            // Add new members if they don't exist in DOM
            data.forEach(member => {
                if (!domMembers[member.id]) {
                    const div = document.createElement("div");
                    div.className = `member-item ${member.is_me ? "member-focused" : ""}`;
                    div.dataset.id = member.id;
                    div.innerHTML = `
                        <p>${member.is_creator ? "👑" : "👤"} ${member.username_text} ${member.is_me ? "(Vous)" : ""}</p>
                        ${member.can_remove ? `
                            <form method="post" class="remove-member-form">
                                <input type="hidden" name="remove_member" value="${member.id}">
                                <input type="submit" value="🚫" name="Remove_member" class="btn remove-btn">
                            </form>` : ""}
                    `;
                    box.appendChild(div);

                    if (shouldStickToBottom) scrollToBottom();

                    div.querySelectorAll("img.chat-image").forEach(img => {
                        if (!img.complete) {
                            img.addEventListener("load", () => {
                                if (isNearBottom(messagesDiv)) scrollToBottom();
                            }, { once: true });
                        }
                    });
                }
            });

            // Remove members not in server response
            Object.keys(domMembers).forEach(id => {
                if (!data.find(member => member.id == id)) {
                    domMembers[id].remove();
                }
            });
        })
        .catch(err => console.error("Erreur loadMembers:", err));
}

function loadSalons() {
    fetch(`/salons/`)
        .then(res => {
            if (!res.ok) throw new Error("Erreur HTTP " + res.status);
            return res.json();
        })
        .then(data => {
            const box = document.getElementById("salons-list");
            const username = box.dataset.username;
            
            // Get current salon ID from messages-list (the salon we're currently viewing)
            const currentSalonId = document.getElementById('messages-list')?.dataset.salonId;

            // Build DOM salons map
            const domSalons = {};
            document.querySelectorAll('#salons-list a[data-id]').forEach(el => {
                domSalons[el.dataset.id] = el;
            });

            // Add new salons if they don't exist in DOM
            data.forEach((salon, index) => {
                const idStr = salon.id.toString();
                const isFocused = idStr === currentSalonId;
                
                if (!domSalons[idStr]) {
                    // Create new salon element
                    const a = document.createElement("a");
                    a.href = `/main/${username}/${salon.id}/`;
                    a.className = `salon-item ${isFocused ? "focused-salon" : ""}`;
                    a.dataset.id = idStr;
                    a.innerHTML = `
                        <p>${salon.salon_name} ${salon.is_me_creator ? "<span style='color: red;'>(Owner)</span>" : "<span style='color: green;'>(Invited)</span>"}</p>
                        <p>${salon.created_at}</p>
                    `;
                    
                    // Insert at the correct position based on server order
                    if (index === 0) {
                        box.prepend(a); // Add to top for most recent
                    } else {
                        // Find the previous salon in the server data and insert after it
                        const prevSalonId = data[index - 1].id.toString();
                        const prevElement = domSalons[prevSalonId];
                        if (prevElement && prevElement.nextSibling) {
                            box.insertBefore(a, prevElement.nextSibling);
                        } else if (prevElement) {
                            prevElement.after(a);
                        } else {
                            box.prepend(a); // Fallback to prepend
                        }
                    }
                } else {
                    // Update focus for existing salon
                    if (isFocused) {
                        domSalons[idStr].classList.add("focused-salon");
                    } else {
                        domSalons[idStr].classList.remove("focused-salon");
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

function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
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

