const canvas = document.querySelector(".canvas");
const ctx = canvas.getContext("2d");
const scoreText = document.getElementById("score");

const scale = 20;
const columns = canvas.width / scale;
const rows = canvas.height / scale;

let score = 0;
let snake = [randomCell()];
let food = randomFood();
let d = ""; // the snake waits until you press an arrow key
let lastMove = ""; // the direction the snake really moved last

// pick a random square on the grid
function randomCell() {
  return {
    x: Math.floor(Math.random() * columns) * scale,
    y: Math.floor(Math.random() * rows) * scale,
  };
}

// pick a random square that the snake is NOT sitting on
function randomFood() {
  let cell = randomCell();
  while (collision(cell)) {
    cell = randomCell();
  }
  return cell;
}

// use the keyboard arrows to control the snake
document.onkeydown = direction;

function direction(event) {
  const key = event.key;
  if (key.startsWith("Arrow")) event.preventDefault(); // stop page scrolling

  if (key === "ArrowLeft" && lastMove !== "right") d = "left";
  else if (key === "ArrowUp" && lastMove !== "down") d = "up";
  else if (key === "ArrowRight" && lastMove !== "left") d = "right";
  else if (key === "ArrowDown" && lastMove !== "up") d = "down";
}

// is this square already taken by the snake?
function collision(cell) {
  return snake.some((part) => part.x === cell.x && part.y === cell.y);
}

// is this square outside the canvas?
function hitWall(cell) {
  return (
    cell.x < 0 ||
    cell.y < 0 ||
    cell.x >= canvas.width ||
    cell.y >= canvas.height
  );
}

function drawBlock(part, fill, stroke) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1;
  ctx.fillRect(part.x, part.y, scale, scale);
  ctx.strokeRect(part.x, part.y, scale, scale);
}

// draw the head facing right, then rotate it to the current direction
function drawHead(head) {
  const angles = {
    right: 0,
    down: Math.PI / 2,
    left: Math.PI,
    up: -Math.PI / 2,
  };
  const half = scale / 2;

  ctx.save(); // remember the normal canvas
  ctx.translate(head.x + half, head.y + half); // go to the center of the head
  ctx.rotate(angles[d] || 0); // turn the "paper"

  // tongue
  ctx.strokeStyle = "red";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(half, 0);
  ctx.lineTo(half + 7, 0);
  ctx.lineTo(half + 12, -4); // upper fork
  ctx.moveTo(half + 7, 0);
  ctx.lineTo(half + 12, 4); // lower fork
  ctx.stroke();

  // head
  ctx.fillStyle = "#7CFC00";
  ctx.fillRect(-half, -half, scale, scale);

  // two eyes with black pupils
  for (const eyeY of [-5, 5]) {
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(3, eyeY, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.arc(4, eyeY, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore(); // put the canvas back to normal
}

// draw the food and the snake
function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBlock(food, "#ff0", "green");
  for (let i = 1; i < snake.length; i++) {
    drawBlock(snake[i], "#fff", "red");
  }
  drawHead(snake[0]);
}

function endGame() {
  clearInterval(playGame);
  alert("Game Over! Your score: " + score);
}

// one "tick" of the game
function draw() {
  if (d === "") {
    render();
    return;
  }

  const newHead = { x: snake[0].x, y: snake[0].y };
  if (d === "left") newHead.x -= scale;
  if (d === "up") newHead.y -= scale;
  if (d === "right") newHead.x += scale;
  if (d === "down") newHead.y += scale;
  lastMove = d;

  // game over if the snake hits the wall
  if (hitWall(newHead)) {
    endGame();
    return;
  }

  const ate = newHead.x === food.x && newHead.y === food.y;

  // if it didn't eat, the tail moves forward
  if (!ate) snake.pop();

  // game over if the snake hits itself
  if (collision(newHead)) {
    endGame();
    return;
  }

  snake.unshift(newHead);

  if (ate) {
    score++;
    scoreText.textContent = score;
    food = randomFood();
  }

  render();
}

let playGame = setInterval(draw, 100);
