const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreElement = document.getElementById('final-score');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');

// Game Constants
const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE;
const GAME_SPEED = 100; // ms

// Game State
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
highScoreElement.textContent = highScore;
let gameLoop;
let isGameRunning = false;

let snake = [];
let food = { x: 0, y: 0 };
let dx = 0;
let dy = 0;

// Initialize Game
function initGame() {
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    score = 0;
    scoreElement.textContent = score;
    dx = 1;
    dy = 0;
    createFood();
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(draw, GAME_SPEED);
    isGameRunning = true;
    startScreen.classList.remove('active');
    gameOverScreen.classList.remove('active');
}

// Create Food
function createFood() {
    food.x = Math.floor(Math.random() * TILE_COUNT);
    food.y = Math.floor(Math.random() * TILE_COUNT);

    // Check if food spawns on snake body
    snake.forEach(part => {
        if (part.x === food.x && part.y === food.y) {
            createFood();
        }
    });
}

// Draw Game
function draw() {
    // Clear Canvas
    ctx.fillStyle = '#15151e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Move Snake
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    // Collision Detection (Walls)
    // Wrap around logic can be added here, or game over. Let's do Game Over for walls.
    if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
        gameOver();
        return;
    }

    // Collision with Self
    for (let i = 0; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver();
            return;
        }
    }

    snake.unshift(head);

    // Check for Food
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        createFood();
        // Don't pop to grow
    } else {
        snake.pop();
    }

    // Draw Food
    ctx.fillStyle = '#ff0055'; // Accent color
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff0055';
    ctx.beginPath();
    ctx.arc(
        food.x * GRID_SIZE + GRID_SIZE / 2,
        food.y * GRID_SIZE + GRID_SIZE / 2,
        GRID_SIZE / 2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();
    ctx.shadowBlur = 0; // Reset shadow

    // Draw Snake
    snake.forEach((part, index) => {
        // Gradient color for snake
        ctx.fillStyle = index === 0 ? '#ffffff' : '#00ff88'; // Head white, body green

        // Add glow to head
        if (index === 0) {
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#00ff88';
        } else {
            ctx.shadowBlur = 0;
        }

        ctx.fillRect(part.x * GRID_SIZE, part.y * GRID_SIZE, GRID_SIZE - 2, GRID_SIZE - 2);
    });
}

// Game Over
function gameOver() {
    clearInterval(gameLoop);
    isGameRunning = false;
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreElement.textContent = highScore;
    }
    finalScoreElement.textContent = score;
    gameOverScreen.classList.add('active');
}

// Input Handling
document.addEventListener('keydown', changeDirection);

function changeDirection(event) {
    if (!isGameRunning) {
        if (startScreen.classList.contains('active')) {
            initGame();
        }
        return;
    }

    const LEFT_KEY = 37;
    const RIGHT_KEY = 39;
    const UP_KEY = 38;
    const DOWN_KEY = 40;

    const keyPressed = event.keyCode;
    const goingUp = dy === -1;
    const goingDown = dy === 1;
    const goingRight = dx === 1;
    const goingLeft = dx === -1;

    if (keyPressed === LEFT_KEY && !goingRight) {
        dx = -1;
        dy = 0;
    }
    if (keyPressed === UP_KEY && !goingDown) {
        dx = 0;
        dy = -1;
    }
    if (keyPressed === RIGHT_KEY && !goingLeft) {
        dx = 1;
        dy = 0;
    }
    if (keyPressed === DOWN_KEY && !goingUp) {
        dx = 0;
        dy = 1;
    }
}

// Button Listeners
startBtn.addEventListener('click', initGame);
restartBtn.addEventListener('click', initGame);
