const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const timeElement = document.getElementById('time');
const gameOverElement = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');
const modeToggle = document.getElementById('modeToggle');
const body = document.body;

// Game variables
let score = 0;
let lives = 3;
let timeLeft = 60;
let gameRunning = false;
let gameLoop;
let treasures = [];
let particles = [];
let treasureInterval;
let isBoyMode = false;

// Basket properties (adjusted for smaller canvas)
const basket = {
    x: 175,
    y: 350,
    width: 70,
    height: 35,
    speed: 7,
    color: '#ff6b9d'
};

// Treasure properties for girlie mode
const girlieTreasureProperties = {
    types: [
        { emoji: '💎', points: 10, color: '#ff6b9d', speed: 3 },
        { emoji: '💖', points: 20, color: '#ff8eb4', speed: 4 },
        { emoji: '🌟', points: 30, color: '#ffb6c1', speed: 5 }
    ]
};

// Treasure properties for boy mode
const boyTreasureProperties = {
    types: [
        { emoji: '⚽', points: 10, color: '#4a90e2', speed: 3 },
        { emoji: '🏀', points: 20, color: '#6ba8ff', speed: 4 },
        { emoji: '🎮', points: 30, color: '#3a7bd5', speed: 5 }
    ]
};

// Set canvas size
function setCanvasSize() {
    canvas.width = 350;
    canvas.height = 400;
}

// Toggle between girlie and boy mode
function toggleMode() {
    isBoyMode = !isBoyMode;
    
    if (isBoyMode) {
        body.classList.add('boy-mode');
        modeToggle.textContent = 'Girlie Mode 🚺';
        // Update floating decorations for boy mode
        updateFloatingDecorations();
    } else {
        body.classList.remove('boy-mode');
        modeToggle.textContent = 'Boy Mode 🚹';
        // Update floating decorations for girlie mode
        updateFloatingDecorations();
    }
    
    // Update lives indicator
    if (gameRunning) {
        updateLivesIndicator();
    }
    
    // Redraw the game to reflect the new theme
    if (gameRunning) {
        draw();
    }
}

// Update floating decorations based on mode
function updateFloatingDecorations() {
    const floatingElements = document.querySelectorAll('.floating');
    
    if (isBoyMode) {
        floatingElements[0].textContent = '🚗';
        floatingElements[1].textContent = '🤖';
        floatingElements[2].textContent = '⚡';
        floatingElements[3].textContent = '🦁';
    } else {
        floatingElements[0].textContent = '🌸';
        floatingElements[1].textContent = '🐰';
        floatingElements[2].textContent = '⭐';
        floatingElements[3].textContent = '🐱';
    }
}

// Update lives indicator based on mode
function updateLivesIndicator() {
    if (isBoyMode) {
        livesElement.innerHTML = lives + ' ⚽';
    } else {
        livesElement.innerHTML = lives + ' ❤️';
    }
}

// Create a new treasure
function createTreasure() {
    const properties = isBoyMode ? boyTreasureProperties.types : girlieTreasureProperties.types;
    const type = properties[Math.floor(Math.random() * properties.length)];
    treasures.push({
        x: Math.random() * (canvas.width - 30),
        y: -30,
        emoji: type.emoji,
        points: type.points,
        color: type.color,
        speed: type.speed + Math.random() * 2,
        size: 20 + Math.random() * 8,
        rotation: Math.random() * 360
    });
}

// Create particles for effects
function createParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x: x,
            y: y,
            size: Math.random() * 6 + 2,
            color: color,
            speedX: (Math.random() - 0.5) * 6,
            speedY: (Math.random() - 0.5) * 6,
            life: 1
        });
    }
}

// Draw basket
function drawBasket() {
    // Basket main body
    ctx.fillStyle = isBoyMode ? '#4a90e2' : basket.color;
    ctx.beginPath();
    ctx.moveTo(basket.x - basket.width/2, basket.y);
    ctx.lineTo(basket.x + basket.width/2, basket.y);
    ctx.lineTo(basket.x + basket.width/2 - 12, basket.y + basket.height);
    ctx.lineTo(basket.x - basket.width/2 + 12, basket.y + basket.height);
    ctx.closePath();
    ctx.fill();
    
    // Basket rim
    ctx.strokeStyle = isBoyMode ? '#6ba8ff' : '#ff8eb4';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(basket.x - basket.width/2, basket.y);
    ctx.lineTo(basket.x + basket.width/2, basket.y);
    ctx.stroke();
    
    // Basket handle
    ctx.beginPath();
    ctx.arc(basket.x, basket.y - 6, 16, Math.PI, 2 * Math.PI);
    ctx.stroke();
}

// Draw treasures
function drawTreasures() {
    treasures.forEach(treasure => {
        ctx.save();
        ctx.translate(treasure.x + treasure.size/2, treasure.y + treasure.size/2);
        ctx.rotate(treasure.rotation * Math.PI / 180);
        ctx.font = `${treasure.size}px Arial`;
        ctx.fillStyle = treasure.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(treasure.emoji, 0, 0);
        ctx.restore();
    });
}

// Draw particles
function drawParticles() {
    particles.forEach(particle => {
        ctx.globalAlpha = particle.life;
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.globalAlpha = 1;
}

// Update game state
function update() {
    // Move treasures
    treasures.forEach((treasure, index) => {
        treasure.y += treasure.speed;
        treasure.rotation += 2;
        
        // Check collision with basket
        if (treasure.y + treasure.size > basket.y && 
            treasure.x > basket.x - basket.width/2 && 
            treasure.x < basket.x + basket.width/2 &&
            treasure.y < basket.y + basket.height) {
            score += treasure.points;
            createParticles(treasure.x, treasure.y, treasure.color, 6);
            treasures.splice(index, 1);
            scoreElement.textContent = score;
        }
        
        // Remove treasures that fall off screen
        if (treasure.y > canvas.height) {
            lives--;
            updateLivesIndicator();
            treasures.splice(index, 1);
            
            if (lives <= 0) {
                endGame();
            }
        }
    });
    
    // Update particles
    particles.forEach((particle, index) => {
        particle.x += particle.speedX;
        particle.y += particle.speedY;
        particle.life -= 0.02;
        
        if (particle.life <= 0) {
            particles.splice(index, 1);
        }
    });
    
    // Update timer
    if (gameRunning) {
        timeLeft -= 1/60;
        timeElement.textContent = Math.max(0, Math.ceil(timeLeft));
        
        if (timeLeft <= 0) {
            endGame();
        }
    }
}

// Draw everything
function draw() {
    // Clear canvas with themed background
    ctx.fillStyle = isBoyMode ? 'rgba(226, 240, 255, 0.3)' : 'rgba(255, 249, 253, 0.3)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    drawTreasures();
    drawParticles();
    drawBasket();
    
    // Start message
    if (!gameRunning && treasures.length === 0) {
        ctx.fillStyle = isBoyMode ? '#4a90e2' : '#ff6b9d';
        ctx.font = '16px Comic Sans MS';
        ctx.textAlign = 'center';
        ctx.fillText('Click "Start Game!" below!', canvas.width/2, canvas.height/2);
    }
}

// Game loop
function gameStep() {
    update();
    draw();
    
    if (gameRunning) {
        gameLoop = requestAnimationFrame(gameStep);
    }
}

// Start game
function startGame() {
    score = 0;
    lives = 3;
    timeLeft = 60;
    treasures = [];
    particles = [];
    gameRunning = true;
    
    scoreElement.textContent = score;
    updateLivesIndicator();
    timeElement.textContent = timeLeft;
    gameOverElement.style.display = 'none';
    
    // Clear any existing interval
    if (treasureInterval) {
        clearInterval(treasureInterval);
    }
    
    // Start treasure generation
    treasureInterval = setInterval(() => {
        if (gameRunning && Math.random() < 0.3) {
            createTreasure();
        }
    }, 800);
    
    gameStep();
}

// End game
function endGame() {
    gameRunning = false;
    cancelAnimationFrame(gameLoop);
    clearInterval(treasureInterval);
    finalScoreElement.textContent = score;
    
    // Update final score emoji based on mode
    if (isBoyMode) {
        finalScoreElement.innerHTML = score + ' 🎮';
    } else {
        finalScoreElement.innerHTML = score + ' 🎁';
    }
    
    gameOverElement.style.display = 'block';
}

// Keyboard controls
document.addEventListener('keydown', (e) => {
    if (!gameRunning) return;
    
    if (e.key === 'ArrowLeft') {
        basket.x = Math.max(basket.width/2, basket.x - basket.speed);
    } else if (e.key === 'ArrowRight') {
        basket.x = Math.min(canvas.width - basket.width/2, basket.x + basket.speed);
    }
});

// Mouse controls
let isDragging = false;

canvas.addEventListener('mousedown', (e) => {
    isDragging = true;
    const rect = canvas.getBoundingClientRect();
    basket.x = e.clientX - rect.left;
});

canvas.addEventListener('mousemove', (e) => {
    if (isDragging && gameRunning) {
        const rect = canvas.getBoundingClientRect();
        basket.x = Math.max(basket.width/2, Math.min(canvas.width - basket.width/2, e.clientX - rect.left));
    }
});

canvas.addEventListener('mouseup', () => {
    isDragging = false;
});

canvas.addEventListener('mouseleave', () => {
    isDragging = false;
});

// Touch controls for mobile
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    isDragging = true;
    const rect = canvas.getBoundingClientRect();
    basket.x = e.touches[0].clientX - rect.left;
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (isDragging && gameRunning) {
        const rect = canvas.getBoundingClientRect();
        basket.x = Math.max(basket.width/2, Math.min(canvas.width - basket.width/2, e.touches[0].clientX - rect.left));
    }
});

canvas.addEventListener('touchend', () => {
    isDragging = false;
});

// Initialize
setCanvasSize();
draw();

// Add event listener for mode toggle
modeToggle.addEventListener('click', toggleMode);