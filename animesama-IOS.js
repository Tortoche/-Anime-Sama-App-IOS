// ==UserScript==
// @name         Anime-Sama Ultra (El Padrino Design)
// @namespace    https://github.com/ton-pseudo/anime-ultra
// @version      4.6
// @description  Design 1:1 index.html, AdBlock Smart Defuser & Sync PC.
// @author       Dev Fan
// @match        https://anime-sama.pw/*
// @match        https://anime-sama.fr/*
// @match        https://*/*
// @grant        GM.setValue
// @grant        GM.getValue
// @grant        GM.deleteValue
// @grant        GM.xmlHttpRequest
// @run-at       document-end
// @icon         https://raw.githubusercontent.com/Anime-Sama/IMG/img/autres/logo.png
// ==/UserScript==

(function() {
    'use strict';

    // --- CONFIGURATION ---
    const PREFS_KEY_DATA = "localStorageData";
    const LOGO_URL = "https://raw.githubusercontent.com/Anime-Sama/IMG/img/autres/logo.png";

    // Sécurité iframe
    if (window.top !== window.self) return;

    // --- 1. AD BLOCKER "DEFUSER" (Laisse passer le clic, tue la pub) ---
    function initAdBlocker() {
        console.log("🛡️ Anti-Pub Defuser activé");

        // A. Masquage visuel (CSS)
        const style = document.createElement('style');
        style.textContent = `
            #ads, .ads, .ad-banner, [id^='ad-'], [class^='ad-'],
            iframe[src*='google'], iframe[src*='doubleclick'], iframe[src*='outbrain'],
            .popup-container, .popover, .floating-ad, div[id*='taboola']
            { display: none !important; pointer-events: none !important; height: 0 !important; width: 0 !important; }
        `;
        document.head.appendChild(style);

        // B. Nettoyage silencieux (MutationObserver)
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1) {
                        if (node.tagName === 'IFRAME') {
                            const src = (node.src || '').toLowerCase();
                            if (src.includes('google') || src.includes('adservice') || src.includes('analytics')) {
                                node.remove();
                            }
                        }
                        // Suppression des overlays invisibles
                        if (getComputedStyle(node).position === 'absolute' && getComputedStyle(node).zIndex > 9999) {
                             if (node.id !== 'adminOverlay' && node.id !== 'btnAdmin' && node.id !== 'loadingLayout') {
                                node.style.pointerEvents = 'none';
                                node.style.display = 'none';
                            }
                        }
                    }
                });
            });
        });
        observer.observe(document.body, { childList: true, subtree: true });

        // C. LE DÉSAMORCEUR DE POPUPS (window.open)
        // On remplace la fonction native pour qu'elle ne fasse RIEN si c'est une pub.
        // Les lecteurs vidéo utilisent souvent window.open pour les pubs pop-under.
        const originalOpen = window.open;
        window.open = function(url, target, features) {
            console.log('🚫 Tentative de popup désamorcée :', url);
            return null; // On retourne null pour que le script pub pense avoir échoué ou réussi sans rien faire
        };

        // D. FILTRE DE NAVIGATION (Redirections de page)
        // On écoute les clics sur les liens AVANT qu'ils ne partent
        document.addEventListener('click', function(e) {
            const link = e.target.closest('a');

            // Si on clique sur un lien (ou un élément dans un lien)
            if (link) {
                const href = link.href.toLowerCase();
                // Liste Blanche : Domaines autorisés
                const whitelist = ['anime-sama', 'sibnet', 'sendvid', 'myvi', 'voe', 'vk', 'dailymotion'];
                const isSafe = whitelist.some(domain => href.includes(domain));

                // Si le lien ouvre une nouvelle page et n'est pas sûr -> BLOQUÉ
                if (link.target === '_blank' && !isSafe) {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log("🚫 Redirection pub bloquée vers :", href);
                }
            }
        }, true); // Capturing phase
    }

    // --- 2. ÉCRAN DE CHARGEMENT ---
    function showSplashScreen() {
        if (document.getElementById('loadingLayout')) return;

        const layout = document.createElement('div');
        layout.id = 'loadingLayout';
        layout.style = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background-color: #050b14; z-index: 9999999;
            display: flex; flex-direction: column; justify-content: center; align-items: center;
            font-family: 'Montserrat', sans-serif;
        `;

        layout.innerHTML = `
            <img src="${LOGO_URL}" style="width: 100px; height: 100px; margin-bottom: 25px; filter: drop-shadow(0 0 10px rgba(56, 189, 248, 0.5));">
            <div style="font-size: 18px; color: #FFFFFF; font-weight: 800; text-transform: uppercase; letter-spacing: 1px;">Chargement...</div>
        `;
        document.body.appendChild(layout);
    }

    // --- 3. LOGIQUE PRINCIPALE ---
    async function init() {
        // Injection de la police Montserrat
        const fontLink = document.createElement('link');
        fontLink.href = "https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800;900&display=swap";
        fontLink.rel = "stylesheet";
        document.head.appendChild(fontLink);

        const currentUrl = window.location.href;

        if (currentUrl.includes("anime-sama.pw")) {
            showSplashScreen();
            recupererLeVraiLien();
        } else if (!currentUrl.includes("google") && !currentUrl.includes("cloudflare")) {
            initAdBlocker();
            await gererSauvegardeEtRestauration();

            if (currentUrl.includes("/profil") || currentUrl.includes("/planning")) {
                injecterInterfaceAdmin();
            }
        }
    }

    function recupererLeVraiLien() {
        const btn = document.querySelector('a.btn-primary');
        if (btn) {
            window.location.href = btn.href;
        } else {
            setTimeout(recupererLeVraiLien, 500);
        }
    }

    // --- 4. SAUVEGARDE ---
    async function gererSauvegardeEtRestauration() {
        const backupDataStr = await GM.getValue(PREFS_KEY_DATA, "{}");
        let backupData = {};
        try { backupData = JSON.parse(backupDataStr); } catch(e) {}

        const localLength = localStorage.length;
        const backupLength = Object.keys(backupData).length;

        if (localLength < 2 && backupLength > 0) {
            console.log("♻️ Restauration...");
            for (const key in backupData) {
                localStorage.setItem(key, backupData[key]);
            }
            showToast("♻️ Données restaurées");
            setTimeout(() => window.location.reload(), 1500);
        } else if (localLength > 5) {
            let dataToSave = {};
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                dataToSave[key] = localStorage.getItem(key);
            }
            const currentDataStr = JSON.stringify(dataToSave);
            if (currentDataStr !== JSON.stringify(backupData)) {
                await GM.setValue(PREFS_KEY_DATA, currentDataStr);
            }
        }
    }

    // --- 5. INTERFACE ADMIN (TON DESIGN EXACT) ---
    function injecterInterfaceAdmin() {
        if (document.getElementById('btnAdmin')) return;

        // Styles CSS basés EXACTEMENT sur ton fichier index.html
        const style = document.createElement('style');
        style.textContent = `
            #btnAdmin {
                position: fixed; top: 100px; right: 20px;
                width: 55px; height: 55px; cursor: pointer; z-index: 999990;
                transition: transform 0.3s ease;
                filter: drop-shadow(0 0 10px rgba(14, 165, 233, 0.5));
                border-radius: 50%; border: 2px solid #0ea5e9;
                object-fit: cover; /* Important pour que l'image remplisse le rond */
            }
            #btnAdmin:hover { transform: scale(1.1); }

            #adminOverlay {
                position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                background-color: rgba(0, 0, 0, 0.85); /* Fond noir derrière assombri */
                z-index: 999999;
                display: none; justify-content: center; align-items: center;
                font-family: 'Montserrat', sans-serif;
            }

            .admin-card {
                background-color: #050b14; /* Le bleu très très sombre du fond */
                width: 90%; max-width: 450px;
                padding: 30px;
                border-radius: 20px;
                border: 1px solid #1c2533;
                display: flex; flex-direction: column; align-items: center;
                box-shadow: 0 10px 30px rgba(0,0,0,0.5);
                position: relative;
            }

            .logo-container {
                width: 100%; display: flex; justify-content: flex-start; margin-bottom: 20px;
            }

            .admin-logo {
                width: 50px; height: auto;
            }

            .admin-title {
                color: white; font-size: 16px; text-transform: uppercase;
                margin-bottom: 25px; font-weight: 600; letter-spacing: 0.5px;
            }

            .btn-option {
                width: 100%; padding: 18px; margin-bottom: 12px;
                background-color: transparent; border-radius: 10px;
                color: white; font-size: 14px; font-weight: 800;
                text-transform: uppercase; cursor: pointer; text-align: center;
                transition: 0.2s;
            }

            .btn-red {
                border: 2px solid #3d1a20; /* Rouge foncé/bordeaux */
                box-shadow: inset 0 0 10px rgba(61, 26, 32, 0.5);
            }
            .btn-red:hover { border-color: #ff4444; }

            .btn-blue-outline {
                border: 2px solid #0f2336; /* Bleu foncé */
                box-shadow: inset 0 0 10px rgba(15, 35, 54, 0.5);
            }
            .btn-blue-outline:hover { border-color: #1a3c5e; }

            .admin-divider {
                width: 100%; height: 1px; background-color: #1c2533; margin: 15px 0;
            }

            #importArea {
                width: 100%; height: 120px;
                background-color: #03060a; /* Presque noir */
                border: 1px solid #1c2533; border-radius: 10px;
                color: #a0a0a0; padding: 15px;
                font-family: 'Courier New', monospace; font-size: 12px;
                resize: none; outline: none; margin-bottom: 20px;
            }
            #importArea::placeholder { color: #555; }

            .btn-confirm {
                width: 100%; padding: 18px;
                background-color: #0ea5e9; /* Bleu cyan vif */
                color: #000; /* Texte NOIR */
                border: none; border-radius: 8px;
                font-size: 15px; font-weight: 900; /* Extra gras */
                text-transform: uppercase; cursor: pointer; margin-bottom: 25px;
            }
            .btn-confirm:hover { background-color: #38bdf8; }

            .btn-close {
                background: none; border: none; color: #64748b; /* Gris */
                font-weight: 900; text-transform: uppercase;
                font-size: 13px; cursor: pointer;
            }
            .btn-close:hover { color: white; }
        `;
        document.head.appendChild(style);

        // Bouton Flottant
        const img = document.createElement('img');
        img.src = LOGO_URL;
        img.id = 'btnAdmin';
        img.onclick = () => document.getElementById('adminOverlay').style.display = 'flex';
        document.body.appendChild(img);

        // Modal (Structure HTML exacte)
        const modal = document.createElement('div');
        modal.id = 'adminOverlay';
        modal.innerHTML = `
            <div class="admin-card">
                <div class="logo-container">
                    <img src="${LOGO_URL}" class="admin-logo">
                </div>

                <h1 class="admin-title">Options Administrateur</h1>

                <button id="btnReset" class="btn-option btn-red">
                    1. Vider l'historique (Reset)
                </button>

                <button id="btnExport" class="btn-option btn-blue-outline">
                    2. Exporter la progression <br>(Copier)
                </button>

                <button id="btnImport" class="btn-option btn-blue-outline">
                    3. Importer des données (Coller)
                </button>

                <div class="admin-divider"></div>

                <textarea id="importArea" placeholder="Collez votre JSON ici..."></textarea>

                <button id="btnConfirm" class="btn-confirm">
                    Confirmer l'importation
                </button>

                <button id="btnClose" class="btn-close">
                    Fermer
                </button>
            </div>
        `;
        document.body.appendChild(modal);

        // --- Logique JS des boutons ---

        // Fermer
        document.getElementById('btnClose').onclick = () => {
            document.getElementById('adminOverlay').style.display = 'none';
        };

        // 1. Reset
        document.getElementById('btnReset').onclick = async () => {
            if(confirm("⚠ WARNING : Cela va effacer tout ton historique. Sûr de toi ?")) {
                localStorage.clear();
                await GM.deleteValue(PREFS_KEY_DATA);
                window.location.reload();
            }
        };

        // 2. Exporter
        document.getElementById('btnExport').onclick = () => {
            let data = {};
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                data[key] = localStorage.getItem(key);
            }
            const json = JSON.stringify(data);

            // Méthode iOS la plus fiable pour copier
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(json).then(() => {
                    alert("✅ Données copiées !");
                }).catch(() => prompt("Copie ça :", json));
            } else {
                prompt("Copie ça :", json);
            }
        };

        // 3. Importer (Focus textarea)
        document.getElementById('btnImport').onclick = () => {
            document.getElementById('importArea').focus();
        };

        // Confirmer Importation
        document.getElementById('btnConfirm').onclick = async () => {
            const raw = document.getElementById('importArea').value;
            if (!raw) return;
            try {
                let clean = raw.trim();
                // Gestion double encodage (parfois ça arrive en copiant/collant)
                if (clean.startsWith('"') && clean.endsWith('"')) {
                    clean = JSON.parse(clean);
                }
                const data = JSON.parse(clean);

                localStorage.clear();
                for (const key in data) {
                    localStorage.setItem(key, data[key]);
                }
                await GM.setValue(PREFS_KEY_DATA, JSON.stringify(data));

                alert("📥 C'est bon, tout est chargé !");
                window.location.reload();
            } catch (e) {
                alert("❌ Erreur de format JSON.");
            }
        };
    }

    // --- UTILITAIRE : Toast ---
    function showToast(text) {
        const toast = document.createElement('div');
        toast.innerText = text;
        toast.style = `
            position: fixed; bottom: 50px; left: 50%; transform: translateX(-50%);
            background: rgba(14, 165, 233, 0.9); color: #000; padding: 12px 24px;
            border-radius: 8px; font-size: 14px; z-index: 1000000; font-weight: 800;
            box-shadow: 0 4px 15px rgba(0,0,0,0.5); font-family: 'Montserrat', sans-serif;
            text-transform: uppercase;
        `;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    init();

})();
