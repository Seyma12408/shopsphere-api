const API_URL = 'https://localhost:7203/api';

const state = {
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null,
    products: [],
    cart: { kalemler: [], toplamTutar: 0 }
};

const router = {
    navigate: (path) => {
        window.location.hash = path;
    },
    handleRoute: () => {
        const path = window.location.hash.slice(1) || '/';
        if (path === '/') renderHome();
        else if (path === '/giris') renderLogin();
        else if (path === '/kayit') renderRegister();
        else if (path === '/sepet') renderCart();
        
        updateAuthLinks();
    }
};

window.addEventListener('hashchange', router.handleRoute);
window.addEventListener('load', router.handleRoute);

// API Helpers
async function apiFetch(endpoint, options = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (state.token) headers['Authorization'] = `Bearer ${state.token}`;

    try {
        const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
        if (response.status === 401) logout();
        return await response.json();
    } catch (err) {
        showToast('Sunucuya bağlanılamadı.');
        return null;
    }
}

// Views
async function renderHome() {
    const main = document.getElementById('main-view');
    main.innerHTML = `
        <div class="hero">
            <h1>ShopSphere'e Hoş Geldiniz</h1>
            <p>En trend ürünler, en uygun fiyatlarla.</p>
        </div>
        <div id="product-list" class="product-grid">
            <div class="loader">Yükleniyor...</div>
        </div>
    `;

    const products = await apiFetch('/urunler');
    if (products) {
        state.products = products;
        const list = document.getElementById('product-list');
        list.innerHTML = products.map(p => `
            <div class="product-card">
                <img src="${p.resimUrl}" class="product-image" alt="${p.ad}">
                <div class="product-info">
                    <div class="product-category">${p.kategoriAd}</div>
                    <h3 class="product-title">${p.ad}</h3>
                    <div class="product-price">₺${p.fiyat.toLocaleString()}</div>
                    <button class="btn btn-primary" onclick="addToCart(${p.id})">Sepete Ekle</button>
                </div>
            </div>
        `).join('');
    }
}

function renderLogin() {
    const main = document.getElementById('main-view');
    main.innerHTML = `
        <div class="auth-container">
            <h2>Giriş Yap</h2>
            <form onsubmit="handleLogin(event)">
                <div class="form-group">
                    <label>E-posta</label>
                    <input type="email" id="email" required>
                </div>
                <div class="form-group">
                    <label>Şifre</label>
                    <input type="password" id="password" required>
                </div>
                <button type="submit" class="btn btn-primary">Giriş</button>
                <p style="margin-top: 1rem; text-align: center; font-size: 0.9rem;">
                    Hesabınız yok mu? <a href="#/kayit" style="color: var(--primary)">Kayıt Ol</a>
                </p>
            </form>
        </div>
    `;
}

// Actions
async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const sifre = document.getElementById('password').value;

    const data = await apiFetch('/auth/giris', {
        method: 'POST',
        body: JSON.stringify({ email, sifre })
    });

    if (data && data.token) {
        state.token = data.token;
        state.user = { email: data.email, rol: data.rol };
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(state.user));
        showToast('Başarıyla giriş yapıldı.');
        router.navigate('/');
    } else {
        showToast('Giriş başarısız.');
    }
}

function renderRegister() {
    const main = document.getElementById('main-view');
    main.innerHTML = `
        <div class="auth-container">
            <h2>Kayıt Ol</h2>
            <form onsubmit="handleRegister(event)">
                <div class="form-group">
                    <label>Ad</label>
                    <input type="text" id="reg-ad" required>
                </div>
                <div class="form-group">
                    <label>Soyad</label>
                    <input type="text" id="reg-soyad" required>
                </div>
                <div class="form-group">
                    <label>E-posta</label>
                    <input type="email" id="reg-email" required>
                </div>
                <div class="form-group">
                    <label>Şifre</label>
                    <input type="password" id="reg-password" required>
                </div>
                <button type="submit" class="btn btn-primary">Hesap Oluştur</button>
                <p style="margin-top: 1rem; text-align: center; font-size: 0.9rem;">
                    Zaten hesabınız var mı? <a href="#/giris" style="color: var(--primary)">Giriş Yap</a>
                </p>
            </form>
        </div>
    `;
}

async function handleRegister(e) {
    e.preventDefault();
    const ad = document.getElementById('reg-ad').value;
    const soyad = document.getElementById('reg-soyad').value;
    const email = document.getElementById('reg-email').value;
    const sifre = document.getElementById('reg-password').value;

    const data = await apiFetch('/auth/kayit', {
        method: 'POST',
        body: JSON.stringify({ ad, soyad, email, sifre })
    });

    if (data && data.token) {
        state.token = data.token;
        state.user = { email: data.email, rol: data.rol };
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(state.user));
        showToast('Hesabınız oluşturuldu!');
        router.navigate('/');
    } else {
        showToast('Kayıt başarısız.');
    }
}

async function addToCart(urunId) {
    if (!state.token) {
        showToast('Önce giriş yapmalısınız.');
        router.navigate('/giris');
        return;
    }

    const res = await apiFetch('/sepet/ekle', {
        method: 'POST',
        body: JSON.stringify({ urunId, adet: 1 })
    });

    if (res) {
        showToast('Ürün sepete eklendi.');
        updateCartCount();
    }
}

async function updateCartCount() {
    if (!state.token) return;
    const cart = await apiFetch('/sepet');
    if (cart) {
        document.getElementById('cart-count').innerText = cart.kalemler.length;
    }
}

async function renderCart() {
    const main = document.getElementById('main-view');
    main.innerHTML = `<h2>Sepetiniz</h2><div id="cart-content" class="loader">Yükleniyor...</div>`;

    const cart = await apiFetch('/sepet');
    if (cart) {
        state.cart = cart;
        const list = document.getElementById('cart-content');
        if (cart.kalemler.length === 0) {
            list.innerHTML = `<p>Sepetiniz boş.</p><a href="#/" class="btn btn-primary" style="margin-top: 1rem">Alışverişe Başla</a>`;
            return;
        }

        list.innerHTML = `
            <div class="cart-items">
                ${cart.kalemler.map(k => `
                    <div class="product-card" style="display: flex; align-items: center; padding: 1rem; margin-bottom: 1rem;">
                        <img src="${k.resimUrl}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 10px;">
                        <div style="flex: 1; padding: 0 1rem;">
                            <h4>${k.urunAd}</h4>
                            <p>${k.adet} x ₺${k.fiyat.toLocaleString()}</p>
                        </div>
                        <button class="btn btn-primary" style="width: auto;" onclick="removeFromCart(${k.urunId})">Sil</button>
                    </div>
                `).join('')}
            </div>
            <div class="cart-summary" style="background: var(--card-bg); padding: 2rem; border-radius: 1.5rem; border: 1px solid var(--glass-border);">
                <h3>Toplam: ₺${cart.toplamTutar.toLocaleString()}</h3>
                <button class="btn btn-primary" style="margin-top: 1rem;" onclick="completeOrder()">Siparişi Tamamla</button>
            </div>
        `;
    }
}

async function removeFromCart(urunId) {
    await apiFetch(`/sepet/sil/${urunId}`, { method: 'DELETE' });
    showToast('Ürün sepetten çıkarıldı.');
    renderCart();
    updateCartCount();
}

async function completeOrder() {
    const res = await apiFetch('/siparisler/tamamla', { method: 'POST' });
    if (res && res.orderId) {
        showToast('Siparişiniz başarıyla oluşturuldu!');
        renderHome();
        updateCartCount();
    }
}

function logout() {
    state.token = null;
    state.user = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.navigate('/giris');
}

function updateAuthLinks() {
    const div = document.getElementById('auth-links');
    if (state.token) {
        div.innerHTML = `
            <span>${state.user.email}</span>
            <a href="#" onclick="logout()">Çıkış Yap</a>
        `;
    } else {
        div.innerHTML = `<a href="#/giris">Giriş Yap</a>`;
    }
}

function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.innerText = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}
