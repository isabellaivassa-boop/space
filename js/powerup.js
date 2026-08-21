
const PowerupType = {
    HEALTH: 'health',
    SHIELD: 'shield',
    SPEED: 'speed',
    DOUBLE_SHOT: 'doubleShot',
    SCORE_BONUS: 'scoreBonus'
};

// Classe de power-up
class Powerup {
    constructor(x, y, type = null) {
        this.x = x;
        this.y = y;
        this.radius = 15;
        this.speed = 1.5;
        this.active = true;
        this.type = type || this.randomType();
        this.rotation = 0;
        this.bobOffset = Math.random() * Math.PI * 2;
        
        // Cores e ícones por tipo
        this.configs = {
            [PowerupType.HEALTH]: {
                color: '#ff6b6b',
                symbol: '❤️',
                duration: 0,
                description: '+1 Vida'
            },
            [PowerupType.SHIELD]: {
                color: '#48dbfb',
                symbol: '🛡️',
                duration: 300, // frames
                description: 'Escudo'
            },
            [PowerupType.SPEED]: {
                color: '#feca57',
                symbol: '⚡',
                duration: 180,
                description: 'Velocidade'
            },
            [PowerupType.DOUBLE_SHOT]: {
                color: '#a29bfe',
                symbol: '🔱',
                duration: 300,
                description: 'Tiro Duplo'
            },
            [PowerupType.SCORE_BONUS]: {
                color: '#ffd700',
                symbol: '💎',
                duration: 0,
                description: '+50 Pontos'
            }
        };
    }

    randomType() {
        const types = Object.values(PowerupType);
        return types[Math.floor(Math.random() * types.length)];
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Efeito de flutuação
        const bob = Math.sin(Date.now() / 1000 + this.bobOffset) * 3;
        ctx.translate(0, bob);

        // Círculo brilhante
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.radius);
        const config = this.configs[this.type];
        gradient.addColorStop(0, config.color);
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        // Borda
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.strokeStyle = config.color;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Símbolo
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff';
        ctx.fillText(config.symbol, 0, 2);

        ctx.restore();
    }

    update(canvasHeight) {
        this.y += this.speed;
        this.rotation += 0.03;
        
        if (this.y > canvasHeight + this.radius) {
            this.active = false;
        }
    }

    // Aplicar efeito ao jogador
    applyEffect(player) {
        const config = this.configs[this.type];
        
        switch(this.type) {
            case PowerupType.HEALTH:
                // Adicionar vida (máximo 5)
                if (player.lives < 5) {
                    player.lives++;
                }
                break;
            case PowerupType.SHIELD:
                player.shield = true;
                player.shieldTimer = config.duration;
                break;
            case PowerupType.SPEED:
                player.speedBonus = true;
                player.speedBonusTimer = config.duration;
                break;
            case PowerupType.DOUBLE_SHOT:
                player.doubleShot = true;
                player.doubleShotTimer = config.duration;
                break;
            case PowerupType.SCORE_BONUS:
                // Adicionar bônus de pontuação
                window.game.addScore(50);
                break;
        }
    }
}
