const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let frames = 0;
const DEGREE = Math.PI / 180;

// Estado del juego
let state = "start"; // "start", "play", "over"

// Bird
const bird = {
  x: 50,
  y: 150,
  w: 30,
  h: 30,
  gravity: 0.25,
  jump: 4.6,
  speed: 0,
  rotation: 0,
  draw() {
  ctx.save();
  ctx.translate(this.x, this.y);
  ctx.rotate(this.rotation);

  ctx.beginPath();
  ctx.fillStyle = "yellow";
  ctx.arc(0, 0, this.w / 2, 0, Math.PI * 2); // círculo
  ctx.fill();
  ctx.closePath();

  ctx.restore();
},

  update() {
    this.speed += this.gravity;
    this.y += this.speed;

    if (this.y + this.h/2 >= canvas.height) {
      state = "over";
      saveScore(score);
    }

    if (this.speed >= this.jump) {
      this.rotation = 90 * DEGREE;
    } else {
      this.rotation = -25 * DEGREE;
    }
  },
  flap() {
    this.speed = -this.jump;
  },
  reset() {
    this.y = 150;
    this.speed = 0;
    this.rotation = 0;
  }
};

// Tubos
let pipes = [];
const pipeWidth = 55;
const gap = 120;

function drawPipes() {
  ctx.fillStyle = "green";
  pipes.forEach(pipe => {
    ctx.fillRect(pipe.x, 0, pipeWidth, pipe.top);
    ctx.fillRect(pipe.x, canvas.height - pipe.bottom, pipeWidth, pipe.bottom);
  });
}

function updatePipes() {
  if (frames % 100 === 0) {
    let top = Math.floor(Math.random() * (canvas.height - gap - 100)) + 50;
    let bottom = canvas.height - top - gap;
    pipes.push({ x: canvas.width, top: top, bottom: bottom });
  }

  pipes.forEach((pipe, i) => {
    pipe.x -= 2;

    // Colisión
    if (
      bird.x + bird.w/2 > pipe.x &&
      bird.x - bird.w/2 < pipe.x + pipeWidth &&
      (bird.y - bird.h/2 < pipe.top || bird.y + bird.h/2 > canvas.height - pipe.bottom)
    ) {
      state = "over";
      saveScore(score);
    }

    if (pipe.x + pipeWidth < 0) {
      pipes.splice(i, 1);
      score++;
    }
  });
}

// Score
let score = 0;

function drawScore() {
  ctx.fillStyle = "#fff";
  ctx.font = "30px Arial";
  ctx.fillText(score, canvas.width / 2, 50);
}

// Pantalla inicial
function drawStartScreen() {
  ctx.fillStyle = "black";
  ctx.font = "28px Arial";
  ctx.fillText("Flappy Bird JS", 100, 200);

  ctx.font = "20px Arial";
  ctx.fillText("Controles:", 150, 270);
  ctx.fillText("Espacio o Click = Volar", 95, 300);

  ctx.fillStyle = "blue";
  ctx.font = "18px Arial";
  ctx.fillText("Presiona Espacio o Click para empezar", 40, 360);
}

// Guardar puntajes en localStorage
function saveScore(newScore) {
  let scores = JSON.parse(localStorage.getItem("scores")) || [];
  scores.push(newScore);

  // Ordenar de mayor a menor y limitar a top 5
  scores.sort((a, b) => b - a);
  scores = scores.slice(0, 5);

  localStorage.setItem("scores", JSON.stringify(scores));
}

// Dibujar tabla de puntuaciones
function drawScoreTable() {
  let scores = JSON.parse(localStorage.getItem("scores")) || [];

  ctx.fillStyle = "black";
  ctx.font = "20px Arial";
  ctx.fillText("🏆 Mejores Puntuaciones 🏆", 60, canvas.height / 2 + 100);

  scores.forEach((s, i) => {
    ctx.fillText(`${i + 1}. ${s}`, 160, canvas.height / 2 + 140 + i * 25);
  });
}

// Game Over
function drawGameOver() {
  ctx.fillStyle = "red";
  ctx.font = "40px Arial";
  ctx.fillText("Game Over", 100, canvas.height / 2 - 30);

  ctx.fillStyle = "black";
  ctx.font = "20px Arial";
  ctx.fillText("Puntaje: " + score, 150, canvas.height / 2 + 20);

  ctx.fillStyle = "blue";
  ctx.font = "18px Arial";
  ctx.fillText("Presiona Espacio o Click para reiniciar", 40, canvas.height / 2 + 60);

  drawScoreTable();
}

// Resetear juego
function resetGame() {
  score = 0;
  pipes = [];
  bird.reset();
  frames = 0;
  state = "play";
}

// Game loop
function loop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (state === "start") {
    drawStartScreen();
  } else if (state === "play") {
    bird.update();
    bird.draw();

    updatePipes();
    drawPipes();

    drawScore();

    frames++;
  } else if (state === "over") {
    drawGameOver();
  }

  // 🔥 Siempre seguimos dibujando, incluso en "over"
  requestAnimationFrame(loop);
}

// Controles
function handleInput() {
  if (state === "start") {
    resetGame();
  } else if (state === "play") {
    bird.flap();
  } else if (state === "over") {
    resetGame();
  }
}

document.addEventListener("keydown", e => {
  if (e.code === "Space") handleInput();
});
canvas.addEventListener("click", handleInput);

loop();
