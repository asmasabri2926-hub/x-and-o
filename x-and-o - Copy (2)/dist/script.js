// Game state
let currentPlayer = 'X';
let gameBoard = ['', '', '', '', '', '', '', '', ''];
let gameActive = true;
let scores = { X: 0, O: 0, ties: 0 };
let gameMode = 'two-players';
let coins = 0;
let purchasedBackgrounds = ['default'];
let currentBackground = 'default';

// Elements
const cells = document.querySelectorAll('.cell');
const statusDisplay = document.getElementById('status');
const coinsDisplay = document.getElementById('coins');
const shopCoinsDisplay = document.getElementById('shop-coins');

// Winning conditions
const winningConditions = [
    [0,1,2], [3,4,5], [6,7,8], // rows
    [0,3,6], [1,4,7], [2,5,8], // columns
    [0,4,8], [2,4,6]           // diagonals
];

// Initialize game
function initGame() {
    loadGameData();
    setupEventListeners();
    updateDisplay();
}

// Load game data
function loadGameData() {
    const savedCoins = localStorage.getItem('xo_coins');
    const savedBgs = localStorage.getItem('xo_backgrounds');
    const savedCurrentBg = localStorage.getItem('xo_current_bg');
    
    if (savedCoins) coins = parseInt(savedCoins);
    if (savedBgs) purchasedBackgrounds = JSON.parse(savedBgs);
    if (savedCurrentBg) {
        currentBackground = savedCurrentBg;
        applyBackground(currentBackground);
    }
}

// Setup event listeners
function setupEventListeners() {
    cells.forEach(cell => {
        cell.addEventListener('click', () => handleCellClick(parseInt(cell.dataset.index)));
    });
    
    document.getElementById('reset-btn').addEventListener('click', resetGame);
    document.getElementById('new-game-btn').addEventListener('click', newGame);
    document.getElementById('shop-btn').addEventListener('click', toggleShop);
    document.getElementById('close-shop').addEventListener('click', toggleShop);
    document.getElementById('play-again-btn').addEventListener('click', playAgain);
    document.getElementById('close-modal-btn').addEventListener('click', closeModal);
    
    document.getElementById('two-players').addEventListener('click', () => setGameMode('two-players'));
    document.getElementById('vs-computer').addEventListener('click', () => setGameMode('vs-computer'));
    
    // Hide vs computer button
    document.getElementById('vs-computer').style.display = 'none';
    
    document.querySelectorAll('.bg-item').forEach(item => {
        item.addEventListener('click', () => {
            const bgName = item.dataset.bg;
            const price = getBackgroundPrice(bgName);
            
            if (purchasedBackgrounds.includes(bgName)) {
                applyBackground(bgName);
            } else {
                purchaseBackground(bgName, price);
            }
        });
    });
}

// Handle cell click
function handleCellClick(index) {
    if (!gameActive || gameBoard[index] !== '') return;
    
    gameBoard[index] = currentPlayer;
    cells[index].textContent = currentPlayer;
    cells[index].classList.add(currentPlayer.toLowerCase());
    
    if (checkWin()) {
        const winner = currentPlayer === 'X' ? 'X' : 'O';
        endGame(winner);
        return;
    }
    
    if (checkDraw()) {
        endGame('draw');
        return;
    }
    
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateStatus();
    
    if (gameMode === 'vs-computer' && currentPlayer === 'O' && gameActive) {
        setTimeout(computerMove, 500);
    }
}

// Computer move
function computerMove() {
    const emptyCells = gameBoard.map((cell, idx) => cell === '' ? idx : -1).filter(idx => idx !== -1);
    
    if (emptyCells.length === 0) return;
    
    const randomIndex = Math.floor(Math.random() * emptyCells.length);
    const moveIndex = emptyCells[randomIndex];
    
    gameBoard[moveIndex] = 'O';
    cells[moveIndex].textContent = 'O';
    cells[moveIndex].classList.add('o');
    
    if (checkWin()) {
        endGame('computer');
        return;
    }
    
    if (checkDraw()) {
        endGame('draw');
        return;
    }
    
    currentPlayer = 'X';
    updateStatus();
}

// Check for win
function checkWin() {
    for (const condition of winningConditions) {
        const [a, b, c] = condition;
        if (gameBoard[a] && gameBoard[a] === gameBoard[b] && gameBoard[a] === gameBoard[c]) {
            [a, b, c].forEach(idx => {
                cells[idx].style.backgroundColor = gameBoard[a] === 'X' 
                    ? 'rgba(255, 65, 108, 0.3)' 
                    : 'rgba(66, 220, 255, 0.3)';
            });
            return true;
        }
    }
    return false;
}

// Check for draw
function checkDraw() {
    return !gameBoard.includes('');
}

// End game
function endGame(result) {
    gameActive = false;
    
    let message = '';
    let addCoins = 0;
    
    switch(result) {
        case 'X':
            message = 'Player X wins!';
            addCoins = 100;
            scores.X++;
            break;
        case 'O':
            message = gameMode === 'vs-computer' ? 'Computer wins!' : 'Player O wins!';
            if (gameMode === 'two-players') {
                addCoins = 100;
                scores.O++;
            }
            break;
        case 'computer':
            message = 'Computer wins!';
            scores.O++;
            break;
        case 'draw':
            message = 'Draw!';
            scores.ties++;
            break;
    }
    
    if (addCoins > 0) {
        coins += addCoins;
        saveGameData();
    }
    
    showWinModal(message, addCoins);
    updateDisplay();
}

// Show win modal
function showWinModal(message, coinsEarned) {
    const modal = document.getElementById('win-modal');
    const winnerText = document.getElementById('winner-text');
    const winnerIcon = document.getElementById('winner-icon');
    const coinsEarnedSpan = document.getElementById('coins-earned');
    
    winnerText.textContent = message;
    coinsEarnedSpan.textContent = `+${coinsEarned}`;
    
    if (message.includes('X')) {
        winnerIcon.innerHTML = '<i class="fas fa-times" style="color:#ff416c"></i>';
    } else if (message.includes('O') || message.includes('Computer')) {
        winnerIcon.innerHTML = '<i class="far fa-circle" style="color:#42dcff"></i>';
    } else {
        winnerIcon.innerHTML = '<i class="fas fa-handshake" style="color:#aaa"></i>';
    }
    
    modal.style.display = 'flex';
}

// Close modal
function closeModal() {
    document.getElementById('win-modal').style.display = 'none';
}

// Play again
function playAgain() {
    closeModal();
    resetGame();
}

// Reset game
function resetGame() {
    gameBoard = ['', '', '', '', '', '', '', '', ''];
    gameActive = true;
    currentPlayer = 'X';
    
    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('x', 'o');
        cell.style.backgroundColor = '';
    });
    
    updateStatus();
}

// New game
function newGame() {
    if (confirm('Do you want to start a new game? Scores will be reset.')) {
        scores = { X: 0, O: 0, ties: 0 };
        resetGame();
        updateDisplay();
    }
}

// Set game mode
function setGameMode(mode) {
    gameMode = mode;
    
    document.getElementById('two-players').classList.toggle('active', mode === 'two-players');
    document.getElementById('vs-computer').classList.toggle('active', mode === 'vs-computer');
    
    resetGame();
}

// Update display
function updateDisplay() {
    updateStatus();
    updateScores();
    updateCoins();
    updateShopItems();
}

// Update status
function updateStatus() {
    if (gameMode === 'vs-computer') {
        statusDisplay.textContent = currentPlayer === 'X' 
            ? 'Your turn (X)' 
            : 'Computer turn (O)';
    } else {
        statusDisplay.textContent = `Player ${currentPlayer} turn`;
    }
}

// Update scores
function updateScores() {
    document.querySelector('#score-x .score-value').textContent = scores.X;
    document.querySelector('#score-o .score-value').textContent = scores.O;
    document.querySelector('#score-ties .score-value').textContent = scores.ties;
}

// Update coins
function updateCoins() {
    coinsDisplay.textContent = coins;
    shopCoinsDisplay.textContent = coins;
}

// Toggle shop
function toggleShop() {
    const shop = document.getElementById('shop');
    shop.classList.toggle('shop-hidden');
    if (!shop.classList.contains('shop-hidden')) {
        updateShopItems();
    }
}

// Get background price
function getBackgroundPrice(bgName) {
    const prices = {
        'default': 0,
        'space': 200,
        'nature': 300,
        'galaxy': 400,
        'neon': 500,
        'premium': 1000
    };
    return prices[bgName] || 0;
}

// Purchase background
function purchaseBackground(bgName, price) {
    if (coins < price) {
        alert(`Insufficient coins!\nPrice: ${price} coins\nYour balance: ${coins} coins`);
        return;
    }
    
    coins -= price;
    purchasedBackgrounds.push(bgName);
    
    saveGameData();
    updateDisplay();
    applyBackground(bgName);
    
    alert(`Background purchased successfully!\nDeducted ${price} coins\nNew balance: ${coins} coins`);
}

// Apply background
function applyBackground(bgName) {
    if (!purchasedBackgrounds.includes(bgName)) {
        alert('You must purchase this background first!');
        return;
    }
    
    document.body.classList.remove('bg-default', 'bg-space', 'bg-nature', 'bg-galaxy', 'bg-neon', 'bg-premium');
    
    document.body.classList.add(`bg-${bgName}`);
    currentBackground = bgName;
    
    saveGameData();
    updateShopItems();
}

// Update shop items
function updateShopItems() {
    document.querySelectorAll('.bg-item').forEach(item => {
        const bgName = item.dataset.bg;
        const status = item.querySelector('.bg-status');
        
        item.classList.remove('purchased');
        status.classList.remove('applied', 'locked', 'purchased');
        
        if (purchasedBackgrounds.includes(bgName)) {
            item.classList.add('purchased');
            if (currentBackground === bgName) {
                status.textContent = 'Applied ✓';
                status.classList.add('applied');
            } else {
                status.textContent = 'Purchased ✓';
                status.classList.add('purchased');
            }
        } else {
            status.innerHTML = '<i class="fas fa-lock"></i> Locked';
            status.classList.add('locked');
        }
    });
}

// Save game data
function saveGameData() {
    localStorage.setItem('xo_coins', coins);
    localStorage.setItem('xo_backgrounds', JSON.stringify(purchasedBackgrounds));
    localStorage.setItem('xo_current_bg', currentBackground);
}

// Start game on page load
document.addEventListener('DOMContentLoaded', initGame);

// Close shop when clicking outside
document.addEventListener('click', (e) => {
    const shop = document.getElementById('shop');
    const shopBtn = document.getElementById('shop-btn');
    
    if (!shop.classList.contains('shop-hidden') && 
        !shop.contains(e.target) && 
        e.target !== shopBtn && 
        !shopBtn.contains(e.target)) {
        shop.classList.add('shop-hidden');
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'd') {
        coins += 500;
        updateCoins();
        saveGameData();
        alert('Added 500 coins!\nYour balance: ' + coins);
    }
    
    if (e.key === 'Escape') {
        document.getElementById('win-modal').style.display = 'none';
        document.getElementById('shop').classList.add('shop-hidden');
    }
});
