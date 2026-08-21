
// Inicialização do jogo
const game = new Game();
const scoreSystem = new ScoreSystem();
let player;
let enemies = [];
let bullets = [];
let enemyBullets = [];
let powerups = [];
let particles = [];


// Elementos DOM
const menuScreen = document.getElementById('menu-screen');
const gameScreen = document.getElementById('game-screen');
const gameoverScreen = document.getElementById('gameover-screen');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');


// Event Listeners
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);


document.addEventListener('keydown', (e) => {
game.keys[e.code] = true;
if (e.code === 'Space') {
e.preventDefault();
if (game.state === GameState.PLAYING) {
const bullet = player.shoot();
if (bullet) {
bullets.push(bullet);
// Efeito sonoro visual
createParticles(bullet.x, bullet.y, '#ffd700', 5, 2);
}
}
}
});


document.addEventListener('keyup', (e) => {
game.keys[e.code] = false;
});


// Função para iniciar o jogo
function startGame() {
// Resetar tudo
game.reset();
player = new Player(game.canvas.width/2, game.canvas.height - 100);
enemies = [];
bullets = [];
enemyBullets = [];
powerups = [];
particles = [];
scoreSystem.reset();


game.state = GameState.PLAYING;
gameScreen.style.display = 'block';
menuScreen.style.display = 'none';
gameoverScreen.style.display = 'none';


updateHUD();
gameLoop();
}


// Função para criar partículas (efeitos visuais)
function createParticles(x, y, color, count = 10, speed = 3) {
for (let i = 0; i < count; i++) {
const angle = Math.random() * Math.PI * 2;
const velocity = Math.random() * speed + 1;
particles.push({
x: x,
y: y,
vx: Math.cos(angle) * velocity,
vy: Math.sin(angle) * velocity,
radius: Math.random() * 3 + 1,
color: color,
life: 1,
decay: 0.01 + Math.random() * 0.02
});
}
}


// Função para spawnar inimigos
function spawnEnemy() {
const types = [EnemyType.BASIC, EnemyType.BASIC, EnemyType.FAST];
if (GameConfig.difficulty >= 3) {
types.push(EnemyType.TANK);
}
if (GameConfig.difficulty >= 5) {
types.push(EnemyType.BOSS);
}


const type = types[Math.floor(Math.random() * types.length)];
const x = Math.random() * (game.canvas.width - 40) + 20;
const enemy = new Enemy(x, -30, type);
enemies.push(enemy);
}


// Função para spawnar power-up
function spawnPowerup(x, y) {
if (Math.random() < 0.15) { // 15% de chance
const powerup = new Powerup(x, y);
powerups.push(powerup);
}
}


// Função principal de atualização do jogo
function update() {
if (game.state !== GameState.PLAYING) return;


game.frameCount++;


// Atualizar jogador
player.update(game.keys, game.canvas.width, game.canvas.height);


// Atualizar projéteis do jogador
bullets.forEach(bullet => bullet.update());
bullets = bullets.filter(b => b.active);


// Atualizar projéteis inimigos
enemyBullets.forEach(bullet => bullet.update());
enemyBullets = enemyBullets.filter(b => b.active);


// Spawnar inimigos
const spawnRate = Math.max(20, GameConfig.enemySpawnRate - GameConfig.difficulty * 2);
if (game.frameCount % Math.floor(spawnRate) === 0) {
spawnEnemy();
}


// Atualizar inimigos
enemies.forEach(enemy => {
enemy.update(game.canvas.height);


// Inimigos atiram (apenas chefes)
if (enemy.canShoot()) {
const bullet = enemy.shoot();
if (bullet) {
enemyBullets.push(bullet);
}
}
});
enemies = enemies.filter(e => e.active);


// Atualizar power-ups
powerups.forEach(powerup => powerup.update(game.canvas.height));
powerups = powerups.filter(p => p.active);


// Atualizar partículas
particles.forEach(p => {
p.x += p.vx;
p.y += p.vy;
p.vy += 0.05; // gravidade
p.life -= p.decay;
p.radius *= 0.99;
});
particles = particles.filter(p => p.life > 0);


// Colisões
handleCollisions();


// Atualizar combo
scoreSystem.updateCombo();


// Atualizar HUD
updateHUD();
}


// Função para lidar com colisões
function handleCollisions() {
// 1. Colisão projétil do jogador vs inimigo
for (let i = bullets.length - 1; i >= 0; i--) {
for (let j = enemies.length - 1; j >= 0; j--) {
const bullet = bullets[i];
const enemy = enemies[j];


const dx = bullet.x - enemy.x;
const dy = bullet.y - enemy.y;
const dist = Math.sqrt(dx*dx + dy*dy);


if (dist < bullet.radius + enemy.radius) {
// Dano no inimigo
const destroyed = enemy.takeDamage(bullet.damage);
bullets.splice(i, 1);


if (destroyed) {
// Pontuação
const points = scoreSystem.addPoints(enemy.score);
createParticles(enemy.x, enemy.y, enemy.color, 15, 5);


// Chance de spawnar power-up
spawnPowerup(enemy.x, enemy.y);


// Aumentar dificuldade a cada 10 inimigos destruídos
if (scoreSystem.totalEnemiesDestroyed % 10 === 0) {
GameConfig.difficulty++;
GameConfig.level++;
}


enemies.splice(j, 1);
}
break;
}
}
}


// 2. Colisão jogador vs inimigo
if (!player.invulnerable) {
for (let i = enemies.length - 1; i >= 0; i--) {
const enemy = enemies[i];
const dx = player.x - enemy.x;
const dy = player.y - enemy.y;
const dist = Math.sqrt(dx*dx + dy*dy);


if (dist < player.width/2 + enemy.radius) {
// Jogador sofre dano
playerLoseLife();
enemies.splice(i, 1);
break;
}
}
}


// 3. Colisão jogador vs projétil inimigo
if (!player.invulnerable) {
for (let i = enemyBullets.length - 1; i >= 0; i--) {
const bullet = enemyBullets[i];
const dx = player.x - bullet.x;
const dy = player.y - bullet.y;
const dist = Math.sqrt(dx*dx + dy*dy);


if (dist < player.width/2 + bullet.radius) {
playerLoseLife();
enemyBullets.splice(i, 1);
break;
}
}
}


// 4. Colisão jogador vs power-up
for (let i = powerups.length - 1; i >= 0; i--) {
const powerup = powerups[i];
const dx = player.x - powerup.x;
const dy = player.y - powerup.y;
const dist = Math.sqrt(dx*dx + dy*dy);


if (dist < player.width/2 + powerup.radius) {
powerup.applyEffect(player);
createParticles(powerup.x, powerup.y, powerup.configs[powerup.type].color, 20, 4);
powerups.splice(i, 1);
}
}
}


// Função quando o jogador perde vida
function playerLoseLife() {
game.lives--;
if (game.lives <= 0) {
gameOver();
} else {
player.makeInvulnerable();
createParticles(player.x, player.y, '#ff6b6b', 30, 6);
}
updateHUD();
}


// Função de Game Over
function gameOver() {
game.state = GameState.GAMEOVER;
document.getElementById('final-score').textContent = game.score;
gameoverScreen.style.display = 'block';
gameScreen.style.display = 'none';
saveHighScore();
}


// Salvar high score
function saveHighScore() {
// Já salvo automaticamente pelo ScoreSystem
}


// Função para desenhar tudo
function draw() {
const ctx = game.ctx;
ctx.clearRect(0, 0, game.canvas.width, game.canvas.height);


// Fundo com estrelas
drawStars(ctx);


// Desenhar jogador
if (game.state === GameState.PLAYING) {
player.draw(ctx);
}


// Desenhar projéteis do jogador
bullets.forEach(bullet => bullet.draw(ctx));


// Desenhar projéteis inimigos
enemyBullets.forEach(bullet => bullet.draw(ctx));


// Desenhar inimigos
enemies.forEach(enemy => enemy.draw(ctx));


// Desenhar power-ups
powerups.forEach(powerup => powerup.draw(ctx));


// Desenhar partículas
particles.forEach(p => {
ctx.globalAlpha = p.life;
ctx.beginPath();
ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
ctx.fillStyle = p.color;
ctx.fill();
ctx.globalAlpha = 1;
});


// Desenhar combo na tela
if (scoreSystem.combo >= 3) {
ctx.fillStyle = 'rgba(255, 215, 0, 0.8)';
ctx.font = 'bold 24px Arial';
ctx.textAlign = 'center';
ctx.fillText(` ${scoreSystem.combo}x COMBO!`, game.canvas.width/2, 60);
}


// Desenhar high score
ctx.fillStyle = 'rgba(255,255,255,0.3)';
ctx.font = '14px Arial';
ctx.textAlign = 'right';
ctx.fillText(` High Score: ${scoreSystem.highScore}`, game.canvas.width - 20, 70);
}


// Função para desenhar estrelas no fundo
let stars = [];


function initStars() {
for (let i = 0; i < 100; i++) {
stars.push({
x: Math.random() * game.canvas.width,
y: Math.random() * game.canvas.height,
size: Math.random() * 2 + 1,
speed: Math.random() * 0.5 + 0.1
});
}
}


function drawStars(ctx) {
stars.forEach(star => {
star.y += star.speed;
if (star.y > game.canvas.height) {
star.y = 0;
star.x = Math.random() * game.canvas.width;
}
ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.5 + 0.5})`;
ctx.beginPath();
ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
ctx.fill();
});
}


// Função para atualizar HUD
function updateHUD() {
document.getElementById('score-display').textContent = ` ${scoreSystem.score}`;
document.getElementById('lives-display').textContent = ' '.repeat(game.lives);
document.getElementById('level-display').textContent = ` Nível ${GameConfig.level}`;
}


// Game Loop
let animationId = null;


function gameLoop() {
if (game.state === GameState.PLAYING) {
update();
draw();
animationId = requestAnimationFrame(gameLoop);
}
}


// Iniciar estrelas
initStars();


// Expor funções para uso em outros módulos
window.game = game;
window.addScore = (points) => scoreSystem.addPoints(points, false);
window.createParticles = createParticles;


console.log(' Space Defender carregado!');
console.log(' Pressione as setas para mover e ESPAÇO para atirar');
