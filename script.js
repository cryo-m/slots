const SYMBOLS = [
    { id: 'cherry',  icon: '🍒', weight: 28, mult: 2 },
    { id: 'lemon',   icon: '🍋', weight: 24, mult: 3 },
    { id: 'orange',  icon: '🍊', weight: 20, mult: 5 },
    { id: 'grape',   icon: '🍇', weight: 16, mult: 6 },
    { id: 'bell',    icon: '🔔', weight: 11, mult: 8 },
    { id: 'diamond', icon: '💎', weight: 7,  mult: 10 },
    { id: 'seven',   icon: '7️⃣', weight: 4,  mult: 30 }
];

const POOL = [];
for (const s of SYMBOLS) {
    for (let i = 0; i < s.weight; i++) {
        POOL.push(s);
    }
}

const randSymbol = () => POOL[Math.floor(Math.random() * POOL.length)];

const state = {
    balance: 1000,
    bet: 25,
    spinning: false,
    grid: [
        [SYMBOLS[6], SYMBOLS[0], SYMBOLS[4]],
        [SYMBOLS[5], SYMBOLS[6], SYMBOLS[2]],
        [SYMBOLS[3], SYMBOLS[6], SYMBOLS[1]]
    ]
};

const reels = [
    document.getElementById('reel-0'),
    document.getElementById('reel-1'),
    document.getElementById('reel-2')
];
const balanceEl = document.getElementById('balance');
const betDisplayEl = document.getElementById('bet-display');
const lastWinEl = document.getElementById('last-win');
const spinBtn = document.getElementById('spin-btn');

function renderColumn(colIdx, symbols, winRows = []) {
    reels[colIdx].innerHTML = symbols.map((sym, r) => {
        const isWin = winRows.includes(r);
        return `<div class="cell ${isWin ? 'win' : ''}">${sym.icon}</div>`;
    }).join('');
}

function renderGrid(grid, winCells = []) {
    for (let c = 0; c < 3; c++) {
        const winRows = winCells.filter(([wc]) => wc === c).map(([, wr]) => wr);
        renderColumn(c, grid[c], winRows);
    }
}

function updateUI() {
    balanceEl.textContent = state.balance;
    betDisplayEl.textContent = state.bet;
    document.querySelectorAll('.bet-btn').forEach(btn => {
        btn.classList.toggle('active', Number(btn.dataset.bet) === state.bet);
    });
    spinBtn.disabled = state.spinning || state.balance < state.bet;
}

function finishSpin(nextGrid) {
    state.grid = nextGrid;
    state.spinning = false;

    let totalMult = 0;
    const winCells = [];

    for (let r = 0; r < 3; r++) {
        const [a, b, c] = [nextGrid[0][r], nextGrid[1][r], nextGrid[2][r]];
        if (a.id === b.id && b.id === c.id) {
            totalMult += a.mult;
            winCells.push([0, r], [1, r], [2, r]);
        }
    }

    const winAmount = totalMult * state.bet;
    if (winAmount > 0) {
        state.balance += winAmount;
        lastWinEl.textContent = winAmount;
    }

    renderGrid(nextGrid, winCells);
    updateUI();
}

function spin() {
    if (state.spinning || state.balance < state.bet) return;

    state.spinning = true;
    state.balance -= state.bet;
    lastWinEl.textContent = '0';
    updateUI();

    const nextGrid = [
        [randSymbol(), randSymbol(), randSymbol()],
        [randSymbol(), randSymbol(), randSymbol()],
        [randSymbol(), randSymbol(), randSymbol()]
    ];

    let finishedReels = 0;

    for (let c = 0; c < 3; c++) {
        let ticks = 0;
        const maxTicks = 8 + c * 5;

        const timer = setInterval(() => {
            ticks++;
            if (ticks < maxTicks) {
                renderColumn(c, [randSymbol(), randSymbol(), randSymbol()]);
            } else {
                clearInterval(timer);
                renderColumn(c, nextGrid[c]);
                finishedReels++;
                if (finishedReels === 3) {
                    finishSpin(nextGrid);
                }
            }
        }, 80);
    }
}

function setBet(amount) {
    if (!state.spinning) {
        state.bet = amount;
        updateUI();
    }
}


renderGrid(state.grid);
updateUI();