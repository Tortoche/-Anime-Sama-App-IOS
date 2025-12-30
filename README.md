# **🍎 Anime-Sama ULTRA (iOS Edition)**

Hola les fans d'iPhone \! 👋  
Vous en avez marre de perdre votre historique à chaque fois qu'Anime-Sama change d'adresse ? Vous voulez une vraie expérience "App" en plein écran sans payer ?  
Voici la **solution ultime** pour avoir les mêmes fonctionnalités que l'application Android (Redirection Auto \+ Sauvegarde) sur votre iPhone, gratuitement et sans Jailbreak.

## **✨ Ce que ça fait**

* **🚀 Redirection Automatique** : Si vous allez sur le lien "boussole" (anime-sama.pw), le script vous envoie direct sur le bon site sans que vous ayez à cliquer.  
* **💾 Sauvegarde Invincible** : Votre progression (épisodes vus) est sauvegardée dans le "Cloud" de l'extension. Si le site change de nom (passe de .tv à .fr), vos données sont restaurées automatiquement \!  
* **⚙️ Menu Admin** : Un bouton caché apparaît sur votre page **Profil** pour gérer vos données manuellement.

## **🛠️ Installation (5 minutes chrono)**

Sur iOS, Apple bloque les vraies applications. On va donc utiliser une astuce de "Hacker" légal avec Safari.

### **Étape 1 : L'outil magique**

1. Allez sur l'**App Store**.  
2. Téléchargez l'application gratuite **"Userscripts"** (l'icône est un dossier jaune avec \</\>).

### **Étape 2 : Préparer le terrain (Permissions)**

C'est l'étape la plus importante. Sans ça, rien ne marche.

1. Ouvrez les **Réglages** de votre iPhone.  
2. Descendez jusqu'à **Safari** \> **Extensions**.  
3. Cliquez sur **Userscripts**.  
4. Activez l'interrupteur.  
5. **TRES IMPORTANT :** Dans la section "Autorisations pour les sites web", cliquez sur **"Tous les sites web"** et choisissez **"Autoriser"**.  
   * *Pourquoi ?* Le script a besoin de fonctionner sur anime-sama.pw, .tv, .fr, etc. pour faire la redirection et la sauvegarde.

### **Étape 3 : Installer le Script**

1. Ouvrez l'application **Userscripts** que vous venez de télécharger.  
2. Cliquez sur **"Set Extension Directory"** et choisissez un dossier dans votre iPhone (par exemple "Sur mon iPhone", créez un dossier "Scripts").  
3. Cliquez sur le bouton **"+"** (Create new Javascript).  
4. Supprimez tout le texte qui est déjà là.  
5. Copiez le code complet du fichier anime\_sama\_ios\_final.js (disponible dans ce dépôt).  
6. Collez-le dans l'application.  
7. Cliquez sur **Save** (ou Enregistrer) en haut à droite.

### **Étape 4 : L'icône sur l'écran d'accueil (Le Raccourci)**

Pour avoir une vraie icône d'appli :

1. Ouvrez l'application **Raccourcis** (native Apple).  
2. Cliquez sur le **"+"** en haut à droite.  
3. Faites **"Ajouter une action"** \> Cherchez **"Ouvrir des URL"**.  
4. Dans la case *URL*, mettez : https://anime-sama.pw (C'est le lien magique qui redirige toujours vers le bon site).  
5. Cliquez sur le nom du raccourci en haut \> **"Sur l'écran d'accueil"**.  
6. Mettez le logo d'Anime-Sama et le nom que vous voulez.  
7. Faites **Ajouter**.

## **🎮 Comment ça marche ?**

1. Lancez votre nouveau raccourci **Anime Sama**.  
2. Vous verrez un écran noir "Connexion au serveur..." (c'est le script qui bosse \!).  
3. Vous arrivez sur le site.  
4. **Pour tester :** Allez dans le menu du site, cliquez sur **Profil**.  
5. Regardez en haut à droite : **Le logo de l'appli apparaît \!**  
   * Cliquez dessus pour voir le menu de sauvegarde.

## **❓ FAQ & Permissions**

Est-ce que c'est dangereux ?  
Non. Le code est "Open Source" (vous pouvez le lire). Il ne fait que deux choses : copier votre localStorage (votre historique Anime-Sama) pour le mettre en sécurité, et cliquer sur le lien "Accéder" à votre place.  
Pourquoi je dois "Autoriser sur tous les sites" ?  
Parce que le nom du site change tout le temps \! Aujourd'hui c'est .tv, demain .fr. Si on ne donne pas la permission globale, le script se bloquera au prochain changement d'adresse et vous perdrez vos données.  
*Fait avec ❤️ par un fan, pour les fans.*