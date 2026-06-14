# 🎮 SmartBin Dash

**Un jeu addictif en 2D où tu incarnes SmartBin, une poubelle connectée qui doit éviter les déchets et collecter des bonus !**

---

## 📥 **Comment Jouer ?**

### **Sur PC**
1. Ouvre le fichier `index.html` dans ton navigateur (Chrome, Firefox, Edge, etc.).
2. Choisis un mode :
   - **"1 JOUEUR"** : Mode solo classique.
   - **"2 JOUEURS"** : Mode multijoueur (split-screen).
3. **Contrôles** :
   - **Mode solo** : **Barre d'espace** ou **clic gauche** pour sauter.
   - **Mode 2 joueurs** :
     - **Joueur 1 (gauche)** : Touche **A** pour sauter.
     - **Joueur 2 (droite)** : Touche **L** pour sauter.
   - **M** pour activer/désactiver les sons.

### **Sur Mobile**
1. Ouvre le fichier `index.html` dans ton navigateur mobile.
2. Choisis un mode :
   - **"1 JOUEUR"** : Mode solo classique.
   - **"2 JOUEURS"** : Mode multijoueur avec **boutons tactiles**.
3. **Contrôles** :
   - **Mode solo** : **Tap** n'importe où sur l'écran pour sauter.
   - **Mode 2 joueurs** :
     - **Joueur 1 (gauche)** : Appuie sur le bouton **SAUTER** à gauche.
     - **Joueur 2 (droite)** : Appuie sur le bouton **SAUTER** à droite.

---

## 🎯 **Règles du Jeu**

### **Mode Solo**
- **But** : Survivre le plus longtemps possible en évitant les obstacles (déchets, sacs poubelles, déchets toxiques).
- **Score** : +1 point par seconde survécue, +10 points par pièce collectée.
- **Vies** : Tu as **3 vies** au départ. Perdre une vie en cas de collision avec un obstacle.
- **Game Over** : Quand tes vies tombent à 0.

### **Mode 2 Joueurs (Multijoueur)**
- **But** : Les deux joueurs survivent ensemble le plus longtemps possible.
- **Score** : Chaque joueur a son propre score (+1 point par seconde, +10 points par pièce collectée).
- **Vies** : Chaque joueur a **3 vies** au départ.
- **Game Over** : La partie s'arrête quand **les deux joueurs** perdent leurs vies.
- **Bonus** : Les bonus peuvent être collectés par n'importe quel joueur.
- **Obstacles** : Les obstacles apparaissent au centre et doivent être évités par les deux joueurs.

---

## 💎 **Bonus**

| Bonus       | Effet                          | Apparence |
|-------------|--------------------------------|-----------|
| **Pièce**   | +10 points (x2 si bonus actif) | 💰        |
| **Batterie**| +1 vie (max 3)                 | 🔋        |
| **Aimant**  | Attire les bonus pendant 3s   | 🧲        |

---

## 👕 **Skins à Déblocuer**

Atteins les scores suivants pour débloquer de nouveaux designs pour SmartBin :

| Skin          | Score requis | Apparence |
|---------------|--------------|-----------|
| **Classique** | 0 pts         | 🗑️        |
| **Or**        | 50 pts        | 🏆        |
| **Argent**    | 100 pts       | 🥈        |
| **Arc-en-ciel** | 200 pts    | 🌈        |

> ⚠️ **Les skins débloqués et le meilleur score sont sauvegardés dans ton navigateur !**

---

## 🎨 **Personnalisation**

### **Ajouter des vrais sons**
Le jeu utilise des fichiers sons placeholders (vides). Pour ajouter des vrais sons :

1. Remplace les fichiers dans `/assets/sounds/` par tes propres fichiers MP3 :
   - `jump.mp3` : Son de saut.
   - `coin.mp3` : Son de collecte de pièce.
   - `battery.mp3` : Son de collecte de batterie.
   - `magnet.mp3` : Son d'activation de l'aimant.
   - `gameover.mp3` : Son de fin de partie.
   - `background.mp3` : Musique de fond (en boucle).

2. **Sources gratuites pour les sons** :
   - [Freesound](https://freesound.org/)
   - [Zapsplat](https://www.zapsplat.com/)
   - [MyNoise](https://mynoise.net/)

### **Modifier les sprites**
Pour remplacer les graphismes (actuellement dessinés en Canvas) :

1. Ajoute tes images dans `/assets/sprites/` (ex. : `smartbin.png`, `trash.png`, etc.).
2. Modifie le code dans `game.js` pour charger et dessiner les sprites au lieu des formes géométriques.

Exemple pour charger un sprite :
```javascript
const smartbinSprite = new Image();
smartbinSprite.src = 'assets/sprites/smartbin.png';

// Dans la fonction drawPlayer()
ctx.drawImage(smartbinSprite, player.x, player.y, player.width, player.height);
```

---

## 🛠️ **Technologies Utilisées**

- **HTML5 Canvas** : Pour le rendu graphique.
- **JavaScript (ES6)** : Pour la logique du jeu.
- **CSS3** : Pour le design des menus.
- **localStorage** : Pour sauvegarder les scores et skins débloqués.

---

## 📊 **Astuces pour un Meilleur Score**

1. **Timing des sauts** : Appuie sur **Espace** au bon moment pour éviter les obstacles.
2. **Priorise les batteries** : Elles te donnent une vie supplémentaire.
3. **Utilise l'aimant** : Il attire les bonus vers toi pendant 3 secondes.
4. **Reste au centre** : Les obstacles apparaissent aléatoirement, mais rester au centre réduit les risques.

---

## 🐛 **Problèmes Connus**

- Les sons ne fonctionnent pas si les fichiers MP3 sont vides (placeholders).
- Sur mobile, certains navigateurs bloquent la lecture automatique des sons (il faut interagir avec la page d'abord).

---

## 📜 **Licence**

Ce jeu est **100% gratuit** et peut être modifié, partagé et distribué librement.

---

**Amuse-toi bien !** 🚀
