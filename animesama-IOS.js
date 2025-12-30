// ==UserScript==
// @name        Anime-Sama ULTRA (iOS Final v7.3)
// @namespace   AnimeSamaUltra
// @description Redirection auto + Sauvegarde Cloud + Menu Admin Pro
// @version     7.3
// @match       https://anime-sama.pw/*
// @match       https://www.anime-sama.pw/*
// @match       https://anime-sama.fr/*
// @match       https://www.anime-sama.fr/*
// @match       https://anime-sama.tv/*
// @match       https://www.anime-sama.tv/*
// @match       https://anime-sama.org/*
// @match       https://www.anime-sama.org/*
// @include     https://anime-sama.pw/*
// @include     https://anime-sama.fr/*
// @include     https://anime-sama.tv/*
// @grant       GM.setValue
// @grant       GM.getValue
// @run-at      document-idle
// ==/UserScript==

(async function() {
    'use strict';

    // =================================================================
    // 1. REDIRECTION AUTOMATIQUE (Boussole .pw)
    // =================================================================
    if (window.location.href.includes("anime-sama.pw")) {
        const link = document.querySelector('a.btn-primary');
        if (link && link.href) {
            const overlay = document.createElement('div');
            // MISE A JOUR TEXTE : Identique à Android
            overlay.innerHTML = `
                <div style="text-align:center;">
                    <img src="https://anime-sama.pw/logo_icon.png" style="width:100px; border-radius:20px; margin-bottom:20px; box-shadow: 0 0 20px #3498db;">
                    <h2 style="color:white; font-family:sans-serif; margin:0; font-size:22px;">Connexion au serveur...</h2>
                    <p style="color:#AAAAAA; font-size:12px; margin-top:10px; font-style:italic;">Application réalisée par un fan (non officiel)</p>
                </div>
            `;
            Object.assign(overlay.style, {
                position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                backgroundColor: '#1a1a1a', display: 'flex',
                justifyContent: 'center', alignItems: 'center', zIndex: '999999'
            });
            document.body.appendChild(overlay);
            setTimeout(() => { window.location.href = link.href; }, 1500);
        }
        return; 
    }

    // =================================================================
    // 2. LA VALISE DIPLOMATIQUE (Sauvegarde Auto Invisible)
    // =================================================================
    const KEYS_TO_SAVE = ['histoNom', 'histoUrl', 'histoImg', 'histoType', 'histoLang', 'histoEp'];

    async function autoSync() {
        try {
            let localData = {};
            const checkData = localStorage.getItem('histoNom');
            const hasLocalData = (checkData && checkData !== "[]" && checkData.length > 5);
            const cloudStr = await GM.getValue('AS_CLOUD_SAVE', '{}');
            const cloudData = JSON.parse(cloudStr);
            const hasCloudData = (cloudData.histoNom && cloudData.histoNom.length > 5);

            if (!hasLocalData && hasCloudData) {
                console.log("♻️ Restauration Auto...");
                for (const key in cloudData) {
                    if (cloudData[key]) localStorage.setItem(key, cloudData[key]);
                }
                // MISE A JOUR TEXTE
                showToast("♻️ Historique restauré avec succès !");
                setTimeout(() => location.reload(), 1500);
            }
            else if (hasLocalData) {
                KEYS_TO_SAVE.forEach(key => localData[key] = localStorage.getItem(key));
                const newCloudStr = JSON.stringify(localData);
                if (newCloudStr !== cloudStr) {
                    await GM.setValue('AS_CLOUD_SAVE', newCloudStr);
                    console.log("💾 Sauvegarde Cloud OK");
                }
            }
        } catch (e) { console.error("Erreur Sync:", e); }
    }

    await autoSync();
    setInterval(autoSync, 15000);


    // =================================================================
    // 3. LE MENU ADMIN PRO (RADAR PERMANENT)
    // =================================================================
    setInterval(() => {
        const currentUrl = window.location.href;
        
        if (currentUrl.includes("profil") && !document.getElementById('btn-admin-v7')) {
            
            console.log("👤 Profil détecté : Création du bouton...");
            const btn = document.createElement('img');
            btn.id = 'btn-admin-v7';
            btn.src = "https://anime-sama.pw/logo_icon.png";
            
            Object.assign(btn.style, {
                position: 'fixed', top: '120px', right: '20px',
                width: '60px', height: '60px', borderRadius: '50%',
                border: '2px solid #3498db', zIndex: '999999', cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(0,0,0,0.6)', transition: 'transform 0.2s'
            });

            btn.onmousedown = () => btn.style.transform = "scale(0.9)";
            btn.onmouseup = () => btn.style.transform = "scale(1)";

            btn.addEventListener('click', async function() {
                const cloudStr = await GM.getValue('AS_CLOUD_SAVE', '{}');
                const cloudSize = cloudStr.length > 5 ? "✅ Synchronisé" : "⚠️ Vide";

                // MISE A JOUR TEXTE : Style Android
                const choix = prompt(
                    "PARAMÈTRES AVANCÉS (FAN APP)\n" +
                    "État Cloud : " + cloudSize + "\n\n" +
                    "1. 📤 Exporter progression (Sauvegarde)\n" +
                    "2. 📥 Importer progression (Restauration)\n" +
                    "3. 🗑️ Vider l'historique (Reset)\n\n" +
                    "Tapez le numéro :"
                );

                if (choix === "1") {
                    await autoSync();
                    alert("✅ Données sauvegardées avec succès !");
                }
                else if (choix === "2") {
                    const data = JSON.parse(cloudStr);
                    if(data.histoNom) {
                        for (const key in data) localStorage.setItem(key, data[key]);
                        alert("✅ Données restaurées avec succès !");
                        location.reload();
                    } else alert("❌ Aucune donnée trouvée.");
                }
                else if (choix === "3") {
                    if(confirm("⚠️ Vider l'historique ? (Irréversible)")) {
                        localStorage.clear();
                        await GM.setValue('AS_CLOUD_SAVE', '{}');
                        alert("🧹 Données effacées avec succès.");
                        location.reload();
                    }
                }
            });

            document.body.appendChild(btn);
        }
        
        else if (!currentUrl.includes("profil") && document.getElementById('btn-admin-v7')) {
            document.getElementById('btn-admin-v7').remove();
        }

    }, 1000); 

    function showToast(text) {
        const t = document.createElement('div');
        t.innerText = text;
        Object.assign(t.style, {
            position: 'fixed', bottom: '20px', left: '50%', transform: 'translateX(-50%)',
            background: '#333', color: '#fff', padding: '10px 20px', borderRadius: '20px',
            zIndex: '999999', fontSize: '14px', boxShadow: '0 5px 15px rgba(0,0,0,0.5)',
            fontFamily: 'sans-serif'
        });
        document.body.appendChild(t);
        setTimeout(() => t.remove(), 3000);
    }

})();