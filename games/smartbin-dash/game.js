// ==================== CONSTANTES ====================
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const GRAVITY = 0.8;
const JUMP_FORCE = -15;
const PLAYER_WIDTH = 40;
const PLAYER_HEIGHT = 50;
const GROUND_HEIGHT = 100;
const GAME_SPEED = 5;
const OBSTACLE_FREQUENCY = 1500; // ms
const BONUS_FREQUENCY = 3000; // ms
const SKIN_UNLOCK_SCORES = [50, 100, 200]; // Scores pour débloquer les skins

// ==================== VARIABLES GLOBALES ====================
let canvas, ctx;
let gameContainer, multiplayerContainer;
let menu, skinsMenu, rulesMenu, gameOverScreen, multiplayerGameOverScreen;
let playBtn, multiplayerBtn, skinsBtn, rulesBtn, backToMenuBtn, backToMenuRulesBtn;
let restartBtn, menuBtn, multiplayerRestartBtn, multiplayerMenuBtn;
let currentScoreEl, bestScoreEl, finalScoreEl, finalBestScoreEl, livesEl;
let player1ScoreEl, player2ScoreEl, player1LivesEl, player2LivesEl;
let multiplayerFinalScoreP1El, multiplayerFinalScoreP2El, multiplayerFinalBestScoreEl;
let skinsGrid, powerupIndicator, multiplayerPowerupIndicator;

// État du jeu
let gameRunning = false;
let gamePaused = false;
let gameMode = 'single'; // 'single' ou 'multiplayer'
let score = 0;
let bestScore = localStorage.getItem('smartbinBestScore') || 0;
let lives = 3;
let gameSpeed = GAME_SPEED;
let isMagnetActive = false;
let magnetTimer = 0;
let isDoubleScoreActive = false;
let doubleScoreTimer = 0;

// Joueur (mode solo)
let player = {
    x: 100,
    y: CANVAS_HEIGHT - GROUND_HEIGHT - PLAYER_HEIGHT,
    width: PLAYER_WIDTH,
    height: PLAYER_HEIGHT,
    velocityY: 0,
    color: '#3498db',
    skin: localStorage.getItem('smartbinSelectedSkin') || 'default'
};

// Joueurs (mode multijoueur)
let players = [
    {
        x: 100,
        y: CANVAS_HEIGHT - GROUND_HEIGHT - PLAYER_HEIGHT,
        width: PLAYER_WIDTH,
        height: PLAYER_HEIGHT,
        velocityY: 0,
        color: '#3498db',
        skin: 'default',
        score: 0,
        lives: 3,
        side: 'left' // Position à gauche de l'écran
    },
    {
        x: CANVAS_WIDTH - 150,
        y: CANVAS_HEIGHT - GROUND_HEIGHT - PLAYER_HEIGHT,
        width: PLAYER_WIDTH,
        height: PLAYER_HEIGHT,
        velocityY: 0,
        color: '#e74c3c',
        skin: 'default',
        score: 0,
        lives: 3,
        side: 'right' // Position à droite de l'écran
    }
];

// Skins disponibles
const skins = [
    { id: 'default', name: 'Classique', icon: '🗑️', color: '#3498db', unlocked: true, requirement: 0 },
    { id: 'gold', name: 'Or', icon: '🏆', color: '#f1c40f', unlocked: false, requirement: 50 },
    { id: 'silver', name: 'Argent', icon: '🥈', color: '#bdc3c7', unlocked: false, requirement: 100 },
    { id: 'rainbow', name: 'Arc-en-ciel', icon: '🌈', color: '#e74c3c', unlocked: false, requirement: 200 }
];

// Obstacles et bonus
let obstacles = [];
let bonuses = [];
let lastObstacleTime = 0;
let lastBonusTime = 0;

// Sol
let groundY = CANVAS_HEIGHT - GROUND_HEIGHT;

// Sons (Web Audio API)
let audioContext;
let soundEnabled = true;
let backgroundOscillator;

// Contrôles tactiles
let player1JumpBtn, player2JumpBtn;
let isPlayer1Jumping = false;
let isPlayer2Jumping = false;

// ==================== INITIALISATION ====================
function init() {
    // Récupération des éléments DOM
    canvas = document.getElementById('game-canvas');
    ctx = canvas.getContext('2d');
    
    gameContainer = document.getElementById('game-container');
    multiplayerContainer = document.getElementById('multiplayer-container');
    menu = document.getElementById('menu');
    skinsMenu = document.getElementById('skins-menu');
    rulesMenu = document.getElementById('rules-menu');
    gameOverScreen = document.getElementById('game-over-screen');
    multiplayerGameOverScreen = document.getElementById('multiplayer-game-over-screen');
    
    playBtn = document.getElementById('play-btn');
    multiplayerBtn = document.getElementById('multiplayer-btn');
    skinsBtn = document.getElementById('skins-btn');
    rulesBtn = document.getElementById('rules-btn');
    backToMenuBtn = document.getElementById('back-to-menu');
    backToMenuRulesBtn = document.getElementById('back-to-menu-rules');
    restartBtn = document.getElementById('restart-btn');
    menuBtn = document.getElementById('menu-btn');
    multiplayerRestartBtn = document.getElementById('multiplayer-restart-btn');
    multiplayerMenuBtn = document.getElementById('multiplayer-menu-btn');
    
    currentScoreEl = document.getElementById('current-score');
    bestScoreEl = document.getElementById('best-score');
    finalScoreEl = document.getElementById('final-score');
    finalBestScoreEl = document.getElementById('final-best-score');
    livesEl = document.getElementById('lives');
    
    player1ScoreEl = document.getElementById('player1-score');
    player2ScoreEl = document.getElementById('player2-score');
    player1LivesEl = document.getElementById('player1-lives');
    player2LivesEl = document.getElementById('player2-lives');
    
    multiplayerFinalScoreP1El = document.getElementById('multiplayer-final-score-p1');
    multiplayerFinalScoreP2El = document.getElementById('multiplayer-final-score-p2');
    multiplayerFinalBestScoreEl = document.getElementById('multiplayer-final-best-score');
    
    skinsGrid = document.getElementById('skins-grid');
    powerupIndicator = document.getElementById('powerup-indicator');
    multiplayerPowerupIndicator = document.getElementById('multiplayer-powerup-indicator');
    
    // Boutons tactiles
    player1JumpBtn = document.getElementById('player1-jump');
    player2JumpBtn = document.getElementById('player2-jump');
    
    // Définir la taille du canvas
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    
    // Initialiser l'audio
    initAudio();
    
    // Charger les skins débloqués
    loadUnlockedSkins();
    
    // Mettre à jour l'affichage du meilleur score
    bestScoreEl.textContent = bestScore;
    finalBestScoreEl.textContent = bestScore;
    multiplayerFinalBestScoreEl.textContent = bestScore;
    
    // Initialiser les skins dans le menu
    initSkinsMenu();
    
    // Événements
    setupEventListeners();
    
    // Démarrer le jeu (masqué par défaut)
    showMenu();
}

// Initialiser l'AudioContext
function initAudio() {
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
        console.log("Web Audio API non supporté, les sons seront désactivés.");
        soundEnabled = false;
    }
}

// Jouer un son de saut
function playJumpSound() {
    if (!soundEnabled || !audioContext) return;
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.frequency.setValueAtTime(440, audioContext.currentTime); // La4
    oscillator.frequency.exponentialRampToValueAtTime(880, audioContext.currentTime + 0.1);
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
}

// Jouer un son de pièce
function playCoinSound() {
    if (!soundEnabled || !audioContext) return;
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1200, audioContext.currentTime + 0.05);
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.05);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.05);
}

// Jouer un son de batterie
function playBatterySound() {
    if (!soundEnabled || !audioContext) return;
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(300, audioContext.currentTime + 0.1);
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
}

// Jouer un son d'aimant
function playMagnetSound() {
    if (!soundEnabled || !audioContext) return;
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(150, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(50, audioContext.currentTime + 0.2);
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);
}

// Jouer un son de game over
function playGameOverSound() {
    if (!soundEnabled || !audioContext) return;
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(50, audioContext.currentTime + 0.3);
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
}

// Jouer la musique de fond
function playBackgroundMusic() {
    if (!soundEnabled || !audioContext || backgroundOscillator) return;
    backgroundOscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    backgroundOscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    backgroundOscillator.type = 'sawtooth';
    backgroundOscillator.frequency.setValueAtTime(110, audioContext.currentTime); // A2
    gainNode.gain.setValueAtTime(0.05, audioContext.currentTime);
    backgroundOscillator.start(audioContext.currentTime);
}

function stopBackgroundMusic() {
    if (backgroundOscillator) {
        backgroundOscillator.stop(audioContext.currentTime);
        backgroundOscillator = null;
    }
}

// Charger les skins débloqués depuis localStorage
function loadUnlockedSkins() {
    const unlockedSkins = JSON.parse(localStorage.getItem('smartbinUnlockedSkins')) || [];
    skins.forEach(skin => {
        if (unlockedSkins.includes(skin.id)) {
            skin.unlocked = true;
        }
    });
}

// Sauvegarder les skins débloqués
function saveUnlockedSkins() {
    const unlockedSkins = skins.filter(skin => skin.unlocked).map(skin => skin.id);
    localStorage.setItem('smartbinUnlockedSkins', JSON.stringify(unlockedSkins));
}

// Initialiser le menu des skins
function initSkinsMenu() {
    skinsGrid.innerHTML = '';
    skins.forEach(skin => {
        const skinCard = document.createElement('div');
        skinCard.className = `skin-card ${skin.unlocked ? '' : 'locked'} ${skin.id === player.skin ? 'selected' : ''}`;
        skinCard.innerHTML = `
            <div class="skin-icon" style="color: ${skin.color}">${skin.icon}</div>
            <div class="skin-name">${skin.name}</div>
            <div class="skin-requirement">${skin.unlocked ? 'Déblocqué' : `Débloquer à ${skin.requirement} pts`}</div>
        `;
        
        if (skin.unlocked) {
            skinCard.addEventListener('click', () => {
                selectSkin(skin.id);
            });
        }
        
        skinsGrid.appendChild(skinCard);
    });
}

// Sélectionner un skin
function selectSkin(skinId) {
    player.skin = skinId;
    localStorage.setItem('smartbinSelectedSkin', skinId);
    const selectedSkin = skins.find(skin => skin.id === skinId);
    player.color = selectedSkin.color;
    // Mettre à jour les joueurs en mode multijoueur
    players[0].skin = skinId;
    players[0].color = selectedSkin.color;
    initSkinsMenu(); // Rafraîchir l'affichage
}

// ==================== ÉVÉNEMENTS ====================
function setupEventListeners() {
    // Boutons du menu
    playBtn.addEventListener('click', () => startGame('single'));
    multiplayerBtn.addEventListener('click', () => startGame('multiplayer'));
    skinsBtn.addEventListener('click', showSkinsMenu);
    rulesBtn.addEventListener('click', showRulesMenu);
    backToMenuBtn.addEventListener('click', showMenu);
    backToMenuRulesBtn.addEventListener('click', showMenu);
    restartBtn.addEventListener('click', () => startGame('single'));
    menuBtn.addEventListener('click', showMenu);
    multiplayerRestartBtn.addEventListener('click', () => startGame('multiplayer'));
    multiplayerMenuBtn.addEventListener('click', showMenu);
    
    // Contrôles du jeu (mode solo)
    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space' && gameRunning && !gamePaused && gameMode === 'single') {
            e.preventDefault();
            jump();
        }
    });
    
    // Clic/touch pour sauter (mode solo)
    canvas.addEventListener('click', () => {
        if (gameRunning && !gamePaused && gameMode === 'single') {
            jump();
        }
    });
    
    // Boutons tactiles pour le multijoueur
    player1JumpBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (gameRunning && !gamePaused && gameMode === 'multiplayer') {
            isPlayer1Jumping = true;
            jumpPlayer(0);
        }
    });
    
    player1JumpBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        isPlayer1Jumping = false;
    });
    
    player2JumpBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (gameRunning && !gamePaused && gameMode === 'multiplayer') {
            isPlayer2Jumping = true;
            jumpPlayer(1);
        }
    });
    
    player2JumpBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        isPlayer2Jumping = false;
    });
    
    // Contrôles clavier pour le multijoueur (pour tester sur PC)
    document.addEventListener('keydown', (e) => {
        if (!gameRunning || gamePaused || gameMode !== 'multiplayer') return;
        if (e.code === 'KeyA') { // Joueur 1 saute avec A
            e.preventDefault();
            jumpPlayer(0);
        } else if (e.code === 'KeyL') { // Joueur 2 saute avec L
            e.preventDefault();
            jumpPlayer(1);
        }
    });
    
    // Bouton de mute
    document.addEventListener('keydown', (e) => {
        if (e.code === 'KeyM') {
            soundEnabled = !soundEnabled;
            if (soundEnabled) {
                playBackgroundMusic();
            } else {
                stopBackgroundMusic();
            }
        }
    });
}

// ==================== AFFICHAGE DES MENUS ====================
function showMenu() {
    menu.classList.remove('hidden');
    skinsMenu.classList.add('hidden');
    rulesMenu.classList.add('hidden');
    gameContainer.classList.add('hidden');
    multiplayerContainer.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    multiplayerGameOverScreen.classList.add('hidden');
    gameRunning = false;
    stopBackgroundMusic();
}

function showSkinsMenu() {
    menu.classList.add('hidden');
    skinsMenu.classList.remove('hidden');
    rulesMenu.classList.add('hidden');
    gameContainer.classList.add('hidden');
    multiplayerContainer.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    multiplayerGameOverScreen.classList.add('hidden');
}

function showRulesMenu() {
    menu.classList.add('hidden');
    skinsMenu.classList.add('hidden');
    rulesMenu.classList.remove('hidden');
    gameContainer.classList.add('hidden');
    multiplayerContainer.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    multiplayerGameOverScreen.classList.add('hidden');
}

// ==================== DÉMARRAGE DU JEU ====================
function startGame(mode) {
    gameMode = mode;
    
    // Réinitialiser le jeu
    resetGame();
    
    // Masquer les menus
    menu.classList.add('hidden');
    skinsMenu.classList.add('hidden');
    rulesMenu.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    multiplayerGameOverScreen.classList.add('hidden');
    
    if (mode === 'single') {
        gameContainer.classList.remove('hidden');
        multiplayerContainer.classList.add('hidden');
    } else {
        gameContainer.classList.add('hidden');
        multiplayerContainer.classList.remove('hidden');
    }
    
    // Démarrer la boucle de jeu
    gameRunning = true;
    gamePaused = false;
    
    // Jouer la musique de fond
    if (soundEnabled) {
        playBackgroundMusic();
    }
    
    // Démarrer la boucle de jeu
    requestAnimationFrame(gameLoop);
}

// Réinitialiser le jeu
function resetGame() {
    score = 0;
    lives = 3;
    gameSpeed = GAME_SPEED;
    obstacles = [];
    bonuses = [];
    lastObstacleTime = 0;
    lastBonusTime = 0;
    isMagnetActive = false;
    magnetTimer = 0;
    isDoubleScoreActive = false;
    doubleScoreTimer = 0;
    
    if (gameMode === 'single') {
        player.x = 100;
        player.y = CANVAS_HEIGHT - GROUND_HEIGHT - PLAYER_HEIGHT;
        player.velocityY = 0;
        
        currentScoreEl.textContent = score;
        livesEl.textContent = lives;
        powerupIndicator.textContent = '';
        powerupIndicator.classList.remove('active');
    } else {
        // Réinitialiser les joueurs
        players[0].x = 100;
        players[0].y = CANVAS_HEIGHT - GROUND_HEIGHT - PLAYER_HEIGHT;
        players[0].velocityY = 0;
        players[0].score = 0;
        players[0].lives = 3;
        
        players[1].x = CANVAS_WIDTH - 150;
        players[1].y = CANVAS_HEIGHT - GROUND_HEIGHT - PLAYER_HEIGHT;
        players[1].velocityY = 0;
        players[1].score = 0;
        players[1].lives = 3;
        
        player1ScoreEl.textContent = players[0].score;
        player2ScoreEl.textContent = players[1].score;
        player1LivesEl.textContent = players[0].lives;
        player2LivesEl.textContent = players[1].lives;
        multiplayerPowerupIndicator.textContent = '';
        multiplayerPowerupIndicator.classList.remove('active');
    }
}

// ==================== BOUCLE DE JEU ====================
let lastTime = 0;
function gameLoop(timestamp) {
    if (!gameRunning || gamePaused) return;
    
    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;
    
    // Mettre à jour le jeu
    update(deltaTime);
    
    // Dessiner le jeu
    draw();
    
    // Continuer la boucle
    requestAnimationFrame(gameLoop);
}

// ==================== MISE À JOUR DU JEU ====================
function update(deltaTime) {
    if (gameMode === 'single') {
        // Mettre à jour le score
        score += 0.1;
        currentScoreEl.textContent = Math.floor(score);
        
        // Augmenter la difficulté progressivement
        if (score > 100) gameSpeed = GAME_SPEED * 1.2;
        if (score > 300) gameSpeed = GAME_SPEED * 1.5;
        if (score > 600) gameSpeed = GAME_SPEED * 1.8;
        
        // Mettre à jour le joueur
        updatePlayer(deltaTime);
    } else {
        // Mettre à jour les scores des joueurs
        players[0].score += 0.1;
        players[1].score += 0.1;
        player1ScoreEl.textContent = Math.floor(players[0].score);
        player2ScoreEl.textContent = Math.floor(players[1].score);
        
        // Augmenter la difficulté progressivement
        const maxScore = Math.max(players[0].score, players[1].score);
        if (maxScore > 100) gameSpeed = GAME_SPEED * 1.2;
        if (maxScore > 300) gameSpeed = GAME_SPEED * 1.5;
        if (maxScore > 600) gameSpeed = GAME_SPEED * 1.8;
        
        // Mettre à jour les joueurs
        updatePlayers(deltaTime);
    }
    
    // Générer des obstacles
    generateObstacles(deltaTime);
    
    // Générer des bonus
    generateBonuses(deltaTime);
    
    // Mettre à jour les obstacles
    updateObstacles(deltaTime);
    
    // Mettre à jour les bonus
    updateBonuses(deltaTime);
    
    // Vérifier les collisions
    checkCollisions();
    
    // Mettre à jour les power-ups
    updatePowerUps(deltaTime);
    
    // Mettre à jour le meilleur score (mode solo)
    if (gameMode === 'single') {
        if (Math.floor(score) > bestScore) {
            bestScore = Math.floor(score);
            bestScoreEl.textContent = bestScore;
            finalBestScoreEl.textContent = bestScore;
            multiplayerFinalBestScoreEl.textContent = bestScore;
            localStorage.setItem('smartbinBestScore', bestScore);
        }
        
        // Déblocage des skins
        checkSkinUnlocks();
    } else {
        // Mettre à jour le meilleur score (mode multijoueur)
        const maxScore = Math.max(Math.floor(players[0].score), Math.floor(players[1].score));
        if (maxScore > bestScore) {
            bestScore = maxScore;
            bestScoreEl.textContent = bestScore;
            finalBestScoreEl.textContent = bestScore;
            multiplayerFinalBestScoreEl.textContent = bestScore;
            localStorage.setItem('smartbinBestScore', bestScore);
        }
    }
}

// Mettre à jour le joueur (mode solo)
function updatePlayer(deltaTime) {
    player.velocityY += GRAVITY * (deltaTime / 16);
    player.y += player.velocityY;
    
    // Vérifier si le joueur est tombé
    if (player.y + player.height > groundY) {
        player.y = groundY - player.height;
        player.velocityY = 0;
    }
    
    // Vérifier si le joueur est en haut de l'écran
    if (player.y < 0) {
        player.y = 0;
        player.velocityY = 0;
    }
}

// Mettre à jour les joueurs (mode multijoueur)
function updatePlayers(deltaTime) {
    for (let i = 0; i < players.length; i++) {
        players[i].velocityY += GRAVITY * (deltaTime / 16);
        players[i].y += players[i].velocityY;
        
        // Vérifier si le joueur est tombé
        if (players[i].y + players[i].height > groundY) {
            players[i].y = groundY - players[i].height;
            players[i].velocityY = 0;
        }
        
        // Vérifier si le joueur est en haut de l'écran
        if (players[i].y < 0) {
            players[i].y = 0;
            players[i].velocityY = 0;
        }
    }
}

// Sauter (mode solo)
function jump() {
    if (player.y + player.height >= groundY) {
        player.velocityY = JUMP_FORCE;
        if (soundEnabled) playJumpSound();
    }
}

// Sauter pour un joueur spécifique (mode multijoueur)
function jumpPlayer(playerIndex) {
    if (players[playerIndex].y + players[playerIndex].height >= groundY) {
        players[playerIndex].velocityY = JUMP_FORCE;
        if (soundEnabled) playJumpSound();
    }
}

// Générer des obstacles
function generateObstacles(deltaTime) {
    const now = Date.now();
    if (now - lastObstacleTime > OBSTACLE_FREQUENCY - (gameSpeed * 50)) {
        // Type d'obstacle aléatoire
        const types = ['trash', 'bag', 'toxic'];
        const type = types[Math.floor(Math.random() * types.length)];
        
        const height = type === 'bag' ? 60 : 40;
        const width = type === 'bag' ? 30 : 40;
        
        // Positionner l'obstacle au centre pour le mode multijoueur
        const x = CANVAS_WIDTH;
        const y = groundY - height;
        
        obstacles.push({
            x: x,
            y: y,
            width: width,
            height: height,
            type: type,
            color: type === 'trash' ? '#7f8c8d' : type === 'bag' ? '#2c3e50' : '#e74c3c'
        });
        
        lastObstacleTime = now;
    }
}

// Générer des bonus
function generateBonuses(deltaTime) {
    const now = Date.now();
    if (now - lastBonusTime > BONUS_FREQUENCY - (gameSpeed * 100)) {
        // Type de bonus aléatoire
        const types = ['coin', 'battery', 'magnet'];
        const type = types[Math.floor(Math.random() * types.length)];
        
        // Position aléatoire en haut de l'écran
        bonuses.push({
            x: CANVAS_WIDTH,
            y: Math.random() * (CANVAS_HEIGHT - GROUND_HEIGHT - 100) + 50,
            width: 30,
            height: 30,
            type: type,
            color: type === 'coin' ? '#f1c40f' : type === 'battery' ? '#2ecc71' : '#9b59b6'
        });
        
        lastBonusTime = now;
    }
}

// Mettre à jour les obstacles
function updateObstacles(deltaTime) {
    for (let i = obstacles.length - 1; i >= 0; i--) {
        obstacles[i].x -= gameSpeed * (deltaTime / 16);
        
        // Supprimer les obstacles hors écran
        if (obstacles[i].x + obstacles[i].width < 0) {
            obstacles.splice(i, 1);
        }
    }
}

// Mettre à jour les bonus
function updateBonuses(deltaTime) {
    for (let i = bonuses.length - 1; i >= 0; i--) {
        bonuses[i].x -= gameSpeed * (deltaTime / 16);
        
        // Supprimer les bonus hors écran
        if (bonuses[i].x + bonuses[i].width < 0) {
            bonuses.splice(i, 1);
        }
        
        // Effet de l'aimant
        if (isMagnetActive) {
            for (let j = 0; j < players.length; j++) {
                const dx = players[j].x + players[j].width / 2 - (bonuses[i].x + bonuses[i].width / 2);
                const dy = players[j].y + players[j].height / 2 - (bonuses[i].y + bonuses[i].height / 2);
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 200) {
                    bonuses[i].x += dx * 0.1;
                    bonuses[i].y += dy * 0.1;
                }
            }
        }
    }
}

// Vérifier les collisions
function checkCollisions() {
    if (gameMode === 'single') {
        // Collisions avec les obstacles
        for (let i = 0; i < obstacles.length; i++) {
            const obstacle = obstacles[i];
            if (
                player.x < obstacle.x + obstacle.width &&
                player.x + player.width > obstacle.x &&
                player.y < obstacle.y + obstacle.height &&
                player.y + player.height > obstacle.y
            ) {
                // Collision détectée
                obstacles.splice(i, 1);
                lives--;
                livesEl.textContent = lives;
                
                if (soundEnabled) playGameOverSound();
                
                if (lives <= 0) {
                    endGame();
                }
                break;
            }
        }
        
        // Collisions avec les bonus
        for (let i = 0; i < bonuses.length; i++) {
            const bonus = bonuses[i];
            if (
                player.x < bonus.x + bonus.width &&
                player.x + player.width > bonus.x &&
                player.y < bonus.y + bonus.height &&
                player.y + player.height > bonus.y
            ) {
                // Bonus collecté
                bonuses.splice(i, 1);
                
                if (bonus.type === 'coin') {
                    score += isDoubleScoreActive ? 20 : 10;
                    if (soundEnabled) playCoinSound();
                } else if (bonus.type === 'battery') {
                    lives = Math.min(lives + 1, 3);
                    livesEl.textContent = lives;
                    if (soundEnabled) playBatterySound();
                } else if (bonus.type === 'magnet') {
                    isMagnetActive = true;
                    magnetTimer = 3000; // 3 secondes
                    powerupIndicator.textContent = '🧲 Aimant actif';
                    powerupIndicator.classList.add('active');
                    if (soundEnabled) playMagnetSound();
                }
                break;
            }
        }
    } else {
        // Collisions avec les obstacles (mode multijoueur)
        for (let i = 0; i < obstacles.length; i++) {
            const obstacle = obstacles[i];
            for (let j = 0; j < players.length; j++) {
                if (
                    players[j].x < obstacle.x + obstacle.width &&
                    players[j].x + players[j].width > obstacle.x &&
                    players[j].y < obstacle.y + obstacle.height &&
                    players[j].y + players[j].height > obstacle.y
                ) {
                    // Collision détectée
                    obstacles.splice(i, 1);
                    players[j].lives--;
                    if (j === 0) player1LivesEl.textContent = players[j].lives;
                    else player2LivesEl.textContent = players[j].lives;
                    
                    if (soundEnabled) playGameOverSound();
                    
                    // Vérifier si les deux joueurs sont morts
                    if (players[0].lives <= 0 && players[1].lives <= 0) {
                        endGame();
                    }
                    break;
                }
            }
        }
        
        // Collisions avec les bonus (mode multijoueur)
        for (let i = 0; i < bonuses.length; i++) {
            const bonus = bonuses[i];
            for (let j = 0; j < players.length; j++) {
                if (
                    players[j].x < bonus.x + bonus.width &&
                    players[j].x + players[j].width > bonus.x &&
                    players[j].y < bonus.y + bonus.height &&
                    players[j].y + players[j].height > bonus.y
                ) {
                    // Bonus collecté
                    bonuses.splice(i, 1);
                    
                    if (bonus.type === 'coin') {
                        players[j].score += isDoubleScoreActive ? 20 : 10;
                        if (j === 0) player1ScoreEl.textContent = Math.floor(players[j].score);
                        else player2ScoreEl.textContent = Math.floor(players[j].score);
                        if (soundEnabled) playCoinSound();
                    } else if (bonus.type === 'battery') {
                        players[j].lives = Math.min(players[j].lives + 1, 3);
                        if (j === 0) player1LivesEl.textContent = players[j].lives;
                        else player2LivesEl.textContent = players[j].lives;
                        if (soundEnabled) playBatterySound();
                    } else if (bonus.type === 'magnet') {
                        isMagnetActive = true;
                        magnetTimer = 3000; // 3 secondes
                        multiplayerPowerupIndicator.textContent = '🧲 Aimant actif';
                        multiplayerPowerupIndicator.classList.add('active');
                        if (soundEnabled) playMagnetSound();
                    }
                    break;
                }
            }
        }
    }
}

// Mettre à jour les power-ups
function updatePowerUps(deltaTime) {
    if (isMagnetActive) {
        magnetTimer -= deltaTime;
        if (magnetTimer <= 0) {
            isMagnetActive = false;
            if (gameMode === 'single') {
                powerupIndicator.classList.remove('active');
            } else {
                multiplayerPowerupIndicator.classList.remove('active');
            }
        }
    }
    
    if (isDoubleScoreActive) {
        doubleScoreTimer -= deltaTime;
        if (doubleScoreTimer <= 0) {
            isDoubleScoreActive = false;
            if (gameMode === 'single') {
                powerupIndicator.classList.remove('active');
            } else {
                multiplayerPowerupIndicator.classList.remove('active');
            }
        }
    }
}

// Vérifier les débocages de skins
function checkSkinUnlocks() {
    skins.forEach(skin => {
        if (!skin.unlocked && Math.floor(score) >= skin.requirement) {
            skin.unlocked = true;
            saveUnlockedSkins();
            initSkinsMenu();
        }
    });
}

// Fin du jeu
function endGame() {
    gameRunning = false;
    stopBackgroundMusic();
    
    if (gameMode === 'single') {
        finalScoreEl.textContent = Math.floor(score);
        finalBestScoreEl.textContent = bestScore;
        gameOverScreen.classList.remove('hidden');
    } else {
        multiplayerFinalScoreP1El.textContent = Math.floor(players[0].score);
        multiplayerFinalScoreP2El.textContent = Math.floor(players[1].score);
        multiplayerFinalBestScoreEl.textContent = bestScore;
        multiplayerGameOverScreen.classList.remove('hidden');
    }
    
    if (soundEnabled) playGameOverSound();
}

// ==================== DESSIN ====================
function draw() {
    // Effacer le canvas
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Dessiner le fond
    drawBackground();
    
    // Dessiner le sol
    drawGround();
    
    // Dessiner les obstacles
    drawObstacles();
    
    // Dessiner les bonus
    drawBonuses();
    
    if (gameMode === 'single') {
        // Dessiner le joueur (mode solo)
        drawPlayer();
    } else {
        // Dessiner les joueurs (mode multijoueur)
        drawPlayers();
    }
}

// Dessiner le fond
function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(1, '#16213e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Dessiner des étoiles pour le fond
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    for (let i = 0; i < 50; i++) {
        const x = Math.random() * CANVAS_WIDTH;
        const y = Math.random() * CANVAS_HEIGHT;
        const size = Math.random() * 2;
        ctx.fillRect(x, y, size, size);
    }
}

// Dessiner le sol
function drawGround() {
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(0, groundY, CANVAS_WIDTH, GROUND_HEIGHT);
    
    // Lignes pour simuler un sol en mouvement
    ctx.fillStyle = '#34495e';
    for (let x = 0; x < CANVAS_WIDTH; x += 50) {
        ctx.fillRect(x, groundY, 20, 5);
    }
}

// Dessiner les obstacles
function drawObstacles() {
    obstacles.forEach(obstacle => {
        ctx.fillStyle = obstacle.color;
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        
        // Ajouter des détails
        if (obstacle.type === 'trash') {
            ctx.fillStyle = '#555';
            ctx.fillRect(obstacle.x + 5, obstacle.y + 5, 10, 10);
            ctx.fillRect(obstacle.x + 25, obstacle.y + 5, 10, 10);
        } else if (obstacle.type === 'bag') {
            ctx.fillStyle = '#111';
            ctx.fillRect(obstacle.x + 5, obstacle.y + 10, 20, 30);
        } else if (obstacle.type === 'toxic') {
            ctx.fillStyle = '#c0392b';
            ctx.beginPath();
            ctx.arc(obstacle.x + 20, obstacle.y + 20, 15, 0, Math.PI * 2);
            ctx.fill();
        }
    });
}

// Dessiner les bonus
function drawBonuses() {
    bonuses.forEach(bonus => {
        if (bonus.type === 'coin') {
            ctx.fillStyle = '#f1c40f';
            ctx.beginPath();
            ctx.arc(bonus.x + 15, bonus.y + 15, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#f39c12';
            ctx.beginPath();
            ctx.arc(bonus.x + 15, bonus.y + 15, 8, 0, Math.PI * 2);
            ctx.fill();
        } else if (bonus.type === 'battery') {
            ctx.fillStyle = '#2ecc71';
            ctx.fillRect(bonus.x + 5, bonus.y + 10, 20, 10);
            ctx.fillRect(bonus.x + 8, bonus.y + 5, 14, 5);
            ctx.fillStyle = '#27ae60';
            ctx.fillRect(bonus.x + 12, bonus.y + 15, 6, 5);
        } else if (bonus.type === 'magnet') {
            ctx.fillStyle = '#9b59b6';
            ctx.beginPath();
            ctx.arc(bonus.x + 15, bonus.y + 15, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#8e44ad';
            ctx.fillRect(bonus.x + 12, bonus.y + 5, 6, 20);
            ctx.fillRect(bonus.x + 5, bonus.y + 12, 20, 6);
        }
    });
}

// Dessiner le joueur (mode solo)
function drawPlayer() {
    const selectedSkin = skins.find(skin => skin.id === player.skin);
    const color = selectedSkin ? selectedSkin.color : player.color;
    
    // Corps de la poubelle
    ctx.fillStyle = color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    // Couvercle
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(player.x - 5, player.y, player.width + 10, 10);
    
    // Écran tactile (pour SmartBin)
    ctx.fillStyle = '#ecf0f1';
    ctx.fillRect(player.x + 10, player.y + 10, 20, 15);
    ctx.fillStyle = '#7f8c8d';
    ctx.fillRect(player.x + 12, player.y + 12, 16, 11);
    
    // Yeux
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(player.x + 10, player.y + 20, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(player.x + 30, player.y + 20, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Bouche (sourire)
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(player.x + 20, player.y + 30, 8, 0, Math.PI);
    ctx.stroke();
}

// Dessiner les joueurs (mode multijoueur)
function drawPlayers() {
    for (let i = 0; i < players.length; i++) {
        const p = players[i];
        const selectedSkin = skins.find(skin => skin.id === p.skin);
        const color = selectedSkin ? selectedSkin.color : p.color;
        
        // Corps de la poubelle
        ctx.fillStyle = color;
        ctx.fillRect(p.x, p.y, p.width, p.height);
        
        // Couvercle
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(p.x - 5, p.y, p.width + 10, 10);
        
        // Écran tactile
        ctx.fillStyle = '#ecf0f1';
        ctx.fillRect(p.x + 10, p.y + 10, 20, 15);
        ctx.fillStyle = '#7f8c8d';
        ctx.fillRect(p.x + 12, p.y + 12, 16, 11);
        
        // Yeux
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(p.x + 10, p.y + 20, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p.x + 30, p.y + 20, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Bouche
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x + 20, p.y + 30, 8, 0, Math.PI);
        ctx.stroke();
        
        // Indiquer le numéro du joueur
        ctx.fillStyle = 'white';
        ctx.font = '16px Press Start 2P';
        ctx.fillText(`P${i + 1}`, p.x + 5, p.y + 45);
    }
}

// ==================== DÉMARRAGE ====================
document.addEventListener('DOMContentLoaded', init);
