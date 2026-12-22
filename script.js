const products = [
    { id: 1, brand: "AiGento", title: "Инверторный генератор двухтопливный AiGento X-100iG", power: "1.2 кВт", fuel: "Газ/бензин", price: 128990, stock: "in" },
    { id: 2, brand: "AiGento", title: "Инверторный генератор двухтопливный AiGento X-80iG", power: "1.2 кВт", fuel: "Газ/бензин", price: 118990, stock: "in" },
    { id: 3, brand: "AiGento", title: "Инверторный генератор двухтопливный AiGento X-65iG", power: "1.2 кВт", fuel: "Газ/бензин", price: 84990, stock: "in" },
    { id: 4, brand: "A-iPower", title: "Бензиновый инверторный генератор A-iPower A2000iS", power: "1.2 кВт", fuel: "Бензин", price: 52990, stock: "in" },
    { id: 5, brand: "A-iPower", title: "Бензиновый инверторный генератор A-iPower A4000iS", power: "3.2 кВт", fuel: "Бензин", price: 89990, stock: "in" },
    { id: 6, brand: "A-iPower", title: "Бензиновый инверторный генератор A-iPower A8000S", power: "6.5 кВт", fuel: "Бензин", price: 149990, stock: "in" },
    { id: 7, brand: "Katalor", title: "Дизельный генератор Katalor KD-5000", power: "5.0 кВт", fuel: "Дизель", price: 215000, stock: "order" },
    { id: 8, brand: "TecEner", title: "Дизельный генератор TecEner TD-10000", power: "10.0 кВт", fuel: "Дизель", price: 340000, stock: "order" }
];

const CART_KEY = 'rezervpoint_cart';
let cart = loadCart();

const cartBadge = document.getElementById('cartCount');
const productsGrid = document.getElementById('productsGrid');
const cartDrawer = document.getElementById('cartDrawer');
const cartOverlay = document.getElementById('cartOverlay');
const cartItemsEl = document.getElementById('cartItems');
const cartFooter = document.getElementById('cartFooter');
const cartTotalEl = document.getElementById('cartTotal');
const toastEl = document.getElementById('toast');

const checkoutOverlay = document.getElementById('checkoutOverlay');
const checkoutModal = document.getElementById('checkoutModal');
const closeCheckoutBtn = document.getElementById('closeCheckoutBtn');
const checkoutFormStep = document.getElementById('checkoutFormStep');
const checkoutSuccess = document.getElementById('checkoutSuccess');
const checkoutTotal = document.getElementById('checkoutTotal');
const confirmOrderBtn = document.getElementById('confirmOrderBtn');
const backToCartBtn = document.getElementById('backToCartBtn');
const finishOrderBtn = document.getElementById('finishOrderBtn');
const orderNumberEl = document.getElementById('orderNumber');
const addressBlock = document.getElementById('addressBlock');

const lightningIcon = `
    <svg viewBox="0 0 24 24">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
    </svg>
`;

function formatPrice(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₽";
}

function loadCart() {
    try {
        const saved = localStorage.getItem(CART_KEY);
        return saved ? JSON.parse(saved) : [];
    } catch (e) {
        return [];
    }
}

function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

let toastTimer;
function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2000);
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existing = cart.find(item => item.id === productId);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ id: productId, qty: 1 });
    }

    saveCart();
    updateCartUI();
    showToast('Товар добавлен в корзину');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
}

function changeQty(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
        removeFromCart(productId);
    } else {
        saveCart();
        updateCartUI();
    }
}

function clearCart() {
    if (cart.length === 0) return;
    if (confirm('Очистить корзину?')) {
        cart = [];
        saveCart();
        updateCartUI();
        showToast('Корзина очищена');
    }
}

function getCartTotal() {
    return cart.reduce((sum, item) => {
        const p = products.find(prod => prod.id === item.id);
        return sum + (p ? p.price * item.qty : 0);
    }, 0);
}

function getCartCount() {
    return cart.reduce((sum, item) => sum + item.qty, 0);
}

function updateCartUI() {
    const count = getCartCount();
    cartBadge.textContent = count;

    if (cart.length === 0) {
        cartItemsEl.innerHTML = '<div class="cart-empty">Ваша корзина пуста</div>';
        cartFooter.classList.add('hidden');
        return;
    }

    cartFooter.classList.remove('hidden');
    cartItemsEl.innerHTML = '';

    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);
        if (!product) return;

        const el = document.createElement('div');
        el.className = 'cart-item';
        el.innerHTML = `
            <div class="cart-item-img">${lightningIcon}</div>
            <div class="cart-item-info">
                <div class="cart-item-title">${product.title}</div>
                <div class="cart-item-price">${formatPrice(product.price * item.qty)}</div>
                <div class="cart-item-controls">
                    <button class="qty-btn" data-action="minus" data-id="${product.id}">−</button>
                    <span class="qty-value">${item.qty}</span>
                    <button class="qty-btn" data-action="plus" data-id="${product.id}">+</button>
                </div>
            </div>
            <button class="cart-item-remove" data-id="${product.id}" aria-label="Удалить">✕</button>
        `;
        cartItemsEl.appendChild(el);
    });

    cartItemsEl.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = Number(btn.dataset.id);
            changeQty(id, btn.dataset.action === 'plus' ? 1 : -1);
        });
    });

    cartItemsEl.querySelectorAll('.cart-item-remove').forEach(btn => {
        btn.addEventListener('click', () => {
            removeFromCart(Number(btn.dataset.id));
            showToast('Товар удалён из корзины');
        });
    });

    cartTotalEl.textContent = formatPrice(getCartTotal());
}

function openCart() {
    cartDrawer.classList.add('active');
    cartOverlay.classList.add('active');
    document.body.classList.add('no-scroll');
}

function closeCart() {
    cartDrawer.classList.remove('active');
    cartOverlay.classList.remove('active');
    document.body.classList.remove('no-scroll');
}

function openCheckout() {
    if (cart.length === 0) return;
    closeCart();
    checkoutTotal.textContent = formatPrice(getCartTotal());
    checkoutFormStep.style.display = 'flex';
    checkoutSuccess.style.display = 'none';
    checkoutOverlay.classList.add('active');
    checkoutModal.classList.add('active');
    document.body.classList.add('no-scroll');
}

function closeCheckout() {
    checkoutOverlay.classList.remove('active');
    checkoutModal.classList.remove('active');
    document.body.classList.remove('no-scroll');
}

function renderProducts(list) {
    productsGrid.innerHTML = '';
    if (list.length === 0) {
        productsGrid.innerHTML = '<p style="grid-column: 1/-1; color: #6b7280;">Товары по выбранным фильтрам не найдены.</p>';
        return;
    }

    list.forEach(item => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-img">${lightningIcon}</div>
            <span class="brand-badge">${item.brand}</span>
            <h3 class="product-title">${item.title}</h3>
            <div class="product-specs">
                <span class="icon">⚡</span> ${item.power} • ${item.fuel}
            </div>
            <div class="product-price">${formatPrice(item.price)}</div>
            <button class="btn-buy" data-id="${item.id}">В корзину</button>
        `;
        productsGrid.appendChild(card);
    });

    document.querySelectorAll('.btn-buy').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = Number(btn.dataset.id);
            addToCart(id);
            btn.textContent = 'Добавлено ✓';
            btn.classList.add('added');
            setTimeout(() => {
                btn.textContent = 'В корзину';
                btn.classList.remove('added');
            }, 1000);
        });
    });
}

function filterProducts() {
    const maxPrice = parseInt(document.getElementById('priceRange').value);
    const minPrice = parseInt(document.getElementById('priceMin').value) || 0;
    const stockVal = document.getElementById('filterStock').value;

    const selectedBrands = Array.from(document.querySelectorAll('.brand-filter:checked')).map(cb => cb.value);
    const selectedFuels = Array.from(document.querySelectorAll('.fuel-filter:checked')).map(cb => cb.value);

    const filtered = products.filter(p => {
        const matchPrice = p.price >= minPrice && p.price <= maxPrice;
        const matchStock = stockVal === 'all' || p.stock === stockVal;
        const matchBrand = selectedBrands.length === 0 || selectedBrands.includes(p.brand);
        const matchFuel = selectedFuels.length === 0 || selectedFuels.includes(p.fuel);

        return matchPrice && matchStock && matchBrand && matchFuel;
    });

    renderProducts(filtered);
}

const priceRange = document.getElementById('priceRange');
const priceMaxInput = document.getElementById('priceMax');
const priceMinInput = document.getElementById('priceMin');

priceRange.addEventListener('input', (e) => {
    priceMaxInput.value = e.target.value;
    filterProducts();
});

priceMaxInput.addEventListener('input', (e) => {
    priceRange.value = e.target.value;
    filterProducts();
});

priceMinInput.addEventListener('input', filterProducts);

document.getElementById('filterStock').addEventListener('change', filterProducts);
document.querySelectorAll('.brand-filter, .fuel-filter').forEach(cb => {
    cb.addEventListener('change', filterProducts);
});

document.getElementById('openCartBtn').addEventListener('click', openCart);
document.getElementById('closeCartBtn').addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeCart();
        closeCheckout();
    }
});

document.getElementById('clearCartBtn').addEventListener('click', clearCart);
document.getElementById('checkoutBtn').addEventListener('click', openCheckout);

closeCheckoutBtn.addEventListener('click', closeCheckout);
checkoutOverlay.addEventListener('click', closeCheckout);

backToCartBtn.addEventListener('click', () => {
    closeCheckout();
    openCart();
});

document.querySelectorAll('input[name="delivery"]').forEach(radio => {
    radio.addEventListener('change', () => {
        if (radio.value === 'pickup') {
            addressBlock.style.display = 'none';
        } else {
            addressBlock.style.display = 'block';
        }
    });
});

confirmOrderBtn.addEventListener('click', () => {
    const name = document.getElementById('orderName').value.trim();
    const phone = document.getElementById('orderPhone').value.trim();
    const agree = document.getElementById('orderAgree').checked;
    const delivery = document.querySelector('input[name="delivery"]:checked').value;
    const address = document.getElementById('orderAddress').value.trim();

    if (!name || !phone) {
        showToast('Заполните имя и телефон');
        return;
    }

    if (!agree) {
        showToast('Необходимо согласие на обработку данных');
        return;
    }

    if (delivery !== 'pickup' && !address) {
        showToast('Укажите адрес доставки');
        return;
    }

    const orderNum = 'RP-' + Date.now().toString().slice(-6);
    orderNumberEl.textContent = orderNum;

    checkoutFormStep.style.display = 'none';
    checkoutSuccess.style.display = 'block';

    cart = [];
    saveCart();
    updateCartUI();
});

finishOrderBtn.addEventListener('click', () => {
    closeCheckout();
});

document.getElementById('contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('Спасибо! Ваша заявка отправлена.');
    e.target.reset();
});

renderProducts(products);
updateCartUI(); 