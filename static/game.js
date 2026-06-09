// SignalWords game logic

// Word list: clue -> answer
const WORD_PAIRS = [
    { clue: 'Feline pet', answer: 'cat' },
    { clue: 'Canine friend', answer: 'dog' },
    { clue: 'Flying mammal', answer: 'bat' },
    { clue: 'Ocean fish', answer: 'shark' },
    { clue: 'King of the jungle', answer: 'lion' },
    { clue: 'Striped horse', answer: 'zebra' },
    { clue: 'Largest land animal', answer: 'elephant' },
    { clue: 'Tall giraffe relative', answer: 'giraffe' },
    { clue: 'Bear species', answer: 'panda' },
    { clue: 'Red fruit', answer: 'apple' },
    { clue: 'Yellow fruit', answer: 'banana' },
    { clue: 'Citrus fruit', answer: 'orange' },
    { clue: 'Green vegetable', answer: 'broccoli' },
    { clue: 'Root vegetable', answer: 'carrot' },
    { clue: 'Hot beverage', answer: 'coffee' },
    { clue: 'Cold drink', answer: 'water' },
    { clue: 'Planet we live on', answer: 'earth' },
    { clue: 'Night sky object', answer: 'moon' },
    { clue: 'Source of light', answer: 'sun' },
    { clue: 'Musical instrument with keys', answer: 'piano' },
    { clue: 'String instrument', answer: 'guitar' },
    { clue: 'Percussion instrument', answer: 'drum' },
];

class Game {
    constructor() {
        this.score = 0;
        this.lives = 3;
        this.currentIndex = 0;
        this.isPlaying = false;
        this.words = [];
        this.shuffled = [];

        // DOM elements
        this.clueText = document.getElementById('clue-text');
        this.guessInput = document.getElementById('guess-input');
        this.submitBtn = document.getElementById('submit-guess');
        this.startBtn = document.getElementById('start-button');
        this.scoreDisplay = document.getElementById('score-display');
        this.livesDisplay = document.getElementById('lives-display');
        this.feedback = document.getElementById('feedback');
        this.gameOverModal = document.getElementById('game-over-modal');
        this.finalScore = document.getElementById('final-score');
        this.playerNameInput = document.getElementById('player-name');
        this.saveScoreBtn = document.getElementById('save-score');
        this.restartBtn = document.getElementById('restart-button');
        this.scoreList = document.getElementById('score-list');

        // Accessibility controls
        this.highContrastToggle = document.getElementById('high-contrast-toggle');
        this.fontSizeButtons = {
            small: document.getElementById('font-small'),
            medium: document.getElementById('font-medium'),
            large: document.getElementById('font-large'),
        };

        this.bindEvents();
        this.loadLeaderboard();
    }

    bindEvents() {
        this.startBtn.addEventListener('click', () => this.startGame());
        this.submitBtn.addEventListener('click', () => this.submitGuess());
        this.guessInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.submitGuess();
        });
        this.saveScoreBtn.addEventListener('click', () => this.saveScore());
        this.restartBtn.addEventListener('click', () => {
            this.gameOverModal.classList.add('hidden');
            this.startGame();
        });

        // Accessibility
        this.highContrastToggle.addEventListener('click', () => {
            document.body.classList.toggle('high-contrast');
            const pressed = document.body.classList.contains('high-contrast');
            this.highContrastToggle.setAttribute('aria-pressed', pressed);
        });

        for (const [size, btn] of Object.entries(this.fontSizeButtons)) {
            btn.addEventListener('click', () => {
                document.body.classList.remove('font-small', 'font-medium', 'font-large');
                document.body.classList.add('font-' + size);
                Object.values(this.fontSizeButtons).forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        }
    }

    startGame() {
        this.score = 0;
        this.lives = 3;
        this.currentIndex = 0;
        this.isPlaying = true;
        this.shuffled = [...WORD_PAIRS];
        // Shuffle Fisher-Yates
        for (let i = this.shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.shuffled[i], this.shuffled[j]] = [this.shuffled[j], this.shuffled[i]];
        }
        this.updateUI();
        this.guessInput.disabled = false;
        this.submitBtn.disabled = false;
        this.guessInput.value = '';
        this.guessInput.focus();
        this.feedback.textContent = '';
        this.startBtn.textContent = 'Restart';
        this.showClue();
    }

    showClue() {
        if (this.currentIndex >= this.shuffled.length) {
            // All words used, victory
            this.endGame(true);
            return;
        }
        const pair = this.shuffled[this.currentIndex];
        this.clueText.textContent = pair.clue;
    }

    submitGuess() {
        if (!this.isPlaying) return;
        const guess = this.guessInput.value.trim().toLowerCase();
        if (!guess) {
            this.feedback.textContent = 'Please type a word.';
            this.feedback.className = 'feedback-wrong';
            return;
        }
        const pair = this.shuffled[this.currentIndex];
        if (guess === pair.answer) {
            this.score++;
            this.feedback.textContent = 'Correct!';
            this.feedback.className = 'feedback-correct';
            this.currentIndex++;
            this.guessInput.value = '';
            this.updateUI();
            this.showClue();
        } else {
            this.lives--;
            this.feedback.textContent = `Wrong! The answer was "${pair.answer}".`;
            this.feedback.className = 'feedback-wrong';
            this.updateUI();
            if (this.lives <= 0) {
                this.endGame(false);
            } else {
                // Move to next word after wrong? For better flow, move on.
                this.currentIndex++;
                this.guessInput.value = '';
                this.showClue();
            }
        }
    }

    updateUI() {
        this.scoreDisplay.textContent = `Score: ${this.score}`;
        this.livesDisplay.textContent = `Lives: ${'♥'.repeat(this.lives)}${'♡'.repeat(3 - this.lives)}`;
    }

    endGame(victory) {
        this.isPlaying = false;
        this.guessInput.disabled = true;
        this.submitBtn.disabled = true;
        this.finalScore.textContent = `Final Score: ${this.score}`;
        this.gameOverModal.classList.remove('hidden');
        this.playerNameInput.value = '';
        this.playerNameInput.focus();
        this.loadLeaderboard();
    }

    async saveScore() {
        const name = this.playerNameInput.value.trim() || 'Anonymous';
        try {
            await fetch('/score', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, score: this.score })
            });
            this.loadLeaderboard();
        } catch (err) {
            console.error('Failed to save score:', err);
        }
    }

    async loadLeaderboard() {
        try {
            const res = await fetch('/scores');
            const scores = await res.json();
            this.scoreList.innerHTML = scores.map((s, i) =>
                `<li>${i + 1}. ${s.name} - ${s.score}</li>`
            ).join('');
        } catch (err) {
            console.error('Failed to load leaderboard:', err);
        }
    }
}

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new Game();
});