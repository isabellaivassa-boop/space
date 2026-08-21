
const EnemyType = {
    BASIC: 'basic',
    FAST: 'fast',
    TANK: 'tank',
    BOSS: 'boss'
};

// Classe base para inimigos
class Enemy {
    constructor(x, y, type = EnemyType.BASIC) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.active = true;
        this.rotation = 0;
        
        // Configurações baseadas no tipo
        switch(type) {
            case EnemyType.BASIC:
                this.radius = 20;
                this.speed = 1.5;
                this.hp = 1;
                this.score = 10;
                this.color = '#ff6b6b';
                break;
            case EnemyType.FAST:
                this.radius = 15;
                this.speed = 3;
                this.hp = 1;
                this.score = 20;
                this.color = '#feca57';
                break;
            case EnemyType.TANK:
                this.radius = 30;
                this.speed = 1;
                this.hp = 3;
                this.score = 30;
                this.color = '#a29bfe';
                break;
            case EnemyType.BOSS:
                this.radius = 50;
                this.speed = 0.8;
                this.hp = 10;
                this.score = 100;
                this.color = '#fd79a8';
                break;
        }
        
        this.maxHp = this.hp;
        this.shootTimer = 0;
        this.shootDelay = 60;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        // Corpo do inimigo
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.radius);
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(1, 'rgba(0,0,0,0.5)');
        
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Olhos do inimigo
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(-8, -5, 4, 0, Math.PI * 2);
        ctx.arc(8, -5, 4, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(-8, -3, 2, 0, Math.PI * 2);
        ctx.arc(8, -3, 2, 0, Math.PI * 2);
        ctx.fill();

        // Barra de vida (para inimigos com mais de 1 HP)
        if (this.maxHp > 1) {
            const hpWidth = this.radius * 1.5;
            const hpHeight = 4;
            const hpX = -hpWidth/2;
            const hpY = -this.radius - 10;
            
            ctx.fillStyle = 'rgba(0,0,0,0.5)';
            ctx.fillRect(hpX, hpY, hpWidth, hpHeight);
            
            const hpPercent = this.hp / this.maxHp;
            ctx.fillStyle = hpPercent > 0.5 ? '#2ecc71' : '#e74c3c';
            ctx.fillRect(hpX, hpY, hpWidth * hpPercent, hpHeight);
        }

        ctx.restore();
    }

    update(canvasHeight) {
        // Movimento para baixo
        this.y += this.speed;
        
        // Rotação suave
        this.rotation += 0.02;
        
        // Remover se sair da tela
        if (this.y > canvasHeight + this.radius) {
            this.active = false;
        }

        // Timer de tiro
        if (this.shootTimer > 0) {
            this.shootTimer--;
        }
    }

    // Receber dano
    takeDamage(damage) {
        this.hp -= damage;
        if (this.hp <= 0) {
            this.active = false;
            return true; // inimigo destruído
        }
        return false;
    }

    // Inimigo pode atirar?
    canShoot() {
        return this.shootTimer === 0 && this.type === EnemyType.BOSS;
    }

    // Criar projétil inimigo
    shoot() {
        this.shootTimer = this.shootDelay;
        return new EnemyBullet(this.x, this.y + this.radius);
    }
}

// Projétil inimigo
class EnemyBullet {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 8;
        this.speed = 3;
        this.active = true;
        this.damage = 1;
    }

    draw(ctx) {
        const gradient = ctx.createRadialGradient(
            this.x, this.y, 0,
            this.x, this.y, this.radius
        );
        gradient.addColorStop(0, '#ff6b6b');
        gradient.addColorStop(1, 'rgba(255, 107, 107, 0)');
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius/2, 0, Math.PI * 2);
        ctx.fillStyle = '#ff6b6b';
        ctx.fill();
    }

    update() {
        this.y += this.speed;
        if (this.y > 600) {
            this.active = false;
        }
    }
}
