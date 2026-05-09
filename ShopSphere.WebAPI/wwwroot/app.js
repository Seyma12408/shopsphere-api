const API_URL = '/api';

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
        const hash = window.location.hash.slice(1) || '/';
        
        if (hash === '/') {
            renderHome();
        } else if (hash === '/giris') {
            renderLogin();
        } else if (hash === '/kayit') {
            renderRegister();
        } else if (hash === '/sepet') {
            renderCart();
        } else if (hash === '/admin') {
            renderAdminDashboard();
        } else if (hash === '/admin/urun/ekle') {
            renderAdminProductForm();
        } else if (hash.startsWith('/admin/urun/duzenle/')) {
            const id = hash.split('/')[4];
            renderAdminProductForm(id);
        } else if (hash.startsWith('/urun/')) {
            const id = hash.split('/')[2];
            renderProductDetail(id);
        }
        
        updateAuthLinks();
        window.scrollTo(0,0);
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
        
        if (response.ok) {
            const text = await response.text();
            try {
                return text ? JSON.parse(text) : true;
            } catch (e) {
                return text;
            }
        }

        if (response.status === 401) {
            logout();
            return null;
        }

        const errData = await response.text();
        showToast(`Hata (${response.status}): ${errData || 'İşlem başarısız'}`);
        return null;
    } catch (err) {
        console.error('Fetch error:', err);
        showToast('Sunucuya bağlanılamadı.');
        return null;
    }
}

// Views
async function renderHome(kategoriId = null, arama = '') {
    const main = document.getElementById('main-view');
    main.innerHTML = `
        <div class="hero">
            <h1>Büyük Bahar Fırsatlarını Kaçırma!</h1>
            <p>Seçili ürünlerde %50'ye varan indirimler ShopSphere'de.</p>
        </div>
        <div class="shop-container container">
            <aside class="sidebar">
                <h3>Kategoriler</h3>
                <div id="category-list" class="category-menu">Yükleniyor...</div>
            </aside>
            <div id="product-list" class="product-grid">
                <div class="loader">Ürünler Yükleniyor...</div>
            </div>
        </div>
    `;

    const [products, categories] = await Promise.all([
        apiFetch(`/urunler?arama=${arama}${kategoriId ? '&kategoriId=' + kategoriId : ''}`),
        apiFetch('/kategoriler')
    ]);

    if (categories) {
        const catList = document.getElementById('category-list');
        catList.innerHTML = `<div class="cat-item ${!kategoriId ? 'active' : ''}" onclick="renderHome(null)">Tümü</div>` +
            categories.map(c => `<div class="cat-item ${kategoriId == c.id ? 'active' : ''}" onclick="renderHome(${c.id})">${c.ad}</div>`).join('');
    }

    if (products) {
        state.products = products;
        const list = document.getElementById('product-list');
        if (products.length === 0) {
            list.innerHTML = '<p>Ürün bulunamadı.</p>';
            return;
        }
        list.innerHTML = products.map(p => `
            <div class="product-card" onclick="router.navigate('/urun/${p.id}')">
                <img src="${p.resimUrl}" class="product-image" alt="${p.ad}">
                <div class="product-info">
                    <div class="product-category">${p.kategoriAd}</div>
                    <h3 class="product-title">${p.ad}</h3>
                    <div class="product-price">₺${p.fiyat.toLocaleString()}</div>
                    <button class="btn-add-to-cart" onclick="event.stopPropagation(); addToCart(${p.id})">Sepete Ekle</button>
                </div>
            </div>
        `).join('');
    }
}

async function renderProductDetail(id) {
    const main = document.getElementById('main-view');
    main.innerHTML = `<div class="container loader">Yükleniyor...</div>`;

    const product = await apiFetch(`/urunler/${id}`);
    if (product) {
        main.innerHTML = `
            <div class="container product-detail-page" style="display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; padding: 4rem 0;">
                <div class="detail-image">
                    <img src="${product.resimUrl}" style="width: 100%; border-radius: 12px; box-shadow: var(--shadow);">
                </div>
                <div class="detail-content">
                    <div style="color: var(--primary); font-weight: 700; margin-bottom: 1rem;">${product.kategoriAd}</div>
                    <h1 style="font-size: 2.5rem; margin-bottom: 1.5rem;">${product.ad}</h1>
                    <div style="font-size: 2rem; font-weight: 900; color: var(--primary); margin-bottom: 2rem;">₺${product.fiyat.toLocaleString()}</div>
                    
                    <div style="background: white; padding: 2rem; border-radius: 12px; border: 1px solid var(--border); margin-bottom: 2rem;">
                        <h3 style="margin-bottom: 1rem;">Ürün Açıklaması</h3>
                        <p style="color: var(--text-muted); line-height: 1.8;">${product.aciklama}</p>
                    </div>

                    <div style="display: flex; gap: 1rem; align-items: center;">
                        <button class="btn-checkout" style="flex: 1; margin: 0;" onclick="addToCart(${product.id})">Sepete Ekle</button>
                        <div style="font-size: 0.9rem; color: var(--success); font-weight: 700;">✓ Stokta Var (${product.stok} adet)</div>
                    </div>
                </div>
            </div>
        `;
    }
}

// ADMIN VIEWS
async function renderAdminDashboard() {
    if (state.user?.rol !== 'Admin') {
        router.navigate('/');
        return;
    }

    const main = document.getElementById('main-view');
    main.innerHTML = `
        <div class="container" style="padding: 3rem 0;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                <h1>Yönetim Paneli</h1>
                <button class="btn-checkout" style="width: auto; margin: 0;" onclick="router.navigate('/admin/urun/ekle')">+ Yeni Ürün Ekle</button>
            </div>
            <div style="background: white; border-radius: 12px; box-shadow: var(--shadow); overflow: hidden; border: 1px solid var(--border);">
                <table style="width: 100%; border-collapse: collapse; text-align: left;">
                    <thead style="background: #f8f8f8;">
                        <tr>
                            <th style="padding: 1.2rem; border-bottom: 2px solid var(--border);">Görsel</th>
                            <th style="padding: 1.2rem; border-bottom: 2px solid var(--border);">Ürün Adı</th>
                            <th style="padding: 1.2rem; border-bottom: 2px solid var(--border);">Kategori</th>
                            <th style="padding: 1.2rem; border-bottom: 2px solid var(--border);">Fiyat</th>
                            <th style="padding: 1.2rem; border-bottom: 2px solid var(--border);">Stok</th>
                            <th style="padding: 1.2rem; border-bottom: 2px solid var(--border);">İşlemler</th>
                        </tr>
                    </thead>
                    <tbody id="admin-product-list">
                        <tr><td colspan="6" style="padding: 2rem; text-align: center;">Yükleniyor...</td></tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;

    const products = await apiFetch('/urunler');
    if (products) {
        const tbody = document.getElementById('admin-product-list');
        tbody.innerHTML = products.map(p => `
            <tr>
                <td style="padding: 1rem; border-bottom: 1px solid var(--border);">
                    <img src="${p.resimUrl}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 6px;">
                </td>
                <td style="padding: 1rem; border-bottom: 1px solid var(--border); font-weight: 600;">${p.ad}</td>
                <td style="padding: 1rem; border-bottom: 1px solid var(--border);">${p.kategoriAd}</td>
                <td style="padding: 1rem; border-bottom: 1px solid var(--border); color: var(--primary); font-weight: 700;">₺${p.fiyat.toLocaleString()}</td>
                <td style="padding: 1rem; border-bottom: 1px solid var(--border);">${p.stok}</td>
                <td style="padding: 1rem; border-bottom: 1px solid var(--border);">
                    <button class="btn" style="color: var(--primary); border: 1px solid var(--primary); padding: 0.3rem 0.6rem; border-radius: 4px; cursor: pointer; margin-right: 0.5rem;" onclick="router.navigate('/admin/urun/duzenle/${p.id}')">Düzenle</button>
                    <button class="btn" style="color: #e74c3c; border: 1px solid #e74c3c; padding: 0.3rem 0.6rem; border-radius: 4px; cursor: pointer;" onclick="handleDeleteProduct(${p.id})">Sil</button>
                </td>
            </tr>
        `).join('');
    }
}

async function renderAdminProductForm(id = null) {
    const main = document.getElementById('main-view');
    let product = { ad: '', aciklama: '', fiyat: '', stok: '', resimUrl: '', kategoriId: '' };
    
    if (id) {
        const fetched = await apiFetch(`/urunler/${id}`);
        if (fetched) product = fetched;
    }

    const categories = await apiFetch('/kategoriler');

    main.innerHTML = `
        <div class="auth-container" style="max-width: 600px;">
            <h2>${id ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}</h2>
            <form onsubmit="handleProductSubmit(event, ${id})">
                <div class="form-group">
                    <label>Ürün Adı</label>
                    <input type="text" id="p-ad" value="${product.ad}" required>
                </div>
                <div class="form-group">
                    <label>Kategori</label>
                    <select id="p-kategori" style="width: 100%; padding: 0.8rem; border: 1px solid var(--border); border-radius: 6px;" required>
                        ${categories?.map(c => `<option value="${c.id}" ${product.kategoriId == c.id ? 'selected' : ''}>${c.ad}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Fiyat (₺)</label>
                    <input type="number" step="0.01" id="p-fiyat" value="${product.fiyat}" required>
                </div>
                <div class="form-group">
                    <label>Stok</label>
                    <input type="number" id="p-stok" value="${product.stok}" required>
                </div>
                <div class="form-group">
                    <label>Resim URL</label>
                    <input type="text" id="p-resim" value="${product.resimUrl}" required>
                </div>
                <div class="form-group">
                    <label>Açıklama</label>
                    <textarea id="p-aciklama" style="width: 100%; padding: 0.8rem; border: 1px solid var(--border); border-radius: 6px; height: 100px;" required>${product.aciklama}</textarea>
                </div>
                <div style="display: flex; gap: 1rem;">
                    <button type="submit" class="btn-checkout" style="margin: 0;">${id ? 'Güncelle' : 'Kaydet'}</button>
                    <button type="button" class="btn" style="padding: 0 2rem; border: 1px solid var(--border); border-radius: 6px;" onclick="router.navigate('/admin')">İptal</button>
                </div>
            </form>
        </div>
    `;
}

async function handleProductSubmit(e, id) {
    e.preventDefault();
    const data = {
        ad: document.getElementById('p-ad').value,
        kategoriId: parseInt(document.getElementById('p-kategori').value),
        fiyat: parseFloat(document.getElementById('p-fiyat').value),
        stok: parseInt(document.getElementById('p-stok').value),
        resimUrl: document.getElementById('p-resim').value,
        aciklama: document.getElementById('p-aciklama').value
    };

    const res = await apiFetch(id ? `/urunler/${id}` : '/urunler', {
        method: id ? 'PUT' : 'POST',
        body: JSON.stringify(data)
    });

    if (res) {
        showToast(id ? 'Ürün güncellendi.' : 'Yeni ürün eklendi.');
        router.navigate('/admin');
    }
}

async function handleDeleteProduct(id) {
    if (confirm('Bu ürünü silmek istediğinize emin misiniz?')) {
        const res = await apiFetch(`/urunler/${id}`, { method: 'DELETE' });
        if (res) {
            showToast('Ürün silindi.');
            renderAdminDashboard();
        }
    }
}

// OTHER FUNCTIONS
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
                <button type="submit" class="btn-checkout" style="margin: 0;">Giriş</button>
                <p style="margin-top: 1rem; text-align: center; font-size: 0.9rem;">
                    Hesabınız yok mu? <a href="javascript:void(0)" onclick="router.navigate('/kayit')" style="color: var(--primary)">Kayıt Ol</a>
                </p>
            </form>
        </div>
    `;
}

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
                <button type="submit" class="btn-checkout" style="margin: 0;">Hesap Oluştur</button>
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
    main.innerHTML = `
        <div class="cart-page container">
            <h2 style="margin: 2rem 0;">Sepetim</h2>
            <div id="cart-content" class="cart-layout" style="display: grid; grid-template-columns: 1fr 350px; gap: 2rem;">
                <div id="cart-items-list" class="loader">Yükleniyor...</div>
                <aside id="cart-summary" class="sidebar" style="display: none;">
                    <h3 style="margin-bottom: 1.5rem;">Sipariş Özeti</h3>
                    <div class="summary-details">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.8rem;">
                            <span>Ürünün Toplamı</span>
                            <span id="summary-subtotal" style="font-weight: 600;">₺0</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.8rem;">
                            <span>Kargo Toplam</span>
                            <span style="font-weight: 600;">₺29.99</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--border); font-size: 1.2rem; font-weight: 900; color: var(--primary);">
                            <span>Toplam</span>
                            <span id="summary-total">₺0</span>
                        </div>
                    </div>
                    <button class="btn-checkout" onclick="handleCheckout()">Siparişi Tamamla</button>
                </aside>
            </div>
        </div>
    `;

    const cart = await apiFetch('/sepet');
    const itemsList = document.getElementById('cart-items-list');
    const summary = document.getElementById('cart-summary');

    if (cart && cart.kalemler && cart.kalemler.length > 0) {
        summary.style.display = 'block';
        itemsList.innerHTML = cart.kalemler.map(item => `
            <div class="cart-item-card" style="background: white; padding: 1.5rem; border-radius: 12px; border: 1px solid var(--border); display: flex; gap: 1.5rem; margin-bottom: 1rem; align-items: center; box-shadow: var(--shadow);">
                <img src="${item.resimUrl}" style="width: 90px; height: 110px; object-fit: cover; border-radius: 8px;">
                <div style="flex: 1;">
                    <h4 style="margin: 0; font-size: 1.1rem;">${item.urunAd}</h4>
                    <p style="color: var(--text-muted); font-size: 0.9rem; margin: 0.5rem 0;">Adet: ${item.adet}</p>
                    <p style="font-weight: 800; color: var(--primary); font-size: 1.1rem; margin: 0;">₺${(item.fiyat * item.adet).toLocaleString()}</p>
                </div>
                <button class="btn" style="color: #e74c3c; border: 1px solid #e74c3c; background: transparent; padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer;" onclick="removeFromCart(${item.urunId})">Kaldır</button>
            </div>
        `).join('');

        const subtotal = cart.kalemler.reduce((acc, item) => acc + (item.fiyat * item.adet), 0);
        document.getElementById('summary-subtotal').innerText = `₺${subtotal.toLocaleString()}`;
        document.getElementById('summary-total').innerText = `₺${(subtotal + 29.99).toLocaleString()}`;
    } else {
        itemsList.innerHTML = `
            <div style="text-align: center; padding: 3rem; background: white; border-radius: 12px; border: 1px solid var(--border);">
                <p style="font-size: 1.2rem; color: var(--text-muted);">Sepetiniz şu an boş.</p>
                <button class="btn-checkout" style="width: auto; padding: 0.8rem 2rem; margin-top: 1rem;" onclick="router.navigate('/')">Alışverişe Başla</button>
            </div>
        `;
        summary.style.display = 'none';
    }
}

async function removeFromCart(urunId) {
    const res = await apiFetch(`/sepet/sil/${urunId}`, { method: 'DELETE' });
    if (res) {
        showToast('Ürün sepetten çıkarıldı.');
        renderCart();
        updateCartCount();
    }
}

async function handleCheckout() {
    const res = await apiFetch('/siparisler/tamamla', { method: 'POST' });
    if (res && res.orderId) {
        showToast('Siparişiniz başarıyla oluşturuldu! Teşekkür ederiz.');
        router.navigate('/');
        updateCartCount();
    }
}

function logout() {
    state.token = null;
    state.user = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    updateAuthLinks();
    router.navigate('/giris');
}

function updateAuthLinks() {
    const div = document.getElementById('auth-links');
    if (state.token) {
        let adminLink = '';
        if (state.user.rol === 'Admin') {
            adminLink = `<a href="javascript:void(0)" onclick="router.navigate('/admin')" style="color: var(--primary); margin-right: 1rem;">Yönetim Paneli</a>`;
        }
        div.innerHTML = `
            ${adminLink}
            <span style="font-size: 0.85rem; color: var(--text-muted); margin-right: 0.5rem;">${state.user.email}</span>
            <a href="javascript:void(0)" onclick="logout()">Çıkış Yap</a>
        `;
    } else {
        div.innerHTML = `<a href="javascript:void(0)" onclick="router.navigate('/giris')">Giriş Yap</a>`;
    }
}

function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.innerText = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}
