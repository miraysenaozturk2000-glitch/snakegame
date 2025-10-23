// Canvas ve Context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Oyun Değişkenleri
const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake = [{ x: 10, y: 10 }];
let food = { x: 15, y: 15 };
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameRunning = false;
let gamePaused = false;
let gameSpeed = 100; // milliseconds

// DOM Elementleri
const scoreDisplay = document.getElementById('score');
const highScoreDisplay = document.getElementById('highScore');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const gameOverModal = document.getElementById('gameOverModal');
const pauseModal = document.getElementById('pauseModal');
const finalScoreDisplay = document.getElementById('finalScore');
const highScoreMessage = document.getElementById('highScoreMessage');
const restartBtn = document.getElementById('restartBtn');
const resumeBtn = document.getElementById('resumeBtn');

// Yüksek Puanı Göster
highScoreDisplay.textContent = highScore;

// Oyun Döngüsü
let gameLoop;

// Başlat Butonu
startBtn.addEventListener('click', () => {
    if (!gameRunning) {
        gameRunning = true;
        gamePaused = false;
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        gameOverModal.classList.remove('show');
        pauseModal.classList.remove('show');
        gameLoop = setInterval(update, gameSpeed);
    }
});

// Duraklat Butonu
pauseBtn.addEventListener('click', () => {
    if (gameRunning && !gamePaused) {
        gamePaused = true;
        clearInterval(gameLoop);
        pauseModal.classList.add('show');
    }
});

// Devam Et Butonu
resumeBtn.addEventListener('click', () => {
    if (gamePaused) {
        gamePaused = false;
        pauseModal.classList.remove('show');
        gameLoop = setInterval(update, gameSpeed);
    }
});

// Sıfırla Butonu
resetBtn.addEventListener('click', () => {
    resetGame();
});

// Yeniden Oyna Butonu
restartBtn.addEventListener('click', () => {
    resetGame();
    gameRunning = true;
    gamePaused = false;
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    gameOverModal.classList.remove('show');
    gameLoop = setInterval(update, gameSpeed);
});

// Oyunu Sıfırla
function resetGame() {
    clearInterval(gameLoop);
    snake = [{ x: 10, y: 10 }];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    gameRunning = false;
    gamePaused = false;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    scoreDisplay.textContent = score;
    gameOverModal.classList.remove('show');
    pauseModal.classList.remove('show');
    generateFood();
    draw();
}

// Yön Kontrolü
document.addEventListener('keydown', (e) => {
    if (!gameRunning || gamePaused) return;

    switch (e.key.toLowerCase()) {
        case 'arrowup':
        case 'w':
            if (direction.y === 0) nextDirection = { x: 0, y: -1 };
            e.preventDefault();
            break;
        case 'arrowdown':
        case 's':
            if (direction.y === 0) nextDirection = { x: 0, y: 1 };
            e.preventDefault();
            break;
        case 'arrowleft':
        case 'a':
            if (direction.x === 0) nextDirection = { x: -1, y: 0 };
            e.preventDefault();
            break;
        case 'arrowright':
        case 'd':
            if (direction.x === 0) nextDirection = { x: 1, y: 0 };
            e.preventDefault();
            break;
    }
});

// Yemek Oluştur
function generateFood() {
    let newFood;
    let foodOnSnake;
    
    do {
        foodOnSnake = false;
        newFood = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
        
        // Yemeğin yılan üzerinde olup olmadığını kontrol et
        for (let segment of snake) {
            if (segment.x === newFood.x && segment.y === newFood.y) {
                foodOnSnake = true;
                break;
            }
        }
    } while (foodOnSnake);
    
    food = newFood;
}

// Güncelle
function update() {
    direction = nextDirection;

    // Yeni baş pozisyonu
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

    // Duvar Çarpışması
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        endGame();
        return;
    }

    // Kendi Vücuduna Çarpışma
    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            endGame();
            return;
        }
    }

    // Yemeği Ye
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreDisplay.textContent = score;
        
        // Hız Artır
        if (score % 50 === 0 && gameSpeed > 50) {
            gameSpeed -= 5;
            clearInterval(gameLoop);
            gameLoop = setInterval(update, gameSpeed);
        }
        
        generateFood();
    } else {
        // Kuyruk Kısalt
        snake.pop();
    }

    // Baş Ekle
    snake.unshift(head);

    draw();
}

// Çiz
function draw() {
    // Arka Plan
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid Çiz (opsiyonel)
    ctx.strokeStyle = '#2a2a4e';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= tileCount; i++) {
        // Yatay çizgiler
        ctx.beginPath();
        ctx.moveTo(0, i * gridSize);
        ctx.lineTo(canvas.width, i * gridSize);
        ctx.stroke();

        // Dikey çizgiler
        ctx.beginPath();
        ctx.moveTo(i * gridSize, 0);
        ctx.lineTo(i * gridSize, canvas.height);
        ctx.stroke();
    }

    // Yılanı Çiz
    for (let i = 0; i < snake.length; i++) {
        const segment = snake[i];
        
        if (i === 0) {
            // Baş
            ctx.fillStyle = '#00ff88';
            ctx.shadowColor = '#00ff88';
            ctx.shadowBlur = 10;
        } else {
            // Vücut
            const opacity = 1 - (i / snake.length) * 0.5;
            ctx.fillStyle = `rgba(0, 255, 136, ${opacity})`;
            ctx.shadowColor = 'rgba(0, 255, 136, 0.5)';
            ctx.shadowBlur = 5;
        }
        
        ctx.fillRect(
            segment.x * gridSize + 1,
            segment.y * gridSize + 1,
            gridSize - 2,
            gridSize - 2
        );
    }

    ctx.shadowColor = 'transparent';

    // Yemeği Çiz
    ctx.fillStyle = '#ff4444';
    ctx.shadowColor = '#ff4444';
    ctx.shadowBlur = 15;
    
    // Yemeği Döndür
    const centerX = food.x * gridSize + gridSize / 2;
    const centerY = food.y * gridSize + gridSize / 2;
    
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate((Date.now() / 1000) % (Math.PI * 2));
    
    // Elmas şekli
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(8, 0);
    ctx.lineTo(0, 8);
    ctx.lineTo(-8, 0);
    ctx.closePath();
    ctx.fill();
    
    ctx.restore();
    ctx.shadowColor = 'transparent';
}

// Oyun Bitti
function endGame() {
    gameRunning = false;
    clearInterval(gameLoop);
    startBtn.disabled = false;
    pauseBtn.disabled = true;

    finalScoreDisplay.textContent = score;

    // Yüksek Puan Kontrolü
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreDisplay.textContent = highScore;
        highScoreMessage.textContent = '🎉 YENİ REKOR! Tebrikler!';
        highScoreMessage.style.color = '#f5576c';
    } else {
        highScoreMessage.textContent = `Yüksek Puan: ${highScore}`;
        highScoreMessage.style.color = '#667eea';
    }

    gameOverModal.classList.add('show');
}

// İlk Çizim
generateFood();
draw();

