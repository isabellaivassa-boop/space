
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 50;
        this.speed = 5;
        this.shootingSpeed = 10;
        this.shootCooldown = 0;
        this.shootDelay = 10; // frames entre tiros
        this.invulnerable = false;
        this.invulnerableTimer = 0;
        this.invulnerableDuration = 60; // frames
    }

    // Desenhar a nave no canvas
    draw(ctx) {
        // Efeito de invulnerabilidade (piscar)
        if (this.invulnerable && Math.floor(Date.now() / 100) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }

        ctx.save();
        ctx.translate(this.x, this.y);

        // Corpo da nave (triângulo)
        const gradient = ctx.createLinearGradient(0, -25, 0, 25);
        gradient.addColorStop(0, '#48dbfb');
        gradient.addColorStop(1, '#0abde3');
        
        ctx.beginPath();
        ctx.moveTo(0, -25);
        ctx.lineTo(-20, 20);
        ctx.lineTo(20, 20);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Detalhes da nave (janela)
        ctx.beginPath();
        ctx.arc(0, -5, 8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Propulsores (efeito de fogo)
        const flicker = Math.random() * 5;
        ctx.beginPath();
        ctx.moveTo(-10, 20);
        ctx.lineTo(0, 28 + flicker);
        ctx.lineTo(10, 20);
        ctx.fillStyle = `rgba(255, 150, 50, ${0.6 + Math.random() * 0.4})`;
        ctx.fill();

        ctx.restore();
        ctx.globalAlpha = 1;
    }

    // Atualizar posição do jogador
    update(keys, canvasWidth, canvasHeight) {
        // Movimento
        if (keys['ArrowLeft'] || keys['KeyA']) {
            this.x -= this.speed;
        }
        if (keys['ArrowRight'] || keys['KeyD']) {
            this.x += this.speed;
        }
        if (keys['ArrowUp'] || keys['KeyW']) {
            this.y -= this.speed;
        }
        if (keys['ArrowDown'] || keys['KeyS']) {
            this.y += this.speed;
        }

        // Limites da tela
        this.x = Math.max(this.width/2, Math.min(canvasWidth - this.width/2, this.x));
        this.y = Math.max(this.height/2, Math.min(canvasHeight - this.height/2, this.y));

        // Cooldown de tiro
        if (this.shootCooldown > 0) {
            this.shootCooldown--;
        }

        // Timer de invulnerabilidade
        if (this.invulnerable) {
            this.invulnerableTimer--;
            if (this.invulnerableTimer <= 0) {
                this.invulnerable = false;
            }
        }
    }

    // Disparar projétil
    shoot() {
        if (this.shootCooldown <= 0) {
            this.shootCooldown = this.shootDelay;
            return new Bullet(this.x, this.y - this.height/2);
        }
        return null;
    }

    // Ativar invulnerabilidade
    makeInvulnerable(duration = this.invulnerableDuration) {
        this.invulnerable = true;
        this.invulnerableTimer = duration;
    }

    // Verificar colisão com outro objeto
    collidesWith(other) {
        const dx = this.x - other.x;
        const dy = this.y - other.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < (this.width/2 + other.radius);
    }
}

// Classe do projétil
class Bullet {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 5;
        this.speed = 7;
        this.damage = 1;
        this.active = true;
    }

    draw(ctx) {
        // Efeito de brilho no projétil
        const gradient = ctx.createRadialGradient(
            this.x, this.y, 0,
            this.x, this.y, this.radius * 2
        );
        gradient.addColorStop(0, '#ffd700');
        gradient.addColorStop(0.5, '#ff6b6b');
        gradient.addColorStop(1, 'rgba(255, 107, 107, 0)');
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * 2, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
    }

    update() {
        this.y -= this.speed;
        if (this.y < 0) {
            this.active = false;
        }
    }
}
