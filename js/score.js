
class ScoreSystem {
    constructor() {
        this.score = 0;
        this.highScore = parseInt(localStorage.getItem('spaceDefenderHighScore')) || 0;
        this.combo = 0;
        this.comboTimer = 0;
        this.comboTimeout = 120; // frames para resetar combo
        this.multiplier = 1;
        this.totalEnemiesDestroyed = 0;
        this.maxCombo = 0;
    }

    // Adicionar pontos
    addPoints(basePoints, isEnemy = true) {
        // Atualizar combo se for inimigo
        if (isEnemy) {
            this.combo++;
            this.comboTimer = this.comboTimeout;
            this.totalEnemiesDestroyed++;
            
            if (this.combo > this.maxCombo) {
                this.maxCombo = this.combo;
            }
            
            // Multiplicador baseado no combo
            if (this.combo >= 20) this.multiplier = 3;
            else if (this.combo >= 10) this.multiplier = 2;
            else this.multiplier = 1;
        }

        const points = basePoints * this.multiplier;
        this.score += points;
        this.updateHighScore();
        return points;
    }

    // Resetar combo
    resetCombo() {
        this.combo = 0;
        this.multiplier = 1;
    }

    // Atualizar combo timer
    updateCombo() {
        if (this.comboTimer > 0) {
            this.comboTimer--;
            if (this.comboTimer === 0) {
                this.resetCombo();
            }
        }
    }

    // Atualizar high score
    updateHighScore() {
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('spaceDefenderHighScore', this.highScore.toString());
        }
    }

    // Obter estatísticas
    getStats() {
        return {
            score: this.score,
            highScore: this.highScore,
            combo: this.combo,
            multiplier: this.multiplier,
            totalEnemies: this.totalEnemiesDestroyed,
            maxCombo: this.maxCombo
        };
    }

    // Reset completo
    reset() {
        this.score = 0;
        this.combo = 0;
        this.comboTimer = 0;
        this.multiplier = 1;
        this.totalEnemiesDestroyed = 0;
    }
}
