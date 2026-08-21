const GameConfig = {
    width: 800,
    height: 600,
    fps: 600,
    level: 1,
    score: 0,
    lives: 3,
    isRunning: false,
    difficulty: 1,
    enemySpawnRate: 60, // frames entre spawns
    powerupSpawnRate: 200
};

// Estado do jogo
const GameState = {
    MENU: 'menu',
    PLAYING: 'playing',
    GAMEOVER: 'gameover',
    PAUSED: 'paused'
};

// Classe principal do jogo
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = GameConfig.width;
        this.canvas.height = GameConfig.height;
        
        this.state = GameState.MENU;
        this.keys = {};
        this.entities = {
            player: null,
            enemies: [],
            bullets: [],
            powerups: [],
            particles: []
        };
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.frameCount = 0;
        this.combo = 0;

        // Propriedades para cálculo do FPS
        this.lastTime = performance.now();
        this.fpsFrameCount = 0;
        this.currentFPS = 0;
    }

    // Método para reiniciar o jogo
    reset() {
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.combo = 0;
        this.entities.enemies = [];
        this.entities.bullets = [];
        this.entities.powerups = [];
        this.entities.particles = [];
        this.frameCount = 0;
        GameConfig.difficulty = 1;
        GameConfig.enemySpawnRate = 60;
    }

    // Método para atualizar a HUD
    updateHUD() {
        document.getElementById('score-display').textContent = `💥 ${this.score}`;
        document.getElementById('lives-display').textContent = '❤️ '.repeat(this.lives);
        document.getElementById('level-display').textContent = `📊 Nível ${this.level}`;
    }

    // Calcula a taxa de FPS atual
    calculateFPS(timestamp) {
        this.fpsFrameCount++;

        // A cada 1 segundo (1000 ms), recalcula o valor de FPS
        if (timestamp - this.lastTime >= 1000) {
            this.currentFPS = Math.round((this.fpsFrameCount * 1000) / (timestamp - this.lastTime));
            this.fpsFrameCount = 0;
            this.lastTime = timestamp;
        }
    }

   // Desenha o FPS no canto inferior esquerdo do Canvas
   drawFPS() {
    this.ctx.fillStyle = '#00ff00';
    this.ctx.font = '16px monospace';
    
    // Posição: X = 10, Y = altura total do canvas - 15px de margem do fundo
    const x = 10;
    const y = this.canvas.height - 15;
    
    this.ctx.fillText(`FPS: ${this.currentFPS}`, x, y);
}

    // Loop principal do jogo
    loop(timestamp) {
        // Atualiza a contagem de FPS
        this.calculateFPS(timestamp);

        // Limpa a tela
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Renderiza o FPS no canvas
        this.drawFPS();

        // Mantém o loop ativo rodando no próximo frame
        requestAnimationFrame((time) => this.loop(time));
    }

    // Método para iniciar o loop
    start() {
        GameConfig.isRunning = true;
        requestAnimationFrame((time) => this.loop(time));
    }
}