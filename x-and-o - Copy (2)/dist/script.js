// Game State Management
let state = {
    board: Array(9).fill(''),
    currentPlayer: 'X',
    gameActive: true,
    mode: 'two-players', // 'two-players' or 'vs-computer'
    difficulty: 'easy',  // 'easy', 'normal', 'hard'
    scores: { X: 0, O: 0, ties: 0 },
    coins: 0,
    inventory: ['default'],
    currentTheme: 'default'
};

const winConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

// Initialize Game
document.addEventListener('DOMContentLoaded', () => {
    loadProgress();
    attachEventListeners();
    updateUI();
});

function attachEventListeners() {
    // Board clicks
    document.querySelectorAll('.cell').forEach(cell => {
        cell.addEventListener('click', () => handleCellClick(cell));
    });

    // Control buttons
    document.getElementById('reset-btn').addEventListener('click', resetBoard);
    document.getElementById('new-game-btn').addEventListener('click', startNewGame);
    document.getElementById('shop-btn').addEventListener('click', toggleShop);
    document.getElementById('close-shop').addEventListener('click', toggleShop);
    document.getElementById('play-again-btn').addEventListener('click', resetBoard);

    // Mode selection
    document.getElementById('two-players').addEventListener('click', () => setMode('two-players'));
    document.getElementById('vs-computer').addEventListener('click', () => setMode('vs-computer'));

    // Difficulty selection
    document.querySelectorAll('.diff-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            state.difficulty = e.target.dataset.diff;
            resetBoard();
        });
    });

    // Theme purchases
    document.querySelectorAll('.bg-item').forEach(item => {
        item.querySelector('.buy-select-btn').addEventListener('click', () => handleThemeAction(item.dataset.bg));
    });
}

function handleCellClick(cell) {
    const index = cell.dataset.index;

    if (state.board[index] !== '' || !state.gameActive) return;

    makeMove(index, state.currentPlayer);

    if (state.gameActive && state.mode === 'vs-computer' && state.currentPlayer === 'O') {
        state.gameActive = false; // Pause user input
        setTimeout(aiMove, 600);
    }
}

function makeMove(index, player) {
    state.board[index] = player;
    const cell = document.querySelector(`[data-index="${index}"]`);
    cell.textContent = player;
    cell.classList.add(player.toLowerCase());

    if (checkWinner(state.board, player)) {
        endGame(player);
    } else if (state.board.every(c => c !== '')) {
        endGame('tie');
    } else {
        state.currentPlayer = state.currentPlayer === 'X' ? 'O' : 'X';
        updateStatus();
    }
}

// AI Logic
function aiMove() {
    let move;
    if (state.difficulty === 'easy') {
        move = getRandomMove();
    } else if (state.difficulty === 'normal') {
        move = getNormalMove();
    } else {
        move = getBestMove(); // Hard - Minimax
    }

    state.gameActive = true;
    makeMove(move, 'O');
}

function getRandomMove() {
    const available = state.board.map((v, i) => v === '' ? i : null).filter(v => v !== null);
    return available[Math.floor(Math.random() * available.length)];
}

function getNormalMove() {
    // 1. Try to win
    for (let i = 0; i < 9; i++) {
        if (state.board[i] === '') {
            let tempBoard = [...state.board];
            tempBoard[i] = 'O';
            if (checkWinner(tempBoard, 'O')) return i;
        }
    }
    // 2. Block player
    for (let i = 0; i < 9; i++) {
        if (state.board[i] === '') {
            let tempBoard = [...state.board];
            tempBoard[i] = 'X';
            if (checkWinner(tempBoard, 'X')) return i;
        }
    }
    return getRandomMove();
}

// Minimax Algorithm for Hard Mode
function getBestMove() {
    let bestScore = -Infinity;
    let move;
    for (let i = 0; i < 9; i++) {
        if (state.board[i] === '') {
            state.board[i] = 'O';
            let score = minimax(state.board, 0, false);
            state.board[i] = '';
            if (score > bestScore) {
                bestScore = score;
                move = i;
            }
        }
    }
    return move;
}

function minimax(board, depth, isMaximizing) {
    if (checkWinner(board, 'O')) return 10 - depth;
    if (checkWinner(board, 'X')) return depth - 10;
    if (board.every(c => c !== '')) return 0;

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = 'O';
                let score = minimax(board, depth + 1, false);
                board[i] = '';
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = 'X';
                let score = minimax(board, depth + 1, true);
                board[i] = '';
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

// Game Core Functions
function checkWinner(board, player) {
    return winConditions.some(cond => cond.every(i => board[i] === player));
}

function endGame(result) {
    state.gameActive = false;
    let reward = 0;

    if (result === 'tie') {
        state.scores.ties++;
        reward = 20;
        showModal('It\'s a Draw!', '<i class="fas fa-handshake"></i>', reward);
    } else {
        state.scores[result]++;
        if (result === 'X') {
            reward = 100;
            showModal('Player X Wins!', '<i class="fas fa-trophy"></i>', reward);
        } else {
            reward = (state.mode === 'vs-computer') ? 0 : 100;
            showModal(state.mode === 'vs-computer' ? 'AI Wins!' : 'Player O Wins!', '<i class="fas fa-robot"></i>', reward);
        }
    }

    state.coins += reward;
    saveProgress();
    updateUI();
}

function resetBoard() {
    state.board = Array(9).fill('');
    state.currentPlayer = 'X';
    state.gameActive = true;
    document.querySelectorAll('.cell').forEach(cell => {
        cell.textContent = '';
        cell.className = 'cell';
    });
    document.getElementById('win-modal').style.display = 'none';
    updateStatus();
}

function startNewGame() {
    if (confirm('Reset all scores and coins?')) {
        state.scores = { X: 0, O: 0, ties: 0 };
        state.coins = 0;
        resetBoard();
        updateUI();
        saveProgress();
    }
}

// UI & Theme Handling
function updateUI() {
    document.getElementById('coins').textContent = state.coins;
    document.getElementById('shop-coins').textContent = state.coins;
    document.querySelector('#score-x .score-value').textContent = state.scores.X;
    document.querySelector('#score-o .score-value').textContent = state.scores.O;
    document.querySelector('#score-ties .score-value').textContent = state.scores.ties;
    updateThemeUI();
}

function updateStatus() {
    const status = document.getElementById('status');
    if (state.mode === 'vs-computer' && state.currentPlayer === 'O') {
        status.textContent = "AI is thinking...";
    } else {
        status.textContent = `Player ${state.currentPlayer}'s Turn`;
    }
}

function setMode(mode) {
    state.mode = mode;
    document.getElementById('two-players').classList.toggle('active', mode === 'two-players');
    document.getElementById('vs-computer').classList.toggle('active', mode === 'vs-computer');
    document.getElementById('difficulty-section').classList.toggle('hidden', mode !== 'vs-computer');
    resetBoard();
}

function handleThemeAction(themeId) {
    const prices = { default: 0, forest: 200, sunset: 400, midnight: 600 };
    
    if (state.inventory.includes(themeId)) {
        applyTheme(themeId);
    } else {
        if (state.coins >= prices[themeId]) {
            state.coins -= prices[themeId];
            state.inventory.push(themeId);
            applyTheme(themeId);
            saveProgress();
            updateUI();
        } else {
            alert('Not enough coins! Win more games to earn coins.');
        }
    }
}

function applyTheme(themeId) {
    state.currentTheme = themeId;
    document.body.className = `theme-${themeId}`;
    saveProgress();
    updateThemeUI();
}

function updateThemeUI() {
    document.querySelectorAll('.bg-item').forEach(item => {
        const themeId = item.dataset.bg;
        const btn = item.querySelector('.buy-select-btn');
        if (state.currentTheme === themeId) {
            btn.textContent = 'Active';
            btn.disabled = true;
        } else if (state.inventory.includes(themeId)) {
            btn.textContent = 'Select';
            btn.disabled = false;
        } else {
            btn.textContent = 'Buy';
            btn.disabled = false;
        }
    });
}

function toggleShop() {
    document.getElementById('shop').classList.toggle('shop-hidden');
}

function showModal(text, icon, reward) {
    const modal = document.getElementById('win-modal');
    document.getElementById('winner-text').textContent = text;
    document.getElementById('winner-icon').innerHTML = icon;
    document.getElementById('coins-earned').textContent = `+${reward}`;
    modal.style.display = 'flex';
}

// Data Persistence
function saveProgress() {
    localStorage.setItem('xo_pro_data', JSON.stringify({
        coins: state.coins,
        inventory: state.inventory,
        currentTheme: state.currentTheme,
        scores: state.scores
    }));
}

function loadProgress() {
    const data = JSON.parse(localStorage.getItem('xo_pro_data'));
    if (data) {
        state.coins = data.coins || 0;
        state.inventory = data.inventory || ['default'];
        state.currentTheme = data.currentTheme || 'default';
        state.scores = data.scores || { X: 0, O: 0, ties: 0 };
        applyTheme(state.currentTheme);
    }
}