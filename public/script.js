// ============================================
// TRADEEASE - MULTIPLE ACCOUNTS SUPPORT
// ============================================

// Stock Data
const stocks = [
    { symbol: 'AAPL', name: 'Apple Inc.', price: 175.50, change: 1.2 },
    { symbol: 'MSFT', name: 'Microsoft', price: 330.25, change: 0.8 },
    { symbol: 'GOOGL', name: 'Google', price: 138.75, change: -0.3 },
    { symbol: 'AMZN', name: 'Amazon', price: 145.80, change: 0.5 },
    { symbol: 'TSLA', name: 'Tesla', price: 240.50, change: 2.1 }
];

// Get data from localStorage
let users = JSON.parse(localStorage.getItem('users')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser'));
let portfolio = [];

// Load portfolio for current user
if (currentUser) {
    portfolio = JSON.parse(localStorage.getItem(`portfolio_${currentUser.id}`)) || [];
}

// Current trade action
let currentAction = 'BUY';

// ============================================
// INITIALIZE ON PAGE LOAD
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    displayStocks();
    displayWatchlist();
    setupNavigation();
    setupTradeForm();
    updateUI();
    startPriceUpdates();
    
    // Refresh button
    document.getElementById('refreshBtn')?.addEventListener('click', () => {
        displayStocks();
        displayWatchlist();
        if (currentUser) loadPortfolio();
        showMessage('Data refreshed!', 'success');
    });
    
    // User profile click
    document.getElementById('userProfile')?.addEventListener('click', () => {
        if (currentUser) {
            // Show logout option
            const userProfile = document.getElementById('userProfile');
            const existingLogout = document.getElementById('logoutBtn');
            if (!existingLogout) {
                const logoutBtn = document.createElement('button');
                logoutBtn.id = 'logoutBtn';
                logoutBtn.className = 'logout-btn';
                logoutBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> Logout';
                logoutBtn.onclick = (e) => {
                    e.stopPropagation();
                    logout();
                };
                userProfile.appendChild(logoutBtn);
            }
        } else {
            showLoginModal();
        }
    });
});

// ============================================
// NAVIGATION - BUTTONS CLICK WORK
// ============================================
function setupNavigation() {
    const navBtns = document.querySelectorAll('.nav-btn');
    const views = ['dashboardView', 'tradeView', 'portfolioView'];

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const page = btn.getAttribute('data-page');
            navBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            views.forEach(view => {
                document.getElementById(view).classList.remove('active');
            });
            document.getElementById(`${page}View`).classList.add('active');
            if (page === 'portfolio') loadPortfolio();
        });
    });
}

// ============================================
// DISPLAY STOCKS & WATCHLIST
// ============================================
function displayStocks() {
    const grid = document.getElementById('stocksGrid');
    if (!grid) return;
    
    grid.innerHTML = stocks.map(s => `
        <div class="stock-card" onclick="selectStock('${s.symbol}')">
            <div class="stock-symbol">${s.symbol}</div>
            <div class="stock-name">${s.name}</div>
            <div class="stock-price">$${s.price.toFixed(2)}</div>
            <div class="stock-change ${s.change >= 0 ? 'positive' : 'negative'}">
                ${s.change >= 0 ? '+' : ''}${s.change}%
            </div>
        </div>
    `).join('');
}

function displayWatchlist() {
    const grid = document.getElementById('watchlistGrid');
    if (!grid) return;
    
    grid.innerHTML = stocks.map(s => `
        <div class="watchlist-item">
            <div>
                <strong>${s.symbol}</strong><br>
                <small>${s.name}</small>
            </div>
            <div style="text-align: right;">
                <div>$${s.price.toFixed(2)}</div>
                <div style="color: ${s.change >= 0 ? '#10b981' : '#ef4444'}; font-size: 0.7rem;">
                    ${s.change >= 0 ? '+' : ''}${s.change}%
                </div>
            </div>
        </div>
    `).join('');
}

function startPriceUpdates() {
    setInterval(() => {
        stocks.forEach(s => {
            let change = (Math.random() - 0.5) * 3;
            s.change = parseFloat(change.toFixed(1));
            s.price = parseFloat((s.price * (1 + change / 100)).toFixed(2));
        });
        displayStocks();
        displayWatchlist();
        if (currentUser) loadPortfolio();
        
        // Update current price in trade form if stock is selected
        const select = document.getElementById('stockSelect');
        if (select) {
            const stock = stocks.find(s => s.symbol === select.value);
            if (stock) {
                document.getElementById('currentPrice').innerHTML = `$${stock.price.toFixed(2)}`;
                updateTotal();
            }
        }
    }, 8000);
}

// ============================================
// TRADE FORM
// ============================================
function setupTradeForm() {
    const buyBtn = document.getElementById('buyAction');
    const sellBtn = document.getElementById('sellAction');
    const stockSelect = document.getElementById('stockSelect');
    const quantityInput = document.getElementById('quantity');

    if (stockSelect) {
        stockSelect.addEventListener('change', () => {
            updatePriceAndTotal();
        });
    }
    
    if (quantityInput) {
        quantityInput.addEventListener('input', updateTotal);
    }
    
    if (buyBtn) {
        buyBtn.addEventListener('click', () => {
            currentAction = 'BUY';
            buyBtn.classList.add('active');
            sellBtn.classList.remove('active');
            updateTotal();
        });
    }
    
    if (sellBtn) {
        sellBtn.addEventListener('click', () => {
            currentAction = 'SELL';
            sellBtn.classList.add('active');
            buyBtn.classList.remove('active');
            updateTotal();
        });
    }
    
    document.getElementById('executeOrder')?.addEventListener('click', executeOrder);
    updatePriceAndTotal();
}

function updatePriceAndTotal() {
    const select = document.getElementById('stockSelect');
    const stock = stocks.find(s => s.symbol === select?.value);
    if (stock) {
        document.getElementById('currentPrice').innerHTML = `$${stock.price.toFixed(2)}`;
        updateTotal();
    }
}

function updateTotal() {
    const select = document.getElementById('stockSelect');
    const qty = parseInt(document.getElementById('quantity')?.value) || 0;
    const stock = stocks.find(s => s.symbol === select?.value);
    if (stock) {
        const total = stock.price * qty;
        document.getElementById('totalAmount').innerHTML = `$${total.toFixed(2)}`;
    }
}

function selectStock(symbol) {
    const select = document.getElementById('stockSelect');
    if (select) {
        for (let i = 0; i < select.options.length; i++) {
            if (select.options[i].value === symbol) {
                select.selectedIndex = i;
                break;
            }
        }
    }
    updatePriceAndTotal();
    
    // Switch to trade view
    const tradeBtn = document.querySelector('[data-page="trade"]');
    if (tradeBtn) tradeBtn.click();
}

function executeOrder() {
    if (!currentUser) {
        showMessage('Please login first!', 'error');
        showLoginModal();
        return;
    }

    const select = document.getElementById('stockSelect');
    const qty = parseInt(document.getElementById('quantity')?.value);
    const stock = stocks.find(s => s.symbol === select?.value);
    
    if (!stock || qty <= 0 || isNaN(qty)) {
        showMessage('Invalid quantity!', 'error');
        return;
    }
    
    const total = stock.price * qty;

    if (currentAction === 'BUY') {
        if (total > currentUser.balance) {
            showMessage('Insufficient balance!', 'error');
            return;
        }
        
        let existing = portfolio.find(p => p.symbol === stock.symbol);
        if (existing) {
            let totalQty = existing.qty + qty;
            let totalValue = (existing.qty * existing.buyPrice) + total;
            existing.buyPrice = totalValue / totalQty;
            existing.qty = totalQty;
        } else {
            portfolio.push({
                symbol: stock.symbol,
                name: stock.name,
                qty: qty,
                buyPrice: stock.price
            });
        }
        currentUser.balance -= total;
        showMessage(`✅ Bought ${qty} shares of ${stock.symbol} for $${total.toFixed(2)}`, 'success');
        
    } else {
        let existing = portfolio.find(p => p.symbol === stock.symbol);
        if (!existing || existing.qty < qty) {
            showMessage('Insufficient shares to sell!', 'error');
            return;
        }
        existing.qty -= qty;
        if (existing.qty === 0) {
            portfolio = portfolio.filter(p => p.symbol !== stock.symbol);
        }
        currentUser.balance += total;
        showMessage(`✅ Sold ${qty} shares of ${stock.symbol} for $${total.toFixed(2)}`, 'success');
    }

    // Save to localStorage (user-specific)
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    localStorage.setItem(`portfolio_${currentUser.id}`, JSON.stringify(portfolio));
    
    // Also update users list with new balance
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex].balance = currentUser.balance;
        localStorage.setItem('users', JSON.stringify(users));
    }
    
    updateUI();
    loadPortfolio();
    
    // Reset quantity
    document.getElementById('quantity').value = 1;
    updateTotal();
}

function showMessage(msg, type) {
    const div = document.getElementById('tradeMessage');
    if (div) {
        div.textContent = msg;
        div.className = `trade-message ${type}`;
        setTimeout(() => {
            div.textContent = '';
            div.className = 'trade-message';
        }, 3000);
    }
}

// ============================================
// PORTFOLIO
// ============================================
function loadPortfolio() {
    const container = document.getElementById('holdingsList');
    if (!container) return;

    if (portfolio.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-folder-open"></i><p>No holdings yet. Start trading!</p></div>';
        document.getElementById('totalInvested').innerHTML = '$0.00';
        document.getElementById('currentValue').innerHTML = '$0.00';
        return;
    }

    let totalInvested = 0, totalCurrent = 0;
    let html = '';
    
    portfolio.forEach(h => {
        const stock = stocks.find(s => s.symbol === h.symbol);
        const currentPrice = stock ? stock.price : h.buyPrice;
        const invested = h.qty * h.buyPrice;
        const current = h.qty * currentPrice;
        const pnl = current - invested;
        const pnlPercent = (pnl / invested) * 100;
        
        totalInvested += invested;
        totalCurrent += current;
        
        html += `
            <div class="holding-item">
                <div>
                    <strong>${h.symbol}</strong><br>
                    <small>${h.name}</small>
                </div>
                <div>${h.qty}</div>
                <div>$${h.buyPrice.toFixed(2)}</div>
                <div>$${currentPrice.toFixed(2)}</div>
                <div style="color: ${pnl >= 0 ? '#10b981' : '#ef4444'}">
                    $${pnl.toFixed(2)} (${pnlPercent.toFixed(1)}%)
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
    document.getElementById('totalInvested').innerHTML = `$${totalInvested.toFixed(2)}`;
    document.getElementById('currentValue').innerHTML = `$${totalCurrent.toFixed(2)}`;
    
    const totalPnl = totalCurrent - totalInvested;
    document.getElementById('totalPnl').innerHTML = `${totalPnl >= 0 ? '+' : ''}$${totalPnl.toFixed(2)}`;
}

// ============================================
// AUTHENTICATION (MULTIPLE ACCOUNTS SUPPORT)
// ============================================

function handleSignup(event) {
    event.preventDefault();
    
    const name = document.getElementById('signupName')?.value;
    const email = document.getElementById('signupEmail')?.value;
    const password = document.getElementById('signupPassword')?.value;
    
    if (!name || !email || !password) {
        alert('Please fill all fields!');
        return;
    }
    
    // Check if user already exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
        alert('User already exists! Please login.');
        return;
    }
    
    // Create new user
    const newUser = {
        id: Date.now(),
        name: name,
        email: email,
        password: password,
        balance: 100000
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    alert('✅ Account created successfully! Please login.');
    document.getElementById('signupForm').reset();
    closeSignupModal();
    showLoginModal();
}

function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail')?.value;
    const password = document.getElementById('loginPassword')?.value;
    
    if (!email || !password) {
        alert('Please enter email and password!');
        return;
    }
    
    // Find user
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        currentUser = { ...user };
        portfolio = JSON.parse(localStorage.getItem(`portfolio_${user.id}`)) || [];
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        localStorage.setItem('portfolio', JSON.stringify(portfolio));
        
        alert('✅ Login successful!');
        closeLoginModal();
        updateUI();
        loadPortfolio();
        document.getElementById('loginForm').reset();
    } else {
        alert('❌ Invalid email or password!');
    }
}

function logout() {
    // Save user-specific portfolio before logout
    if (currentUser) {
        localStorage.setItem(`portfolio_${currentUser.id}`, JSON.stringify(portfolio));
    }
    
    localStorage.removeItem('currentUser');
    currentUser = null;
    portfolio = [];
    
    updateUI();
    loadPortfolio();
    
    // Remove logout button if exists
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.remove();
    
    alert('✅ Logged out successfully!');
}

function updateUI() {
    if (currentUser) {
        document.getElementById('userName').innerHTML = currentUser.name;
        document.getElementById('userStatus').innerHTML = 'Premium Trader';
        document.getElementById('welcomeName').innerHTML = currentUser.name;
        document.getElementById('buyingPower').innerHTML = `$${currentUser.balance.toFixed(2)}`;
        document.getElementById('portfolioValue').innerHTML = `$${currentUser.balance.toFixed(2)}`;
    } else {
        document.getElementById('userName').innerHTML = 'Guest User';
        document.getElementById('userStatus').innerHTML = 'Click to Login';
        document.getElementById('welcomeName').innerHTML = 'Trader';
        document.getElementById('buyingPower').innerHTML = '$0.00';
        document.getElementById('portfolioValue').innerHTML = '$0.00';
        document.getElementById('totalPnl').innerHTML = '$0.00';
    }
}

// Setup form listeners
document.addEventListener('DOMContentLoaded', () => {
    const signupForm = document.getElementById('signupForm');
    const loginForm = document.getElementById('loginForm');
    
    if (signupForm) signupForm.addEventListener('submit', handleSignup);
    if (loginForm) loginForm.addEventListener('submit', handleLogin);
});

function showLoginModal() {
    document.getElementById('loginModal').style.display = 'block';
}

function closeLoginModal() {
    document.getElementById('loginModal').style.display = 'none';
}

function showSignupModal() {
    document.getElementById('signupModal').style.display = 'block';
}

function closeSignupModal() {
    document.getElementById('signupModal').style.display = 'none';
}

function switchToSignup() {
    closeLoginModal();
    showSignupModal();
}

function switchToLogin() {
    closeSignupModal();
    showLoginModal();
}

// Close modals when clicking outside
window.onclick = function(event) {
    const loginModal = document.getElementById('loginModal');
    const signupModal = document.getElementById('signupModal');
    if (event.target === loginModal) loginModal.style.display = 'none';
    if (event.target === signupModal) signupModal.style.display = 'none';
}

// Make functions global for HTML onclick
window.selectStock = selectStock;
window.showLoginModal = showLoginModal;
window.closeLoginModal = closeLoginModal;
window.showSignupModal = showSignupModal;
window.closeSignupModal = closeSignupModal;
window.switchToSignup = switchToSignup;
window.switchToLogin = switchToLogin;
window.logout = logout;