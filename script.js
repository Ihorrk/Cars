const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// --- Налаштування гри ---
const canvasWidth = Math.min(window.innerWidth * 0.9, 400);
const canvasHeight = Math.min(window.innerHeight * 0.8, 600);
canvas.width = canvasWidth;
canvas.height = canvasHeight;

// --- Список цитат ---
const carQuotes = [
    "Ти не вписався в поворот... якого не було.",
    "Схоже, це був не лежачий поліцейський.",
    "Правило трьох \"Д\": Дай Дорогу Дурневі. Ти не дав.",
    "Парковка заборонена. Особливо посеред дороги.",
    "Техогляд не пройдено.",
    "Навігатор сказав: 'Ви прибули'. Прямо в перешкоду.",
    "Це не дріфт, це неконтрольований занос.",
    "Гальма придумали боягузи. І, схоже, дарма ти не з них.",
    "Зараз би страхового агента сюди.",
    "Червоний колір не додає +10 до броні.",
    "Ти їхав занадто швидко чи перешкода була занадто повільною?"
];

// --- Ігрові змінні ---
let car, obstacles, score, gameOver, gameSpeed;
let restartButtonArea;

// Налаштування автомобіля
const carWidth = 50;
const carHeight = 80;
const carMoveSpeed = 35;

// --- Функція для ініціаціалізації/скидання гри ---
function initGame() {
    car = {
        x: canvas.width / 2 - carWidth / 2,
        y: canvas.height - carHeight - 20,
        width: carWidth,
        height: carHeight
    };
    obstacles = [];
    score = 0;
    gameOver = false;
    gameSpeed = 3;
    restartButtonArea = null;

    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    animate();
}

// --- Керування (Клавіатура та Дотик) ---
document.addEventListener("keydown", e => {
    if (gameOver) return;
    if (e.key === "ArrowLeft" && car.x > 0) {
        car.x -= carMoveSpeed;
    } else if (e.key === "ArrowRight" && car.x < canvas.width - car.width) {
        car.x += carMoveSpeed;
    }
});

canvas.addEventListener("click", e => {
    if (gameOver) {
        handleRestartClick(e);
        return;
    }
    const touchX = e.clientX - canvas.getBoundingClientRect().left;
    if (touchX < canvas.width / 2 && car.x > 0) {
        car.x -= carMoveSpeed;
    } else if (touchX > canvas.width / 2 && car.x < canvas.width - car.width) {
        car.x += carMoveSpeed;
    }
});

// --- Логіка гри ---
function spawnObstacle() {
    if (Math.random() < 0.03) {
        const width = Math.random() * (canvas.width / 3) + 30;
        const x = Math.random() * (canvas.width - width);
        obstacles.push({ x: x, y: -50, width: width, height: 20 });
    }
}

function updateObstacles() {
    for (let i = obstacles.length - 1; i >= 0; i--) {
        let obs = obstacles[i];
        obs.y += gameSpeed;
        if (obs.y > canvas.height) {
            obstacles.splice(i, 1);
        }
    }
}

function checkCollision() {
    for (let obs of obstacles) {
        if (car.x < obs.x + obs.width &&
            car.x + car.width > obs.x &&
            car.y < obs.y + obs.height &&
            car.y + car.height > obs.y) {
            gameOver = true;
        }
    }
}

function drawGameOverScreen() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "white";
    ctx.font = "bold 40px Arial";
    ctx.textAlign = "center";
    ctx.fillText("Гру закінчено", canvas.width / 2, canvas.height / 2 - 100);
    ctx.font = "24px Arial";
    ctx.fillText(`Ваш рахунок: ${Math.floor(score)}`, canvas.width / 2, canvas.height / 2 - 60);
    const randomQuote = carQuotes[Math.floor(Math.random() * carQuotes.length)];
    ctx.font = "italic 18px Arial";
    ctx.fillText(randomQuote, canvas.width / 2, canvas.height / 2 - 20);
    const btnWidth = 200;
    const btnHeight = 50;
    restartButtonArea = { x: canvas.width / 2 - btnWidth / 2, y: canvas.height / 2 + 20, w: btnWidth, h: btnHeight };
    ctx.fillStyle = "white";
    ctx.fillRect(restartButtonArea.x, restartButtonArea.y, restartButtonArea.w, restartButtonArea.h);
    ctx.fillStyle = "black";
    ctx.font = "bold 24px Arial";
    ctx.fillText("Почати заново", canvas.width / 2, restartButtonArea.y + 35);
}

function handleRestartClick(event) {
    if (!restartButtonArea) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;

    if (clickX > restartButtonArea.x && clickX < restartButtonArea.x + restartButtonArea.w &&
        clickY > restartButtonArea.y && clickY < restartButtonArea.y + restartButtonArea.h) {
        initGame();
    }
}

// --- Головний цикл анімації ---
let animationFrameId;
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // --- МАЛЮЄМО АВТОМОБІЛЬ (ОНОВЛЕНИЙ БЛОК) ---
    // Основний корпус (червоний)
    ctx.fillStyle = "#e74c3c"; // Яскраво-червоний
    ctx.fillRect(car.x, car.y, car.width, car.height);

    // Кабіна / лобове скло (світло-блакитне)
    ctx.fillStyle = "#aed6f1";
    ctx.fillRect(
        car.x + (car.width * 0.15), // Відступ зліва
        car.y + 10,                 // Відступ зверху
        car.width * 0.7,            // Ширина кабіни
        35                          // Висота кабіни
    );

    // Фари (жовті)
    ctx.fillStyle = "#f1c40f"; // Жовтий
    ctx.fillRect(car.x + 5, car.y, 10, 8); // Ліва фара
    ctx.fillRect(car.x + car.width - 15, car.y, 10, 8); // Права фара
    // --- КІНЕЦЬ ОНОВЛЕНОГО БЛОКУ ---

    spawnObstacle();
    updateObstacles();

    ctx.fillStyle = "#3498db"; // Сині перешкоди
    for (let obs of obstacles) {
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
    }

    checkCollision();

    if (gameOver) {
        drawGameOverScreen();
        return;
    }

    score += 0.1;
    gameSpeed += 0.001;

    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.textAlign = "left";
    ctx.fillText(`Рахунок: ${Math.floor(score)}`, 10, 30);

    animationFrameId = requestAnimationFrame(animate);
}

// --- Запуск гри ---
initGame();