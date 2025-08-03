// Mengambil elemen-elemen DOM
const gameArea = document.getElementById('game-area');
const scoreValue = document.getElementById('score-value');
const timeValue = document.getElementById('time-value');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScore = document.getElementById('final-score');
const restartButton = document.getElementById('restart-button');
const leftButton = document.getElementById('left-button');
const rightButton = document.getElementById('right-button');
const fuelValue = document.getElementById('fuel-value');
const pauseButton = document.getElementById('pause-button');
const pauseScreen = document.getElementById('pause-screen');
const visualEffectsContainer = document.getElementById('visual-effects');

// Elemen Audio
const coinSound = document.getElementById('coinSound');
const fuelSound = document.getElementById('fuelSound');
const crashSound = document.getElementById('crashSound');
const buttonSound = document.getElementById('buttonSound');
const bgMusic = document.getElementById('bgMusic');
const menuMusic = document.getElementById('menuMusic');

// Elemen Menu Awal dan Instruksi
const startMenuScreen = document.getElementById('start-menu-screen');
const startGameButton = document.getElementById('start-game-button');
const instructionsButton = document.getElementById('instructions-button');
const instructionsScreen = document.getElementById('instructions-screen');
const closeInstructionsButton = document.getElementById('close-instructions-button');
const highScoreValueDisplay = document.getElementById('high-score-value');
const finalHighScoreDisplay = document.getElementById('final-high-score');
const backToMenuButton = document.getElementById('back-to-menu-button');
const gameContainer = document.getElementById('game-container'); // Tambahkan ini

// Variabel Game State
let playerCarElement;
let score = 0;
let time = 0;
let gameInterval;
let gameObjects = [];
let scoreNotificationElement;
let currentLane = 1;
let isGameOver = false;
let isPaused = false;
let isShielded = false;
let shieldTimer;
let highScore = 0;
let currentSeason = 'sunny';

// Konstanta Game yang disesuaikan
const LANE_WIDTH = 133.33;
const CAR_WIDTH = 100;
const CAR_HEIGHT = 150;
const COIN_SIZE = 100;
const FUEL_SIZE = 100;

// Variabel kecepatan dan level
let currentSpeed = 8;
const FUEL_DECREASE_RATE = 0.05;
const FUEL_INCREASE_AMOUNT = 30;
const SCORE_COIN_AMOUNT = 10;
const SCORE_SUPER_COIN = 50;
const SHIELD_DURATION = 7000;
let fuel = 100;
let currentLevel = 1;
let objectSpawnDelay = 800;

const SEASON_LEVELS = {
    sunny: { minScore: 0, maxScore: 300, speedModifier: 1 },
    cloudy: { minScore: 301, maxScore: 600, speedModifier: 1.2 },
    snowy: { minScore: 601, maxScore: 99999, speedModifier: 1.5 },
};

// Posisi X untuk setiap jalur
const lanePositions = [
    LANE_WIDTH / 2 - CAR_WIDTH / 2,
    LANE_WIDTH + LANE_WIDTH / 2 - CAR_WIDTH / 2,
    LANE_WIDTH * 2 + LANE_WIDTH / 2 - CAR_WIDTH / 2,
];

const obstacleImages = ['assets/images/obstacle_car_3d_1.png', 'assets/images/obstacle_car_3d_2.png', 'assets/images/obstacle_truck.png'];
const objectTypes = [
    { type: 'obstacle', rarity: 0.50 },
    { type: 'coin', rarity: 0.25 },
    { type: 'super-coin', rarity: 0.05 },
    { type: 'fuel', rarity: 0.10 },
    { type: 'shield-powerup', rarity: 0.10 }
];

// Fungsi untuk mendeteksi apakah perangkat mobile
function isMobileDevice() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

// Fungsi untuk memainkan suara
function playSound(sound) {
    if (sound.paused) {
        sound.play();
    } else {
        sound.currentTime = 0;
        sound.play();
    }
}

// Fungsi untuk menyimpan skor tertinggi
function saveHighScore() {
    localStorage.setItem('miniRaceHighScore', highScore);
}

// Fungsi untuk memuat skor tertinggi
function loadHighScore() {
    const savedHighScore = localStorage.getItem('miniRaceHighScore');
    if (savedHighScore) {
        highScore = parseInt(savedHighScore);
    }
    highScoreValueDisplay.textContent = highScore;
    finalHighScoreDisplay.textContent = highScore;
}

// --- FUNGSI BARU UNTUK MENGELOLA TAMPILAN LAYAR ---
function hideAllScreens() {
    startMenuScreen.classList.add('hidden');
    instructionsScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    pauseScreen.classList.add('hidden');
}

function showStartMenu() {
    hideAllScreens();
    startMenuScreen.classList.remove('hidden');
    gameArea.classList.add('menu-active'); // Sembunyikan UI game
    menuMusic.play().catch(e => console.log("User interaction required to play audio."));
    bgMusic.pause(); // Pastikan musik game berhenti
    loadHighScore(); // Perbarui high score di menu
}

function showInstructions() {
    hideAllScreens();
    instructionsScreen.classList.remove('hidden');
    gameArea.classList.add('menu-active'); // Pastikan UI game tetap tersembunyi
    // Musik menu tetap diputar
}

function showGameOver() {
    hideAllScreens();
    gameOverScreen.classList.remove('hidden');
    gameArea.classList.add('game-over'); // Sembunyikan UI game
    bgMusic.pause();
    bgMusic.currentTime = 0;
    menuMusic.play().catch(e => console.log("User interaction required to play audio."));
}

// Fungsi untuk memulai game
function startGame() {
    isGameOver = false;
    isPaused = false;
    isShielded = false;
    score = 0;
    time = 0;
    currentLane = 1;
    currentSpeed = 8;
    fuel = 100;
    currentLevel = 1;
    objectSpawnDelay = 800;

    gameObjects.forEach(obj => obj.element.remove());
    gameObjects = [];

    hideAllScreens(); // Sembunyikan semua layar menu
    gameArea.classList.remove('menu-active'); // Tampilkan UI game
    gameArea.classList.remove('game-over'); // Hapus class game-over

    createPlayerCar();
    playerCarElement.classList.remove('shielded');

    scoreValue.textContent = score;
    timeValue.textContent = formatTime(time);
    fuelValue.textContent = `${Math.floor(fuel)}%`;

     if (!scoreNotificationElement) {
        scoreNotificationElement = document.createElement('div');
        scoreNotificationElement.classList.add('score-notification');
        gameArea.appendChild(scoreNotificationElement);
    }
    scoreNotificationElement.style.opacity = '0'; // Sembunyikan di awal

    menuMusic.pause();
    menuMusic.currentTime = 0;
    bgMusic.play().catch(e => console.log("User interaction required to play audio."));

    clearInterval(gameInterval);
    gameInterval = setInterval(gameLoop, 1000 / 60);

    changeSeason('sunny');

    setTimeout(spawnObject, objectSpawnDelay);
}

// Fungsi untuk membuat mobil pemain
function createPlayerCar() {
    if (playerCarElement) {
        playerCarElement.remove();
    }
    playerCarElement = document.createElement('div');
    playerCarElement.classList.add('player-car');
    gameArea.appendChild(playerCarElement);
    playerCarElement.style.left = `${lanePositions[currentLane]}px`;
    playerCarElement.style.bottom = '40px';
}

// Fungsi untuk berpindah jalur
function moveLane(direction) {
    if (isGameOver || isPaused) return;

    playerCarElement.classList.remove('left', 'right');

    if (direction === 'left' && currentLane > 0) {
        currentLane--;
        playerCarElement.classList.add('left');
    } else if (direction === 'right' && currentLane < 2) {
        currentLane++;
        playerCarElement.classList.add('right');
    }
    playerCarElement.style.left = `${lanePositions[currentLane]}px`;

    setTimeout(() => {
        playerCarElement.classList.remove('left', 'right');
    }, 200);
}

// Fungsi untuk membuat objek (rintangan, koin, atau bensin)
function spawnObject() {
    if (isGameOver || isPaused) return;

    const lane = Math.floor(Math.random() * 3);
    const random = Math.random();
    let objectType;
    let cumulativeRarity = 0;

    for (const type of objectTypes) {
        cumulativeRarity += type.rarity;
        if (random < cumulativeRarity) {
            objectType = type.type;
            break;
        }
    }

    const newObjectElement = document.createElement('div');

    let objectSize;
    if (objectType === 'obstacle') {
        const carType = obstacleImages[Math.floor(Math.random() * obstacleImages.length)];
        newObjectElement.style.backgroundImage = `url('${carType}')`;
        newObjectElement.classList.add('obstacle');
        objectSize = CAR_WIDTH;
        if (carType === 'assets/images/obstacle_truck.png') {
            newObjectElement.classList.add('white-truck');
        }
    } else if (objectType === 'coin') {
        newObjectElement.style.backgroundImage = `url('assets/images/coin_hd.png')`;
        newObjectElement.classList.add('coin');
        objectSize = COIN_SIZE;
    } else if (objectType === 'super-coin') {
        newObjectElement.style.backgroundImage = `url('assets/images/super_coin.png')`;
        newObjectElement.classList.add('super-coin');
        objectSize = COIN_SIZE;
    } else if (objectType === 'fuel') {
        newObjectElement.style.backgroundImage = `url('assets/images/fuel_can.png')`;
        newObjectElement.classList.add('fuel');
        objectSize = FUEL_SIZE;
    } else if (objectType === 'shield-powerup') {
        newObjectElement.style.backgroundImage = `url('assets/images/shield_icon.png')`;
        newObjectElement.classList.add('shield-powerup');
        objectSize = FUEL_SIZE;
    }

    gameArea.appendChild(newObjectElement);

    const newObject = {
        element: newObjectElement,
        y: -objectSize,
        x: 0,
        type: objectType,
        lane: lane
    };

    newObject.x = (lane * LANE_WIDTH) + (LANE_WIDTH / 2) - (objectSize / 2);

    newObject.element.style.left = `${newObject.x}px`;
    newObject.element.style.top = `${newObject.y}px`;
    gameObjects.push(newObject);

    // --- BAGIAN YANG DIUBAH/DITAMBAH ---
    let newSpawnDelay = objectSpawnDelay;

    if (currentSeason === 'cloudy') {
        // Kurangi spawn delay saat musim mendung
        newSpawnDelay -= 150;
    } else if (currentSeason === 'snowy') {
        // Kurangi spawn delay lebih banyak saat musim salju
        newSpawnDelay -= 300;
    }

    // Pastikan spawn delay tidak kurang dari batas minimum
    if (newSpawnDelay < 300) newSpawnDelay = 300;
    setTimeout(spawnObject, newSpawnDelay + (Math.random() * 200));
    // --- AKHIR BAGIAN YANG DIUBAH/DITAMBAH ---
}

// Fungsi untuk mengaktifkan perisai
function activateShield() {
    console.log("Fungsi activateShield() dipanggil!");
    isShielded = true;
    playerCarElement.classList.add('shielded');

    // Hapus timer dan notifikasi lama jika ada
    clearTimeout(shieldTimer);
    const existingNotification = document.getElementById('shield-notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    let shieldDurationLeft = SHIELD_DURATION;
    
    // Buat elemen notifikasi baru
    const shieldNotification = document.createElement('div');
    shieldNotification.id = 'shield-notification';
    shieldNotification.textContent = `Shield Aktif: ${shieldDurationLeft / 1000}s`;
    gameArea.appendChild(shieldNotification);

    // Timer untuk memperbarui hitungan mundur
    const updateNotification = setInterval(() => {
        shieldDurationLeft -= 1000;
        if (shieldDurationLeft <= 0) {
            clearInterval(updateNotification);
            shieldNotification.remove();
        } else {
            shieldNotification.textContent = `Shield Aktif: ${shieldDurationLeft / 1000}s`;
        }
    }, 1000);

    // Timer utama untuk mengakhiri efek perisai
    shieldTimer = setTimeout(() => {
        isShielded = false;
        playerCarElement.classList.remove('shielded');
        shieldNotification.remove();
    }, SHIELD_DURATION);
}

// Fungsi untuk pause/unpause game
function togglePause() {
    isPaused = !isPaused;
    playSound(buttonSound);
    if (isPaused) {
        pauseButton.textContent = '▶️';
        pauseScreen.classList.remove('hidden');
        bgMusic.pause();
    } else {
        pauseButton.textContent = '⏸️';
        pauseScreen.classList.add('hidden');
        bgMusic.play();
    }
}

// Loop utama game
function gameLoop() {
    if (isGameOver || isPaused) return;

    fuel -= FUEL_DECREASE_RATE;
    if (fuel <= 0) {
        fuel = 0;
        endGame();
    }
    fuelValue.textContent = `${Math.floor(fuel)}%`;

    gameObjects.forEach(obj => {
        obj.y += currentSpeed;
        obj.element.style.top = `${obj.y}px`;
    });

    gameObjects = gameObjects.filter(obj => {
        if (obj.y > gameArea.clientHeight) {
            obj.element.remove();
            return false;
        }
        return true;
    });

    const animationSpeedFactor = 10;
    const animationDuration = (1 / (currentSpeed / animationSpeedFactor)) + 's';
    gameArea.style.animationDuration = animationDuration;

    checkCollisions();

    if (!isGameOver) {
        time += 1 / 60;
        timeValue.textContent = formatTime(time);

        // Memeriksa kenaikan level dan musim
        const nextLevel = Math.floor(score / 100) + 1;
        if (nextLevel > currentLevel) {
            currentLevel++;
            currentSpeed += 1;

            // **Tambahkan kode ini:** Logika pergantian musim
            if (score >= SEASON_LEVELS.cloudy.minScore && currentSeason !== 'cloudy') {
            changeSeason('cloudy');
            } else if (score >= SEASON_LEVELS.snowy.minScore && currentSeason !== 'snowy') {
                changeSeason('snowy');
            }
        }
    }
}

// Fungsi untuk mendeteksi tabrakan
// script.js

function checkCollisions() {
    if (!playerCarElement) return;

    // Filter gameObjects di luar loop forEach untuk performa yang lebih baik
    gameObjects = gameObjects.filter(obj => {
        const playerRect = playerCarElement.getBoundingClientRect();
        const objRect = obj.element.getBoundingClientRect();

        // Cek apakah ada tabrakan
        const isColliding = (
            playerRect.left < objRect.right &&
            playerRect.right > objRect.left &&
            playerRect.top < objRect.bottom &&
            playerRect.bottom > objRect.top
        );

        if (isColliding) {
            // Lakukan aksi berdasarkan tipe objek
            handleCollision(obj);
            // Hapus objek yang bertabrakan dari array
            obj.element.remove();
            return false; // Jangan simpan objek yang sudah bertabrakan
        }

        // Jika objek keluar dari layar, hapus juga
        if (obj.y > gameArea.clientHeight) {
            obj.element.remove();
            return false;
        }

        return true; // Pertahankan objek yang tidak bertabrakan
    });
}

// GANTI SELURUH FUNGSI handleCollision() ANDA DENGAN KODE DI BAWAH INI

function handleCollision(obj) {
    if (obj.type === 'obstacle') {
        if (isShielded) {
            playSound(buttonSound);
            playCollectAnimation(obj.element); 
        } else {
            playerCarElement.classList.add('hit');
            setTimeout(() => playerCarElement.classList.remove('hit'), 300);
            playCrashAnimation(playerCarElement);
            endGame();
        }
    } else { // Ini adalah item (koin, bensin, perisai)
        let notificationText = '';
        let notificationClass = '';
        
        if (obj.type === 'coin') {
            score += SCORE_COIN_AMOUNT;
            playSound(coinSound);
            playCollectAnimation(obj.element); // Animasi lingkaran kuning hanya untuk koin
            notificationText = `+${SCORE_COIN_AMOUNT} Poin`;
            notificationClass = 'coin-notification';
        } else if (obj.type === 'super-coin') {
            score += SCORE_SUPER_COIN;
            playSound(coinSound);
            playCollectAnimation(obj.element); // Animasi lingkaran kuning hanya untuk super koin
            notificationText = `+${SCORE_SUPER_COIN} Poin`;
            notificationClass = 'super-coin-notification';
        } else if (obj.type === 'fuel') {
            fuel = Math.min(100, fuel + FUEL_INCREASE_AMOUNT);
            fuelValue.textContent = `${Math.floor(fuel)}%`;
            playSound(fuelSound);
            notificationText = `+${FUEL_INCREASE_AMOUNT}% Bensin`;
            notificationClass = 'fuel-notification';
        } else if (obj.type === 'shield-powerup') {
            activateShield();
            notificationText = `Shield Aktif`;
            notificationClass = 'shield-powerup-notification';
        }
        
        // Tampilkan notifikasi teks
        if (notificationText) {
            scoreNotificationElement.textContent = notificationText;
            scoreNotificationElement.className = 'score-notification'; 
            scoreNotificationElement.classList.add(notificationClass);
            
            // Hitung posisi notifikasi relatif terhadap gameArea
            const itemRect = obj.element.getBoundingClientRect();
            const gameAreaRect = gameArea.getBoundingClientRect();
            scoreNotificationElement.style.left = `${itemRect.left - gameAreaRect.left + itemRect.width / 2}px`;
            scoreNotificationElement.style.top = `${itemRect.top - gameAreaRect.top - 50}px`;

            scoreNotificationElement.style.opacity = '1';
            
            setTimeout(() => {
                scoreNotificationElement.style.opacity = '0';
            }, 800);
        }
        
        // Perbarui UI skor dan tambahkan animasi
        scoreValue.textContent = Math.floor(score);
        scoreValue.classList.add('score-highlight');
        setTimeout(() => scoreValue.classList.remove('score-highlight'), 300);
    }
}

// Fungsi untuk animasi saat mengumpulkan item
function playCollectAnimation(targetElement) {
    const animation = document.createElement('div');
    animation.classList.add('collect-animation');
    gameArea.appendChild(animation);
    
    // Gunakan posisi elemen target (koin/rintangan)
    const targetRect = targetElement.getBoundingClientRect();
    const gameAreaRect = gameArea.getBoundingClientRect();
    
    animation.style.left = `${targetRect.left - gameAreaRect.left + targetRect.width / 2}px`;
    animation.style.top = `${targetRect.top - gameAreaRect.top + targetRect.height / 2}px`;

    // Hapus elemen animasi setelah selesai
    animation.addEventListener('animationend', () => {
        animation.remove();
    });
}

// Fungsi untuk animasi saat tabrakan
function playCrashAnimation(element) {
    element.classList.add('crash');
    gameArea.classList.add('shake');

    // Hapus mobil pemain setelah animasi crash
    setTimeout(() => {
        element.remove();
    }, 500);

    setTimeout(() => {
        gameArea.classList.remove('shake');
    }, 200);
    playSound(crashSound);
}

// --- FUNGSI BARU UNTUK MENGELOLA MUSIM ---
function changeSeason(season) {
    // Hapus semua kelas musim yang ada
    gameArea.classList.remove('season-sunny', 'season-cloudy', 'season-snowy');
    gameContainer.classList.remove('season-sunny', 'season-cloudy', 'season-snowy');

    // Tambahkan kelas musim yang baru
    gameArea.classList.add(`season-${season}`);
    gameContainer.classList.add(`season-${season}`);

    currentSeason = season;
    console.log(`Musim berubah menjadi: ${currentSeason}`);
}

// Fungsi untuk mengakhiri game
function endGame() {
    isGameOver = true;
    clearInterval(gameInterval);
    finalScore.textContent = Math.floor(score);

    if (score > highScore) {
        highScore = Math.floor(score);
        saveHighScore();
    }
    finalHighScoreDisplay.textContent = highScore;

    showGameOver(); // Panggil fungsi baru untuk menampilkan Game Over screen
}

// Fungsi untuk format waktu
function formatTime(seconds) {
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Tampilkan start menu saat pertama kali dimuat
    showStartMenu(); // Panggil fungsi baru untuk menampilkan Start Menu

    // Event listener untuk tombol "Mulai Bermain"
    startGameButton.addEventListener('click', () => {
        playSound(buttonSound);
        startGame();
    });

    // Event listener untuk tombol "Cara Bermain"
    instructionsButton.addEventListener('click', () => {
        playSound(buttonSound);
        showInstructions(); // Panggil fungsi baru untuk menampilkan Instruksi
    });

    // Event listener untuk tombol "Tutup" di layar instruksi
    closeInstructionsButton.addEventListener('click', () => {
        playSound(buttonSound);
        showStartMenu(); // Panggil fungsi baru untuk kembali ke Start Menu
    });

    // Event listener untuk tombol "Kembali ke Menu" di layar Game Over
    backToMenuButton.addEventListener('click', () => {
        playSound(buttonSound);
        showStartMenu(); // Panggil fungsi baru untuk kembali ke Start Menu
    });

    // Event listener untuk tombol "Mulai Lagi" di layar Game Over
    restartButton.addEventListener('click', () => {
        playSound(buttonSound);
        startGame();
    });

    if (isMobileDevice()) {
        let touchStartX = 0;
        gameArea.addEventListener('touchstart', (e) => {
            // Hanya izinkan kontrol sentuh jika game sedang berjalan
            if (!startMenuScreen.classList.contains('hidden') || !instructionsScreen.classList.contains('hidden') || isGameOver) return;
            touchStartX = e.touches[0].clientX;
        });
        gameArea.addEventListener('touchmove', (e) => {
            // Hanya izinkan kontrol sentuh jika game sedang berjalan
            if (!startMenuScreen.classList.contains('hidden') || !instructionsScreen.classList.contains('hidden') || isGameOver) return;
            const touchMoveX = e.touches[0].clientX;
            const diff = touchMoveX - touchStartX;
            if (Math.abs(diff) > 20) {
                if (diff > 0) {
                    moveLane('right');
                } else {
                    moveLane('left');
                }
                touchStartX = touchMoveX;
            }
        });
    } else {
        document.addEventListener('keydown', (e) => {
            // Hanya izinkan kontrol keyboard jika game sedang berjalan (tidak di menu atau pause)
            if (!startMenuScreen.classList.contains('hidden') || !instructionsScreen.classList.contains('hidden') || isGameOver) return;
            if (e.key === 'ArrowLeft') moveLane('left');
            if (e.key === 'ArrowRight') moveLane('right');
            if (e.key === ' ' || e.key === 'p') {
                playSound(buttonSound);
                togglePause();
            }
        });
        leftButton.addEventListener('click', () => {
            moveLane('left');
        });
        rightButton.addEventListener('click', () => {
            moveLane('right');
        });
    }

    pauseButton.addEventListener('click', () => {
        playSound(buttonSound);
        togglePause();
    });
});