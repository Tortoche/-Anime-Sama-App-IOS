// ==UserScript==
// @name         Anime-Sama (Android Clone) 🤖
// @namespace    https://github.com/ton-pseudo/anime-clone
// @version      3.1
// @description  Réplique exacte de l'app Android : Redirection, Sync stricte et Menu Admin (Fix JSON).
// @author       El Patrón
// @match        https://anime-sama.pw/*
// @match        https://anime-sama.fr/*
// @match        https://*/*
// @grant        GM.setValue
// @grant        GM.getValue
// @grant        GM.deleteValue
// @grant        GM.xmlHttpRequest
// @run-at       document-end
// @icon         https://anime-sama.fr/template/images/logo_court.png
// ==/UserScript==

(function() {
    'use strict';

    // --- 🌵 CONSTANTES 🌵 ---
    const PREFS_KEY_DATA = "localStorageData";

    // Sécurité iframe
    if (window.top !== window.self) return;

    console.log("🌮 Anime-Sama Clone v3.1 : Ready to cook!");

    // --- 🎨 1. LE SPLASH SCREEN ---
    function showSplashScreen() {
        if (document.getElementById('loadingLayout')) return;

        const layout = document.createElement('div');
        layout.id = 'loadingLayout';
        layout.style = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background-color: #1a1a1a; z-index: 99999;
            display: flex; flex-direction: column; justify-content: center; align-items: center;
            font-family: sans-serif;
        `;

        layout.innerHTML = `
            <img src="https://anime-sama.fr/template/images/logo_court.png" style="width: 120px; height: 120px; margin-bottom: 20px; border-radius: 20px;">
            <div style="font-size: 18px; color: #FFFFFF; font-weight: bold;">Connexion au serveur...</div>
            <div style="font-size: 12px; color: #AAAAAA; margin-top: 8px; font-style: italic;">Application réalisée par un fan (non officiel)</div>
        `;
        document.body.appendChild(layout);
    }

    // --- 🧠 2. LOGIQUE PRINCIPALE ---
    async function init() {
        const currentUrl = window.location.href;

        // CAS A : Boussole (anime-sama.pw)
        if (currentUrl.includes("anime-sama.pw")) {
            showSplashScreen();
            recupererLeVraiLien();
        }
        // CAS B : Vrai site
        else if (!currentUrl.includes("google") && !currentUrl.includes("cloudflare")) {
            await gererSauvegardeEtRestauration();

            if (currentUrl.includes("/profil")) {
                afficherBoutonAdmin();
            }
        }
    }

    // --- 🧭 REDIRECTION ---
    function recupererLeVraiLien() {
        const btn = document.querySelector('a.btn-primary');
        if (btn) {
            window.location.href = btn.href;
        } else {
            setTimeout(recupererLeVraiLien, 500);
        }
    }

    // --- 💾 SAUVEGARDE & RESTAURATION ---
    async function gererSauvegardeEtRestauration() {
        const backupDataStr = await GM.getValue(PREFS_KEY_DATA, "{}");
        let backupData = {};
        try {
            backupData = JSON.parse(backupDataStr);
        } catch(e) {
            console.error("Backup corrompu, on repart à zéro amigo.");
        }

        const localLength = localStorage.length;
        const backupLength = Object.keys(backupData).length;

        // RESTAURATION (Si local est vide ET backup existe)
        if (localLength < 2 && backupLength > 0) {
            console.log("♻️ Restauration en cours...");
            for (const key in backupData) {
                localStorage.setItem(key, backupData[key]);
            }
            showToast("♻️ Historique restauré !");
            setTimeout(() => window.location.reload(), 2000);
        }
        // SAUVEGARDE (Si local est plein)
        else if (localLength > 5) {
            const currentDataStr = JSON.stringify(localStorage);
            if (currentDataStr !== JSON.stringify(backupData)) {
                // Copie propre du localStorage
                let dataToSave = {};
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    dataToSave[key] = localStorage.getItem(key);
                }
                await GM.setValue(PREFS_KEY_DATA, JSON.stringify(dataToSave));
            }
        }
    }

    // --- ⚙️ MENU ADMIN ---
    function afficherBoutonAdmin() {
        if (document.getElementById('btnAdmin')) return;

        const btn = document.createElement('div');
        btn.id = 'btnAdmin';
        btn.innerHTML = '⚙️';
        btn.style = `
            position: fixed; top: 100px; right: 20px;
            width: 50px; height: 50px;
            background: rgba(0,0,0,0.5); color: white; border-radius: 50%;
            display: flex; justify-content: center; align-items: center;
            font-size: 24px; cursor: pointer; z-index: 9999;
        `;

        btn.onclick = () => {
            const choice = prompt(
                "Paramètres Avancés (Fan App)\n\n" +
                "0: 🗑️ Vider l'historique (Reset)\n" +
                "1: 📤 Exporter progression (Copier)\n" +
                "2: 📥 Importer progression (Coller)\n\n" +
                "Entrez le numéro :"
            );

            if (choice === '0') viderHistorique();
            if (choice === '1') exporterProgression();
            if (choice === '2') importerProgression();
        };

        document.body.appendChild(btn);
    }

    // --- ACTIONS ADMIN ---
    async function viderHistorique() {
        localStorage.clear();
        await GM.deleteValue(PREFS_KEY_DATA);
        alert("🧹 Données effacées !");
        window.location.reload();
    }

    function exporterProgression() {
        const data = JSON.stringify(localStorage);
        // Fallback pour copier si navigator.clipboard échoue
        const el = document.createElement('textarea');
        el.value = data;
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        alert("✅ Données copiées !");
    }

    function importerProgression() {
        const rawJson = prompt("Collez le code JSON ici...");
        if (!rawJson) return;

        try {
            // FIX v3.1 : On essaie de parser directement d'abord !
            let data;

            // Tentative 1 : JSON direct (Le cas normal)
            try {
                data = JSON.parse(rawJson);
            } catch (e) {
                // Tentative 2 : Si c'est une string encodée (double quote au début)
                if (rawJson.startsWith('"')) {
                    const unescaped = JSON.parse(rawJson); // Enlève la première couche de string
                    data = JSON.parse(unescaped); // Parse le vrai objet
                } else {
                    throw e; // C'est vraiment cassé
                }
            }

            // Injection
            if (data && typeof data === 'object') {
                for (const key in data) {
                    localStorage.setItem(key, data[key]);
                }
                alert("📥 Injection réussie !");
                window.location.reload();
            } else {
                throw new Error("Ce n'est pas un objet JSON valide.");
            }

        } catch (e) {
            alert("❌ Erreur de format (v3.1) : " + e.message);
        }
    }

    // --- UTILITAIRE : Toast ---
    function showToast(text) {
        const toast = document.createElement('div');
        toast.innerText = text;
        toast.style = `
            position: fixed; bottom: 50px; left: 50%; transform: translateX(-50%);
            background: rgba(50, 50, 50, 0.9); color: white; padding: 12px 24px;
            border-radius: 25px; font-size: 14px; z-index: 100000;
        `;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    init();

})();