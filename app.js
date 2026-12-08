// telegram.org yuklanmasa (sekin tarmoq, bloklangan) sayt baribir ishlashi uchun zaxira obyekt
const tg = (window.Telegram && window.Telegram.WebApp) || {
    initDataUnsafe: {}, ready() {}, expand() {}, sendData() {},
    showAlert(m) { try { alert(m); } catch (e) {} },
    BackButton: { show() {}, hide() {}, onClick() {}, offClick() {} }
};
try { tg.ready(); tg.expand(); } catch (e) {}

const API_URL = "https://maximarketbot-production.up.railway.app";

const PLACEHOLDER_PIXEL = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

const isTelegram = !!(tg.initDataUnsafe && tg.initDataUnsafe.user);

const CATEGORIES = [
    { id: "elektronika", name: "Elektronika" },
    { id: "kiyim", name: "Kiyim" },
    { id: "poyabzallar", name: "Poyabzallar" },
    { id: "aksessuarlar", name: "Aksessuarlar" },
    { id: "parfyumeriya", name: "Parfyumeriya" },
    { id: "gozallik", name: "Go'zallik" },
    { id: "maishiy", name: "Maishiy texnika" },
    { id: "salomatlik", name: "Salomatlik" },
    { id: "bolalar", name: "Bolalar" },
    { id: "sport", name: "Sport" },
    { id: "kitoblar", name: "Kitoblar" },
    { id: "avto", name: "Avto" },
    { id: "uy", name: "Uy uchun" },
    { id: "sovga", name: "Sovg'alar" },
    { id: "boshqa", name: "Boshqa" }
];

const COLORS = [
    { id: "qora", name: "Qora", hex: "#000000" },
    { id: "oq", name: "Oq", hex: "#ffffff" },
    { id: "qizil", name: "Qizil", hex: "#e53935" },
    { id: "kok", name: "Ko'k", hex: "#1565c0" },
    { id: "yashil", name: "Yashil", hex: "#2e7d32" },
    { id: "sariq", name: "Sariq", hex: "#fbc02d" },
    { id: "pushti", name: "Pushti", hex: "#ec407a" },
    { id: "binafsha", name: "Binafsha", hex: "#8e24aa" },
    { id: "kulrang", name: "Kulrang", hex: "#757575" },
    { id: "jigarrang", name: "Jigarrang", hex: "#6d4c41" },
    { id: "toq-sariq", name: "To'q sariq", hex: "#f57c00" },
    { id: "oltin", name: "Oltin", hex: "#ffd700" },
    { id: "kumush", name: "Kumush", hex: "#c0c0c0" },
    { id: "moviy", name: "Moviy", hex: "#29b6f6" },
    { id: "yashil-och", name: "Och yashil", hex: "#66bb6a" },
    { id: "chegirma-1", name: "Marjon", hex: "#ff7043" }
];

const banners = [
    { image: "media/banner-qish1.webp" },
    { image: "media/banner-qish2.webp" },
    { image: "https://i.ibb.co/SCt3rvf/file-00000000bccc821081db3f3c75491931.png" },
    { image: "https://i.ibb.co/QVPj1Pn/file-0000000009a0820da87ac5c4a57dbabb.png" },
    { image: "https://i.ibb.co/5NgCbCt/file-00000000a72081f79b62cc44f1e32790.png" },
    { image: "https://i.ibb.co/TD1HzzkN/file-00000000f36481fabf1dac154c72871d.png" },
    { image: "https://i.ibb.co/HTZSXLGS/file-00000000d9a882469c4566009ff02551.png" },
    { image: "https://i.ibb.co/Dg1VsRWw/file-0000000040c481f4bef55e37debd0805.png" },
    { image: "https://i.ibb.co/v4RV71wR/file-0000000030208246b19018466ca29709.png" }
];

let currentBannerIndex = 0;
let bannerInterval = null;
const BANNER_DELAY = 12000;

let products = [];
let filteredProducts = [];
let currentProduct = null;
let currentImageIndex = 0;
let countdownInterval = null;
let activeCategory = "all";
let shuffleTimer = null;

const FIRST_HORIZONTAL = 10;
const INITIAL_GRID_ROWS = 10;
const LOAD_MORE_ROWS = 5;
const GRID_COLS = 2;
const BIG_CARD_EVERY = 8;

let gridRowsShown = INITIAL_GRID_ROWS;
let orderOpenedAt = 0;
const MAX_FEED_ITEMS = 400; // cheksiz lenta DOM'ni to'ldirib yubormasligi uchun chegara

let featuredProducts = [];
const FEATURED_COUNT = 10;

let selectedSize = null;
let selectedColor = null;
let activeModal = null;
let imageObserver = null;

let swipeStartX = 0;
let swipeStartY = 0;
let swipeActive = false;

let autoScrollInterval = null;
let autoScrollPaused = false;
let autoLoadObserver = null;


// ==================== SCREENSHOT HIMOYASI ====================
document.addEventListener('contextmenu', function(e) { e.preventDefault(); return false; });
document.addEventListener('dragstart', function(e) { e.preventDefault(); return false; });
document.addEventListener('keydown', function(e) {
    if ((e.ctrlKey || e.metaKey) && ['s','S','p','P','u','U'].indexOf(e.key) !== -1) {
        e.preventDefault(); return false;
    }
    if (e.key === 'PrintScreen') {
        e.preventDefault();
        try { navigator.clipboard.writeText(''); } catch (err) {}
        return false;
    }
});
document.addEventListener('visibilitychange', function() {
    if (document.hidden) document.body.classList.add('privacy-blur');
    else setTimeout(() => document.body.classList.remove('privacy-blur'), 250);
});


// ==================== SWIPE ====================
function initModalSwipe() {
    const wrap = document.getElementById('modal-img-wrap');
    if (!wrap) return;

    wrap.addEventListener('touchstart', function(e) {
        if (e.touches.length !== 1) return;
        swipeStartX = e.touches[0].clientX;
        swipeStartY = e.touches[0].clientY;
        swipeActive = true;
    }, { passive: true });

    wrap.addEventListener('touchmove', function(e) {
        if (!swipeActive || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - swipeStartX;
        const dy = e.touches[0].clientY - swipeStartY;
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
            const img = document.getElementById('modal-image');
            if (img) { img.style.transform = `translateX(${dx * 0.4}px)`; img.style.transition = 'none'; }
        }
    }, { passive: true });

    wrap.addEventListener('touchend', function(e) {
        if (!swipeActive) return;
        swipeActive = false;
        const img = document.getElementById('modal-image');
        if (img) { img.style.transform = ''; img.style.transition = 'opacity 0.3s, transform 0.3s'; }
        if (!e.changedTouches || e.changedTouches.length === 0) return;
        const endX = e.changedTouches[0].clientX;
        const endY = e.changedTouches[0].clientY;
        const dx = swipeStartX - endX;
        const dy = swipeStartY - endY;
        if (Math.abs(dx) > 50 && Math.abs(dy) < 80) {
            if (dx > 0) slideImage(1); else slideImage(-1);
        }
    }, { passive: true });
}


// ==================== YASHIL HOSHIYA ====================
// Mavsumiy chegirmalar: qish va Yangi yilga mos, chegirmali mahsulotlar (yozgilari chiqmaydi)
const SEASON_WORDS = ['yangi yil', 'qorbobo', 'archa', 'proyektor', 'planetarium', 'girlyanda', 'sovg', 'ayiqcha', "o'yinchoq", 'o‘yinchoq', 'chodir', 'termo', 'isitgich', 'qish', 'issiq'];
const SUMMER_WORDS = ['ventilyator', 'sovutgich', 'konditsioner', 'yozgi', 'plyaj', 'shlang'];
function isSeasonal(p) {
    const t = (p.title || '').toLowerCase();
    if (SUMMER_WORDS.some(w => t.includes(w))) return false;
    const cats = p.categories || [];
    if (cats.includes('sovga') || cats.includes('bolalar')) return true;
    return SEASON_WORDS.some(w => t.includes(w));
}
function pickFeaturedProducts() {
    if (products.length === 0) { featuredProducts = []; return; }
    const hasDisc = p => p.price > 0 && p.discount_price > 0 && p.discount_price < p.price;
    const pct = p => 1 - p.discount_price / p.price;
    const season = products.filter(p => hasDisc(p) && isSeasonal(p)).sort(() => Math.random() - 0.5);
    let pool = season;
    if (pool.length < FEATURED_COUNT) {
        const rest = products.filter(p => hasDisc(p) && !isSeasonal(p) && !SUMMER_WORDS.some(w => (p.title || '').toLowerCase().includes(w)))
            .sort((x, y) => pct(y) - pct(x));
        pool = pool.concat(rest);
    }
    featuredProducts = pool.slice(0, Math.min(FEATURED_COUNT, pool.length));
}


// ==================== AUTO-SCROLL ====================
function startAutoScroll() {
    const container = document.querySelector('.featured-section .products-horizontal');
    if (!container || container.children.length < 3) return;

    if (autoScrollInterval) clearInterval(autoScrollInterval);

    container.addEventListener('touchstart', () => { autoScrollPaused = true; }, { passive: true });
    container.addEventListener('touchend', () => { setTimeout(() => { autoScrollPaused = false; }, 3000); }, { passive: true });
    container.addEventListener('scroll', () => { autoScrollPaused = true; setTimeout(() => { autoScrollPaused = false; }, 3000); }, { passive: true });

    autoScrollInterval = setInterval(() => {
        if (autoScrollPaused || !container) return;
        const maxScroll = container.scrollWidth - container.clientWidth;
        if (maxScroll <= 0) return;
        const currentScroll = container.scrollLeft;
        const step = container.clientWidth * 0.6;
        if (currentScroll >= maxScroll - 10) {
            container.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
            container.scrollTo({ left: currentScroll + step, behavior: 'smooth' });
        }
    }, 3500);
}


// ==================== AUTO-LOAD ====================
function setupAutoLoadMore() {
    if (autoLoadObserver) autoLoadObserver.disconnect();
    if (!('IntersectionObserver' in window)) return;

    const checkAndObserve = () => {
        const loadMoreBtn = document.querySelector('.load-more-btn');
        if (loadMoreBtn) {
            autoLoadObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) loadMoreProducts();
                });
            }, { rootMargin: '200px 0px', threshold: 0.01 });
            autoLoadObserver.observe(loadMoreBtn);
        }
    };
    setTimeout(checkAndObserve, 500);
}


// ==================== IMAGE OBSERVER ====================
function initImageObserver() {
    if (!('IntersectionObserver' in window)) {
        document.querySelectorAll('img[data-src]').forEach(img => {
            img.src = img.getAttribute('data-src');
            img.removeAttribute('data-src');
            img.classList.add('loaded');
        });
        return;
    }

    if (imageObserver) imageObserver.disconnect();

    imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                const realSrc = img.getAttribute('data-src');
                if (realSrc) {
                    const loader = new Image();
                    loader.onload = () => {
                        img.src = realSrc;
                        img.removeAttribute('data-src');
                        img.classList.add('loaded');
                    };
                    loader.onerror = () => {
                        const fb = img.getAttribute('data-fallback');
                        img.removeAttribute('data-src');
                        img.removeAttribute('data-fallback');
                        if (fb && fb !== realSrc) img.src = fb;
                        img.classList.add('loaded');
                    };
                    loader.src = realSrc;
                }
                imageObserver.unobserve(img);
            }
        });
    }, { rootMargin: '300px 0px', threshold: 0.01 });

    document.querySelectorAll('img[data-src]').forEach(img => imageObserver.observe(img));
}


// ==================== BACK BUTTON ====================
function enableTelegramBackButton(handler) {
    if (tg.BackButton && typeof tg.BackButton.show === 'function') {
        try { tg.BackButton.show(); tg.BackButton.onClick(handler); } catch (e) {}
    }
}
function disableTelegramBackButton() {
    if (tg.BackButton && typeof tg.BackButton.hide === 'function') {
        try { tg.BackButton.offClick(); tg.BackButton.hide(); } catch (e) {}
    }
}


// ==================== BANNER ====================
function initBanner() {
    updateBanner();
    const dotsEl = document.getElementById('banner-dots');
    dotsEl.innerHTML = banners.map((_, i) =>
        `<span class="${i === 0 ? 'active' : ''}" data-act="banner-go" data-v="${i}"></span>`
    ).join('');
    startBannerAutoSlide();
    initBannerSwipe();
}
// Qo'l bilan surish: chapga surilsa keyingisi, o'ngga surilsa oldingisi (vertikal aylantirish xalaqit bermaydi)
function initBannerSwipe() {
    const el = document.getElementById('banner-carousel');
    if (!el || el.dataset.swipe) return;
    el.dataset.swipe = '1';
    let sx = 0, sy = 0, down = false;
    el.addEventListener('pointerdown', (e) => { down = true; sx = e.clientX; sy = e.clientY; });
    el.addEventListener('pointercancel', () => { down = false; });
    el.addEventListener('pointerup', (e) => {
        if (!down) return;
        down = false;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) slideBanner(dx < 0 ? 1 : -1);
    });
}
function startBannerAutoSlide() {
    if (bannerInterval) clearInterval(bannerInterval);
    bannerInterval = setInterval(() => slideBanner(1), BANNER_DELAY);
}
function slideBanner(dir) {
    currentBannerIndex = (currentBannerIndex + dir + banners.length) % banners.length;
    updateBanner();
    startBannerAutoSlide();
}
function goToBanner(index) {
    currentBannerIndex = index;
    updateBanner();
    startBannerAutoSlide();
}
function updateBanner() {
    const banner = banners[currentBannerIndex];
    const slide = document.getElementById('banner-slide');
    slide.style.opacity = '0';
    setTimeout(() => {
        if (banner.image) {
            const img = new Image();
            img.onload = () => {
                slide.style.background = `url("${banner.image}") center/cover no-repeat`;
                slide.innerHTML = '';
                slide.style.opacity = '1';
            };
            img.onerror = () => {
                slide.style.background = 'linear-gradient(135deg, #1565c0, #42a5f5)';
                slide.innerHTML = '';
                slide.style.opacity = '1';
            };
            img.src = banner.image;
        } else {
            slide.style.background = banner.bg;
            slide.innerHTML = `
                <div class="banner-emoji">${banner.emoji}</div>
                <div class="banner-title">${banner.title}</div>
                <div class="banner-subtitle">${banner.subtitle}</div>
            `;
            slide.style.opacity = '1';
        }
    }, 200);
    document.querySelectorAll('#banner-dots span').forEach((dot, i) => {
        dot.classList.toggle('active', i === currentBannerIndex);
    });
}



function escapeHtml(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
// Mahsulot nomi tanlangan tilda (bazada title_ru/title_en bo'lsa), bo'lmasa o'zbekcha
function noEmoji(t) {
    return String(t).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu, '').replace(/\s{2,}/g, ' ').trim();
}
function ptitle(p) {
    const l = window.MMLang && window.MMLang.lang;
    return noEmoji(unent((p && l && l !== 'uz' && p['title_' + l]) || (p && p.title) || ''));
}
// Tavsif tanlangan tilda; serverda HTML-escape qilingan bo'ladi, formatDescription baribir o'zi ham escape qiladi
function pdesc(p) {
    const l = window.MMLang && window.MMLang.lang;
    return (p && l && l !== 'uz' && p['description_' + l]) || (p && p.description) || '';
}
// Bazadagi ba'zi nomlarda &#x27; kabi HTML belgilar saqlangan: oddiy matnga qaytariladi (keyin escapeHtml)
function unent(s) {
    let v = String(s);
    for (let i = 0; i < 2; i++) v = v.replace(/&(amp|lt|gt|quot|#39|#x27);/g, (m, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", '#x27': "'" }[e]));
    return v;
}

// ==================== KATEGORIYALAR ====================
// Kategoriya rasmlari: media/kategoriya/kat-<id>.webp (nom rasmning o'zida yozilgan)
function renderCategories() {
    const scroll = document.getElementById('categories-scroll');
    const nyCats = (window.MMNY && window.MMNY.categories) || [];
    const list = [{ id: 'all', name: 'Barchasi' }].concat(nyCats, CATEGORIES);
    scroll.innerHTML = list.map(cat => `<button class="category-btn cat-img${/^ny/.test(cat.id) ? ' ny-cat' : ''} ${activeCategory === cat.id ? 'active' : ''}" data-act="category" data-v="${cat.id}" aria-label="${escapeHtml(cat.name)}">
        <img src="media/kategoriya/kat-${cat.id}.webp" alt="${escapeHtml(cat.name)}" width="76" height="91" loading="lazy" decoding="async">
    </button>`).join('');
}
function setCategory(catId) {
    activeCategory = catId;
    resetLoadMore();
    renderCategories();
    filterProducts();
}


// ==================== QIDIRUV ====================
function filterProducts() {
    const query = document.getElementById('search-input').value.trim().toLowerCase();
    const clearBtn = document.getElementById('search-clear');
    filteredProducts = products.filter(p => {
        const matchesSearch = !query ||
            (p.title || '').toLowerCase().includes(query) ||
            ptitle(p).toLowerCase().includes(query) ||
            (p.description || '').toLowerCase().includes(query) ||
            pdesc(p).toLowerCase().includes(query);
        const nyTest = window.MMNY && window.MMNY.categoryTest(activeCategory);
        const matchesCategory = activeCategory === 'all' || (activeCategory === 'favs' ? isFav(p.id) :
            (nyTest ? nyTest(p) : (p.categories && p.categories.includes(activeCategory))));
        return matchesSearch && matchesCategory;
    });
    clearBtn.style.display = query ? 'flex' : 'none';
    resetLoadMore();
    shuffleProducts();
    renderProducts();
}
function clearSearch() {
    document.getElementById('search-input').value = '';
    filterProducts();
}


// ==================== SHUFFLE ====================
const SHUFFLE_INTERVAL = 25 * 60 * 1000;
function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}
function shuffleProducts() {
    const lastShuffle = localStorage.getItem('lastShuffle');
    const now = Date.now();
    if (!lastShuffle || now - parseInt(lastShuffle) > SHUFFLE_INTERVAL) {
        shuffleArray(filteredProducts);
        localStorage.setItem('lastShuffle', now.toString());
    }
}
function startAutoShuffle() {
    if (shuffleTimer) clearInterval(shuffleTimer);
    shuffleTimer = setInterval(() => {
        const lastShuffle = localStorage.getItem('lastShuffle');
        const now = Date.now();
        if (!lastShuffle || now - parseInt(lastShuffle) > SHUFFLE_INTERVAL) {
            shuffleArray(products);
            filteredProducts = [...products];
            shuffleArray(filteredProducts);
            localStorage.setItem('lastShuffle', now.toString());
            pickFeaturedProducts();
            resetLoadMore();
            renderProducts();
        }
    }, 60 * 1000);
}


// ==================== MAHSULOTLAR ====================
async function loadProducts() {
    const container = document.getElementById('products-container');
    container.innerHTML = buildSkeleton(6);
    try {
        const response = await fetch(`${API_URL}/api/products`);
        const data = await response.json();
        products = data.products || [];
        filteredProducts = [...products];
        if (products.length === 0) {
            container.innerHTML = '<p class="loading">Hozircha mahsulotlar yo\'q</p>';
            return;
        }
        pickFeaturedProducts();
        shuffleProducts();
        resetLoadMore();
        renderProducts();
        loadTopIds();
        renderTodayDeal();
        openProductFromUrl();
    } catch (error) {
        container.innerHTML = '<p class="loading">Xatolik. Qayta urinib ko\'ring.</p>';
    }
}

// ==================== MAHSULOT HAVOLASI (reklama uchun) ====================
// maxi-market.uz/?p=<mahsulot id> havolasi shu mahsulot oynasini darrov ochadi.
// Id faqat 24 belgili hex bo'lsa va mahsulot ro'yxatda bo'lsa ishlaydi, aks holda oddiy bosh sahifa.
let deepLinkHandled = false;
function getDeepLinkProductId() {
    try {
        const id = new URLSearchParams(location.search).get('p');
        return id && /^[0-9a-fA-F]{24}$/.test(id) ? id : null;
    } catch (e) { return null; }
}
function openProductFromUrl() {
    if (deepLinkHandled) return;
    deepLinkHandled = true;
    const id = getDeepLinkProductId();
    if (!id || !products.some(p => String(p.id) === id)) return;
    openModal(id);
}
// ==================== / MAHSULOT HAVOLASI ====================

function buildSkeleton(count) {
    let html = '<div class="products-grid-skeleton">';
    for (let i = 0; i < count; i++) {
        html += `
            <div class="skeleton-card">
                <div class="skeleton-img"></div>
                <div class="skeleton-line"></div>
                <div class="skeleton-line short"></div>
                <div class="skeleton-btn"></div>
            </div>
        `;
    }
    html += '</div>';
    return html;
}

// Rasm ombori (2026-11-05): ImgBB rasmlari bizning server orqali (bucketdagi nusxa, siqilgan WebP).
// Server yoki nusxa ishlamasa brauzer asl ImgBB havolasiga o'tadi (data-fallback / onerror).
function getImageUrl(url, w) {
    if (!url) return "";
    if (/^https:\/\/i\.ibb\.co\//.test(url)) {
        return `${API_URL}/img?v=2&u=${encodeURIComponent(url)}` + (w ? `&w=${w}` : '');
    }
    if (url.startsWith('http')) return url;
    return `${API_URL}/api/image/${url}`;
}

function originalImageUrl(url) {
    if (!url) return "";
    return url.startsWith('http') ? url : `${API_URL}/api/image/${url}`;
}

function buildProductCard(p) {
    const discountPercent = p.price > 0 && p.discount_price > 0
        ? Math.round((1 - p.discount_price / p.price) * 100) : 0;
    const productId = String(p.id);
    const colorsHtml = (p.colors && p.colors.length > 0)
        ? '<div class="product-colors-mini">' + p.colors.slice(0, 5).map(cid => {
            const c = COLORS.find(x => x.id === cid);
            return c ? `<span style="background:${c.hex};" title="${c.name}"></span>` : '';
        }).join('') + '</div>'
        : '';

    const realImg = getImageUrl(p.images && p.images[0], 400);
    const fallbackImg = originalImageUrl(p.images && p.images[0]);

    return `
    <div class="product-card-h" data-id="${escapeHtml(productId)}">
        <div class="product-image-h">
            <div class="img-spinner"></div>
            <img
                src="${PLACEHOLDER_PIXEL}"
                data-src="${escapeHtml(realImg || '')}"
                data-fallback="${escapeHtml(fallbackImg || '')}"
                alt="${escapeHtml(ptitle(p).substring(0, 30))}"
                decoding="async"
                class="product-img"
            >
            ${discountPercent > 0 ? `<div class="discount-badge-h">-${discountPercent}%</div>` : ''}
            ${favBtn(productId)}
            ${window.MMNY && window.MMNY.isGift(p) ? '<div class="ny-gift-badge">Sovg\'aga zo\'r</div>' : ''}
        </div>
        <div class="product-title-h">${escapeHtml(ptitle(p).substring(0, 40))}</div>
        ${colorsHtml}
        <div class="product-price-h">
            ${p.price > p.discount_price ? `<span class="old-price-h">${p.price.toLocaleString()}</span>` : ''}
            <span class="new-price-h">${(p.discount_price || 0).toLocaleString()} so'm</span>
        </div>
        <button class="buy-btn-h" data-buy="${productId}">Sotib olish</button>
    </div>`;
}

function buildBigProductCard(p) {
    const discountPercent = p.price > 0 && p.discount_price > 0
        ? Math.round((1 - p.discount_price / p.price) * 100) : 0;
    const productId = String(p.id);
    const realImg = getImageUrl(p.images && p.images[0], 600);
    const fallbackImg = originalImageUrl(p.images && p.images[0]);
    const description = pdesc(p).substring(0, 150);

    return `
    <div class="big-product-card" data-id="${escapeHtml(productId)}">
        <div class="big-product-image">
            <div class="img-spinner"></div>
            <img
                src="${PLACEHOLDER_PIXEL}"
                data-src="${escapeHtml(realImg || '')}"
                data-fallback="${escapeHtml(fallbackImg || '')}"
                alt="${escapeHtml(ptitle(p).substring(0, 30))}"
                decoding="async"
                class="product-img"
            >
            ${discountPercent > 0 ? `<div class="discount-badge-h">-${discountPercent}%</div>` : ''}
            ${favBtn(productId)}
            ${window.MMNY && window.MMNY.isGift(p) ? '<div class="ny-gift-badge">Sovg\'aga zo\'r</div>' : ''}
        </div>
        <div class="big-product-body">
            <div class="big-product-title">${escapeHtml(ptitle(p))}</div>
            ${description ? `<div class="big-product-desc">${description}${pdesc(p).length > 150 ? '...' : ''}</div>` : ''}
            <div class="big-product-price-block">
                ${p.price > p.discount_price ? `<span class="big-old-price">${p.price.toLocaleString()} so'm</span>` : ''}
                <span class="big-new-price">${(p.discount_price || 0).toLocaleString()} so'm</span>
            </div>
            <button class="big-buy-btn" data-buy="${productId}">Sotib olish</button>
        </div>
    </div>`;
}


// ==================== BO'LIMLAR: ENG KO'P SOTILGANLAR, YANGI KELGANLAR, OXIRGI KO'RILGANLAR ====================
let activeTab = 'top';
let tabTouched = false;
let topIds = [];
const SEEN_KEY = 'mm_seen';
// Saralanganlar: faqat shu brauzerda (localStorage 'mm_favs'), shaxsiy ma'lumot emas
const FAV_KEY = 'mm_favs';
const HEART_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 6.9 4.5c2 0 3.6 1.1 5.1 3 1.5-1.9 3.1-3 5.1-3 3.5 0 5.5 3.5 4.2 6.8C19.5 15.9 12 20.5 12 20.5z"/></svg>';
function favIds() {
    try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]').filter(x => /^[0-9a-f]{24}$/.test(x)); } catch (e) { return []; }
}
function isFav(id) { return favIds().includes(String(id)); }
function favBtn(id) {
    const on = isFav(id);
    return `<button type="button" class="fav-btn${on ? ' on' : ''}" data-fav="${id}" aria-pressed="${on}" aria-label="Saralanganga qo'shish">${HEART_SVG}</button>`;
}
function updateFavBadge() {
    const n = favIds().length;
    document.querySelectorAll('[data-fav-count]').forEach(b => { b.textContent = n; });
}
function toggleFav(id) {
    id = String(id);
    let a = favIds();
    a = a.includes(id) ? a.filter(x => x !== id) : [id].concat(a).slice(0, 100);
    try { localStorage.setItem(FAV_KEY, JSON.stringify(a)); } catch (e) {}
    const on = a.includes(id);
    document.querySelectorAll('[data-fav="' + id + '"]').forEach(b => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    updateFavBadge();
    if (activeCategory === 'favs') filterProducts();
}
function showFavs() {
    setCategory(activeCategory === 'favs' ? 'all' : 'favs');
    document.querySelectorAll('.fav-head').forEach(b => b.classList.toggle('on', activeCategory === 'favs'));
    const c = document.getElementById('products-container');
    if (c) window.scrollTo({ top: Math.max(0, c.offsetTop - 140), behavior: 'smooth' });
}

// Bugungi chegirma: har kuni eng katta chegirmali mahsulotlardan biri (yarim tunda almashadi). Narx bazadagi haqiqiy narx.
let dealTimer = null;
function todayDeal() {
    const list = products.filter(p => p.price > 0 && p.discount_price > 0 && p.discount_price < p.price && (p.stock == null || p.stock > 0))
        .sort((x, y) => (x.discount_price / x.price) - (y.discount_price / y.price) || String(x.id).localeCompare(String(y.id)))
        .slice(0, 10);
    if (!list.length) return null;
    const d = new Date();
    const day = Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
    return list[day % list.length];
}
function renderTodayDeal() {
    const box = document.getElementById('today-deal');
    if (!box) return;
    const p = todayDeal();
    if (!p) { box.hidden = true; return; }
    const pct = Math.round((1 - p.discount_price / p.price) * 100);
    box.hidden = false;
    box.setAttribute('data-deal', String(p.id));
    box.innerHTML = `<span class="deal-ico"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path fill="currentColor" d="M13 2L4 14h6l-1 8 9-12h-6z"/></svg></span>
        <span class="deal-text"><span class="deal-title">Bugungi chegirma</span><span class="deal-sub">${escapeHtml(ptitle(p).substring(0, 34))} · -${pct}% · ${(p.discount_price || 0).toLocaleString()} so'm</span></span>
        <span class="deal-time" aria-label="Kun mahsuloti almashishigacha"><b data-dt="h">00</b><b data-dt="m">00</b><b data-dt="s">00</b></span>`;
    const tick = () => {
        const n = new Date(), end = new Date(n); end.setHours(24, 0, 0, 0);
        let s = Math.max(0, Math.floor((end - n) / 1000));
        if (s === 0) { renderTodayDeal(); return; }
        const v = { h: Math.floor(s / 3600), m: Math.floor(s / 60) % 60, s: s % 60 };
        Object.keys(v).forEach(k => { const el = box.querySelector('[data-dt="' + k + '"]'); if (el) el.textContent = String(v[k]).padStart(2, '0'); });
    };
    tick();
    if (dealTimer) clearInterval(dealTimer);
    dealTimer = setInterval(tick, 1000);
}

const TABS = [['top', "Eng ko'p sotilganlar"], ['new', 'Yangi kelganlar']];
function seenIds() {
    try { return JSON.parse(localStorage.getItem(SEEN_KEY) || '[]').filter(x => /^[0-9a-f]{24}$/.test(x)); } catch (e) { return []; }
}
function rememberSeen(id) {
    try {
        const a = seenIds().filter(x => x !== String(id));
        a.unshift(String(id));
        localStorage.setItem(SEEN_KEY, JSON.stringify(a.slice(0, 12)));
    } catch (e) {}
}
async function loadTopIds() {
    try {
        const r = await fetch(`${API_URL}/api/top_products`);
        const d = await r.json();
        topIds = (d.items || []).map(x => String(x.id));
    } catch (e) { topIds = []; }
    if (!tabTouched && topIds.length) activeTab = 'top';
    refreshTabs();
}
function tabProducts(tab) {
    const byId = id => products.find(p => String(p.id) === id);
    if (tab === 'top') return topIds.map(byId).filter(Boolean).slice(0, 10);
    if (tab === 'new') return [...products].sort((a, b) => (String(b.id) < String(a.id) ? -1 : 1)).slice(0, 10);
    if (tab === 'seen') return seenIds().map(byId).filter(Boolean).slice(0, 10);
    return [];
}
const MORE_ARROW = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>';
function moreBtn(act, v, label, active) {
    return `<button type="button" class="more-btn ${active ? 'active' : ''}" data-act="${act}" data-v="${v}" aria-label="${label}">Batafsil ko'rish ${MORE_ARROW}</button>`;
}
function buildTabsSection() {
    if (!isLoopingFeed()) return '';
    const avail = TABS.filter(t => tabProducts(t[0]).length);
    if (!avail.length) return '';
    if (!avail.some(t => t[0] === activeTab)) activeTab = avail[0][0];
    const bar = avail.map(t => t[0] === 'seen'
        ? `<button type="button" class="tab-btn ${t[0] === activeTab ? 'active' : ''}" data-act="tab" data-v="${t[0]}">${t[1]}</button>`
        : `<div class="card-col"><button type="button" class="tab-card ${t[0] === activeTab ? 'active' : ''}" data-act="tab" data-v="${t[0]}" aria-label="${t[1]}"><img src="media/tab-${t[0]}.webp" alt="${t[1]}" width="900" height="411" decoding="async"></button>${moreBtn('tab', t[0], t[1], t[0] === activeTab)}</div>`).join('');
    const cards = tabProducts(activeTab).map(buildProductCard).join('');
    return `<div class="tabs-section box-frame box-tabs" id="tabs-section"><div class="tabs-bar">${bar}</div><div class="products-horizontal tabs-row">${cards}</div></div>`;
}
// Oxirgi ko'rilganlar: alohida ramka, Mavsumiy chegirmalar ostida
function buildSeenSection() {
    if (!isLoopingFeed()) return '<div id="seen-section" hidden></div>';
    const list = tabProducts('seen');
    if (!list.length) return '<div id="seen-section" hidden></div>';
    return `<div class="box-frame box-seen" id="seen-section"><img class="seen-banner" src="media/tab-seen.webp" alt="Oxirgi ko'rilganlar" width="900" height="409" loading="lazy" decoding="async"><div class="products-horizontal">${list.map(buildProductCard).join('')}</div></div>`;
}
function refreshSeen() {
    const el = document.getElementById('seen-section');
    if (!el) return;
    el.outerHTML = buildSeenSection();
    attachAllListeners();
    initImageObserver();
}
function refreshTabs() {
    const el = document.getElementById('tabs-section');
    if (!el) return;
    el.outerHTML = buildTabsSection();
    attachAllListeners();
    initImageObserver();
}
function setTab(t) {
    tabTouched = true;
    activeTab = t;
    refreshTabs();
}
function buildWhySection() {
    if (!isLoopingFeed()) return '';
    const alts = ["Qo'lingizga olgach to'laysiz", "Butun O'zbekiston bo'ylab yetkazamiz", 'Yetkazish 1–4 kunda', 'Savollaringizga javob beramiz', 'Har kuni yangi chegirma'];
    const slides = alts.map((a, i) => `<div class="mavsum-slide nega-slide"><img src="media/nega-${i + 1}.webp" alt="${a}" width="900" height="391" loading="lazy" decoding="async"></div>`).join('');
    const dots = alts.map((_, i) => `<span class="${i === 0 ? 'active' : ''}"></span>`).join('');
    return `<div class="why-section"><div class="featured-header"><span class="featured-title">Nega MaxiMarket?</span></div><div class="mavsum-wrap nega-wrap"><div class="mavsum-track" id="nega-track">${slides}</div><div class="mavsum-dots" id="nega-dots">${dots}</div></div></div>`
}

// Promo rasmlar ("Nega MaxiMarket?" ostida): bosilganda tagida mos mahsulotlar
const PROMOS = [['70', "70% gacha chegirma"], ['maishiy', 'Maishiy texnikalarga chegirma']];
let activePromo = '';
function promoPct(p) { return p.price > 0 && p.discount_price > 0 && p.discount_price < p.price ? Math.round((1 - p.discount_price / p.price) * 100) : 0; }
function promoProducts(k) {
    const inStock = p => p.stock == null || p.stock > 0;
    if (k === '70') return products.filter(p => inStock(p) && promoPct(p) > 0 && promoPct(p) <= 70).sort((a, b) => promoPct(b) - promoPct(a)).slice(0, 20);
    if (k === 'maishiy') return products.filter(p => inStock(p) && p.categories && p.categories.includes('maishiy')).sort((a, b) => promoPct(b) - promoPct(a)).slice(0, 20);
    return [];
}
function buildPromoSection() {
    if (!isLoopingFeed()) return '';
    const avail = PROMOS.filter(t => promoProducts(t[0]).length);
    if (!avail.length) return '';
    const bar = avail.map(t => `<div class="card-col"><button type="button" class="promo-card ${t[0] === activePromo ? 'active' : ''}" data-act="promo" data-v="${t[0]}" aria-label="${t[1]}" aria-expanded="${t[0] === activePromo}">${['', '-2', '-3'].map((x, i) => `<img class="${i ? '' : 'on'}" src="media/promo-${t[0]}${x}.webp" alt="${i ? '' : t[1]}" width="500" height="322" loading="lazy" decoding="async">`).join('')}</button>${moreBtn('promo', t[0], t[1], t[0] === activePromo)}</div>`).join('');
    const cards = activePromo ? promoProducts(activePromo).map(buildProductCard).join('') : '';
    return `<div class="promo-section box-frame box-promo" id="promo-section"><div class="promo-bar">${bar}</div>${cards ? `<div class="products-horizontal promo-row">${cards}</div>` : ''}</div>`;
}
function setPromo(k) {
    activePromo = activePromo === k ? '' : k;
    const el = document.getElementById('promo-section');
    if (!el) return;
    el.outerHTML = buildPromoSection();
    attachAllListeners();
    initImageObserver();
    const row = document.querySelector('#promo-section .promo-row');
    if (row) row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Mavsumiy chegirmalar ichidagi almashinuvchi rasmlar: bosilganda pastdagi qator shu mavzu mahsulotlari bilan to'ladi
const MAVSUM = [
    ['isit', 'Uyni isiting', /isitgich|termopushka|qizdirg|issiq/],
    ['ny', 'Yangi yil bezaklari', /yangi yil|archa|qorbobo|girlyanda/],
    ['bola', "Bolalarga sovg'a", /chodir|o.yinchoq|ayiqcha|bolalar/],
    ['erkak', "Erkaklarga sovg'a", /soat|zanjir|uzuk|erkak/],
    ['yulduz', 'Yulduzli kechalar', /proyektor|planetarium|yulduz/]
];
let activeMavsum = '';
function mavsumProducts(k) {
    const t = MAVSUM.find(x => x[0] === k);
    if (!t) return [];
    const pct = p => (p.price > 0 && p.discount_price > 0 && p.discount_price < p.price) ? 1 - p.discount_price / p.price : 0;
    return products.filter(p => (p.stock == null || p.stock > 0) && t[2].test(((p.title || '') + ' ' + ptitle(p)).toLowerCase().replace(/[\u2018\u2019\u02bb\u02bc`]/g, "'")))
        .sort((a, b) => pct(b) - pct(a)).slice(0, 20);
}
function buildMavsumCarousel() {
    const avail = MAVSUM.filter(t => mavsumProducts(t[0]).length);
    if (!avail.length) return '';
    const slides = avail.map((t, i) => `<button type="button" class="mavsum-slide ${t[0] === activeMavsum ? 'active' : ''}" data-act="mavsum" data-v="${t[0]}" aria-label="${t[1]}"><img src="media/mavsum-${t[0]}.webp" alt="${t[1]}" width="900" height="391" ${i ? 'loading="lazy" ' : ''}decoding="async"></button>`).join('');
    const dots = avail.map((t, i) => `<span class="${i === 0 ? 'active' : ''}"></span>`).join('');
    return `<div class="mavsum-wrap"><div class="mavsum-track" id="mavsum-track">${slides}</div><div class="mavsum-dots" id="mavsum-dots">${dots}</div></div>`;
}
const carouselTimers = {};
function startMavsumCarousel() {
    startCarousel('mavsum-track', 'mavsum-dots', 4500);
    startCarousel('nega-track', 'nega-dots', 5000);
    startPromoRotation();
}
function startCarousel(trackId, dotsId, delay) {
    if (carouselTimers[trackId]) clearInterval(carouselTimers[trackId]);
    const track = document.getElementById(trackId);
    if (!track) return;
    const dots = document.querySelectorAll('#' + dotsId + ' span');
    const idx = () => Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
    track.addEventListener('scroll', () => { const i = idx(); dots.forEach((d, j) => d.classList.toggle('active', j === i)); }, { passive: true });
    let paused = false;
    track.addEventListener('touchstart', () => { paused = true; }, { passive: true });
    track.addEventListener('touchend', () => { setTimeout(() => { paused = false; }, 6000); }, { passive: true });
    carouselTimers[trackId] = setInterval(() => {
        if (paused || document.hidden || !document.body.contains(track)) return;
        const n = track.children.length;
        if (n < 2) return;
        const next = (idx() + 1) % n;
        track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' });
    }, delay);
}
// Promo rasmlar har biri o'z joyida navbat bilan almashadi
let promoRotTimer = null;
function startPromoRotation() {
    if (promoRotTimer) clearInterval(promoRotTimer);
    promoRotTimer = setInterval(() => {
        if (document.hidden) return;
        document.querySelectorAll('.promo-card').forEach(card => {
            const imgs = card.querySelectorAll('img');
            if (imgs.length < 2) return;
            let cur = [...imgs].findIndex(im => im.classList.contains('on'));
            if (cur < 0) cur = 0;
            imgs[cur].classList.remove('on');
            imgs[(cur + 1) % imgs.length].classList.add('on');
        });
    }, 4000);
}
function setMavsum(k) {
    activeMavsum = activeMavsum === k ? '' : k;
    const row = document.getElementById('featured-scroll');
    if (!row) return;
    const list = activeMavsum ? mavsumProducts(activeMavsum) : featuredProducts.slice(0, FIRST_HORIZONTAL);
    row.innerHTML = list.map(buildProductCard).join('');
    row.scrollLeft = 0;
    document.querySelectorAll('.mavsum-slide').forEach(b => b.classList.toggle('active', b.getAttribute('data-v') === activeMavsum));
    attachAllListeners();
    initImageObserver();
    row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Videoda ko'ring: video ombori tayyor bo'lgach to'ldiriladi ({ src, poster, title, price }); bo'sh bo'lsa bo'lim ko'rinmaydi
const VIDEOS = [];
function buildVideoSection() {
    if (!VIDEOS.length) return '';
    const cards = VIDEOS.map(v => `
        <div class="vid-card">
            <video src="${escapeHtml(v.src)}" poster="${escapeHtml(v.poster || '')}" preload="none" playsinline controls></video>
            <div class="vid-title">${escapeHtml(v.title || '')}</div>
            ${v.price ? `<div class="vid-price">${escapeHtml(String(v.price))}</div>` : ''}
        </div>`).join('');
    return `<div class="video-section"><div class="featured-header"><span class="featured-title">Videoda ko'ring</span></div><div class="vid-row">${cards}</div></div>`;
}

// ==================== RENDER ====================
function renderProducts() {
    const container = document.getElementById('products-container');
    if (filteredProducts.length === 0) {
        container.innerHTML = activeCategory === 'favs'
            ? '<p class="loading">Saralanganlar bo\'sh. Mahsulotdagi yurakchani bosing.</p>'
            : '<p class="loading">Mahsulot topilmadi</p>';
        return;
    }

    let html = buildTabsSection();

    if (featuredProducts.length > 0) {
        html += `
            <div class="featured-section">
                ${isLoopingFeed() ? buildMavsumCarousel() : ''}
                <div class="featured-header">
                    <span class="featured-icon"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13l-7 7-9-9V4h7z"/><circle cx="8" cy="8" r="1.5"/></svg></span>
                    <span class="featured-title">Mavsumiy chegirmalar</span>
                </div>
                <div class="products-horizontal" id="featured-scroll">
        `;
        (activeMavsum && isLoopingFeed() ? mavsumProducts(activeMavsum) : featuredProducts.slice(0, FIRST_HORIZONTAL)).forEach(p => { html += buildProductCard(p); });
        html += `
                </div>
            </div>
        `;
    }

    html += buildSeenSection();
    html += buildWhySection();
    html += buildPromoSection();
    html += buildVideoSection();
    html += '<div class="products-grid" id="main-grid"></div>';
    html += '<div class="load-more-container" id="load-more-container"></div>';

    container.innerHTML = html;

    fillMainGrid();
    updateLoadMoreButton();
    attachAllListeners();
    initImageObserver();
    startAutoScroll();
    setupAutoLoadMore();
    startMavsumCarousel();
}


// Mahsulot oz bo'lsa, filtrsiz bosh sahifa lentasi tugamaydi: mahsulotlar qayta-qayta takrorlanadi
function isLoopingFeed() {
    const input = document.getElementById('search-input');
    const query = input ? input.value.trim() : '';
    return activeCategory === 'all' && !query && filteredProducts.length > 0;
}
function feedLimit() {
    return isLoopingFeed() ? MAX_FEED_ITEMS : filteredProducts.length;
}
function feedProduct(i) {
    const n = filteredProducts.length;
    return n ? filteredProducts[i % n] : undefined;
}

function addProductsToGrid(grid, startIndex, endIndex, startRegularCount) {
    let html = '';
    let productIndex = startIndex;
    let regularCount = startRegularCount;

    while (productIndex < endIndex) {
        if (regularCount >= BIG_CARD_EVERY) {
            const bigProduct = feedProduct(productIndex);
            if (bigProduct) {
                html += buildBigProductCard(bigProduct);
                productIndex++;
                regularCount = 0;
                continue;
            }
        }
        const product = feedProduct(productIndex);
        if (!product) break;

        html += buildProductCard(product);
        productIndex++;
        regularCount++;
    }
    return { html, endIndex: productIndex, regularCount };
}


function fillMainGrid() {
    const grid = document.getElementById('main-grid');
    if (!grid) return;
    const total = feedLimit();
    const gridShown = Math.min(gridRowsShown * GRID_COLS, total);
    const result = addProductsToGrid(grid, 0, gridShown, 0);
    grid.innerHTML = result.html;
}


function loadMoreProducts() {
    const total = feedLimit();
    const currentShown = Math.min(gridRowsShown * GRID_COLS, total);
    gridRowsShown += LOAD_MORE_ROWS;
    const newShown = Math.min(gridRowsShown * GRID_COLS, total);

    const grid = document.getElementById('main-grid');
    if (!grid) return;

    let regularCount = 0;
    let idx = 0;
    while (idx < currentShown) {
        if (regularCount >= BIG_CARD_EVERY) {
            idx++; regularCount = 0; continue;
        }
        idx++; regularCount++;
    }

    const result = addProductsToGrid(grid, currentShown, newShown, regularCount);
    grid.insertAdjacentHTML('beforeend', result.html);

    attachAllListeners();
    initImageObserver();
    updateLoadMoreButton();
    setupAutoLoadMore();
}


function attachAllListeners() {
    document.querySelectorAll('.product-card-h').forEach(card => {
        if (!card.dataset.listenerAttached) {
            card.dataset.listenerAttached = '1';
            card.addEventListener('click', () => openModal(card.getAttribute('data-id')));
        }
    });
    document.querySelectorAll('.buy-btn-h').forEach(btn => {
        if (!btn.dataset.listenerAttached) {
            btn.dataset.listenerAttached = '1';
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                openModal(btn.getAttribute('data-buy'));
            });
        }
    });
    document.querySelectorAll('.big-product-card').forEach(card => {
        if (!card.dataset.listenerAttached) {
            card.dataset.listenerAttached = '1';
            card.addEventListener('click', () => openModal(card.getAttribute('data-id')));
        }
    });
    document.querySelectorAll('.big-buy-btn').forEach(btn => {
        if (!btn.dataset.listenerAttached) {
            btn.dataset.listenerAttached = '1';
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                openModal(btn.getAttribute('data-buy'));
            });
        }
    });
}


function updateLoadMoreButton() {
    const total = feedLimit();
    const gridShown = Math.min(gridRowsShown * GRID_COLS, total);
    const remaining = total - gridShown;
    const container = document.getElementById('load-more-container');
    if (!container) return;

    if (remaining > 0) {
        container.innerHTML = `
            <button class="load-more-btn" data-act="load-more">
                <span class="load-more-icon"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v14M6 13l6 6 6-6"/></svg></span>
                <span>${isLoopingFeed() ? "Yana ko'rish" : `Yana ko'rish (${remaining} ta qoldi)`}</span>
            </button>
        `;
    } else {
        container.innerHTML = isLoopingFeed() ? '' : `<p class="all-shown">Barcha mahsulotlar ko'rsatildi</p>`;
    }
}

function resetLoadMore() { gridRowsShown = INITIAL_GRID_ROWS; }


// ==================== TELEFON FORMATLASH ====================
function formatPhone(value) {
    let digits = value.replace(/\D/g, '');
    if (digits.startsWith('998')) digits = digits.slice(3);
    digits = digits.slice(0, 9);
    let result = '+998';
    if (digits.length > 0) result += '(' + digits.slice(0, 2);
    if (digits.length >= 2) result += ')';
    if (digits.length > 2) result += '-' + digits.slice(2, 5);
    if (digits.length > 5) result += '-' + digits.slice(5, 7);
    if (digits.length > 7) result += '-' + digits.slice(7, 9);
    return result;
}
document.addEventListener('DOMContentLoaded', function() {
    const phoneInput = document.getElementById('order-phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', function() { this.value = formatPhone(this.value); updateFieldChecks(); });
        phoneInput.addEventListener('focus', function() { if (!this.value) this.value = '+998'; });
    }
    const nameInput = document.getElementById('order-name');
    if (nameInput) nameInput.addEventListener('input', updateFieldChecks);
    initModalSwipe();
});

// Ism va telefon to'g'ri yozilganda o'ngdagi dumaloqda siyohrang belgi chiqadi
function updateFieldChecks() {
    const n = document.getElementById('order-name');
    const ph = document.getElementById('order-phone');
    const fn = document.getElementById('fw-name');
    const fp = document.getElementById('fw-phone');
    if (n && fn) fn.classList.toggle('valid', n.value.trim().length >= 4);
    if (ph && fp) fp.classList.toggle('valid', ph.value.replace(/\D/g, '').length >= 12);
}

// Buyurtma qisqacha: narxlar faqat bazadan; yetkazish narxi delivery.js dagi bilan bir xil
const DELIVERY_PRICE = 30000;
function renderOrderSummary() {
    if (!currentProduct) return;
    const fmt = n => Number(n || 0).toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + " so'm";
    const price = Number(currentProduct.price || 0);
    const now = Number(currentProduct.discount_price || price);
    const disc = price > now ? price - now : 0;
    document.getElementById('sum-price').textContent = fmt(disc ? price : now);
    document.getElementById('sum-disc-row').style.display = disc ? '' : 'none';
    document.getElementById('sum-disc').textContent = '-' + fmt(disc);
    document.getElementById('sum-dlv').textContent = '+' + fmt(DELIVERY_PRICE);
    document.getElementById('sum-total').textContent = fmt(now + DELIVERY_PRICE);
}


// ==================== MODAL ====================
function formatDescription(text) {
    if (!text || !text.trim()) return '';
    return text.split('\n').map(l => l.trim()).filter(l => l).map(l => `<p>${escapeHtml(unent(l))}</p>`).join('');
}

async function openModal(id) {
    currentProduct = products.find(p => String(p.id) === String(id));
    if (!currentProduct) return;
    rememberSeen(id);
    setTimeout(refreshSeen, 400);

    orderOpenedAt = Date.now();
    activeModal = 'order';
    enableTelegramBackButton(function() { closeModal(true); });
    try {
        // Modal ichidan boshqa mahsulot ochilsa, tarix yozuvi ko'paymasin
        if (history.state && history.state.modal === 'order') history.replaceState({ modal: 'order' }, '', '#order');
        else history.pushState({ modal: 'order' }, '', '#order');
    } catch (e) {}

    try { document.getElementById('order-form').reset(); } catch (e) {}
    currentImageIndex = 0;
    selectedSize = null;
    selectedColor = null;

    document.getElementById('modal-title').innerText = ptitle(currentProduct);

    const oldPriceEl = document.getElementById('modal-old-price');
    const discountBadgeEl = document.getElementById('modal-discount-badge');
    if (currentProduct.price > currentProduct.discount_price) {
        oldPriceEl.innerText = currentProduct.price.toLocaleString() + " so'm";
        oldPriceEl.style.display = 'inline';
        const percent = Math.round((1 - currentProduct.discount_price / currentProduct.price) * 100);
        discountBadgeEl.innerText = '-' + percent + '%';
        discountBadgeEl.style.display = 'inline-block';
    } else {
        oldPriceEl.style.display = 'none';
        discountBadgeEl.style.display = 'none';
    }
    document.getElementById('modal-price').innerText = (currentProduct.discount_price || 0).toLocaleString();
    document.getElementById('modal-stock').innerText = currentProduct.stock || 0;
    renderOrderSummary();
    updateFieldChecks();

    const descEl = document.getElementById('modal-description');
    const formatted = formatDescription(pdesc(currentProduct));
    descEl.innerHTML = formatted;
    descEl.style.display = formatted ? 'block' : 'none';

    const sizeSection = document.getElementById('size-section');
    const sizesList = document.getElementById('modal-sizes');
    if (currentProduct.sizes && currentProduct.sizes.length > 0) {
        sizeSection.style.display = 'block';
        sizesList.innerHTML = currentProduct.sizes.map(sz =>
            `<button type="button" class="option-btn size-btn" data-size="${escapeHtml(sz)}">${escapeHtml(sz)}</button>`
        ).join('');
        sizesList.querySelectorAll('.size-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                sizesList.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
                this.classList.add('selected');
                selectedSize = this.getAttribute('data-size');
            });
        });
    } else {
        sizeSection.style.display = 'none';
    }

    const colorSection = document.getElementById('color-section');
    const colorsList = document.getElementById('modal-colors');
    if (currentProduct.colors && currentProduct.colors.length > 0) {
        colorSection.style.display = 'block';
        colorsList.innerHTML = currentProduct.colors.map(cid => {
            const c = COLORS.find(x => x.id === cid);
            if (!c) return '';
            return `<button type="button" class="option-btn color-opt-btn" data-color="${c.id}">
                <div class="option-color-circle" style="background:${c.hex};"></div>
                <span>${c.name}</span>
            </button>`;
        }).join('');
        colorsList.querySelectorAll('.color-opt-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                colorsList.querySelectorAll('.color-opt-btn').forEach(b => b.classList.remove('selected'));
                this.classList.add('selected');
                selectedColor = this.getAttribute('data-color');
            });
        });
    } else {
        colorSection.style.display = 'none';
    }

    updateImage();
    startCountdown();
    const modalEl = document.getElementById('order-modal');
    modalEl.classList.add('active');
    modalEl.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    renderModalFeed();

    try {
        await fetch(`${API_URL}/api/increment_view`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ product_id: String(currentProduct.id) })
        });
    } catch (e) {}
}

function closeModal(skipHistory = false) {
    if (modalFeedObserver) { modalFeedObserver.disconnect(); modalFeedObserver = null; }
    document.getElementById('order-modal').classList.remove('active');
    document.body.style.overflow = '';
    if (countdownInterval) clearInterval(countdownInterval);
    document.getElementById('order-form').reset();
    document.getElementById('order-status').innerText = '';
    document.getElementById('order-status').className = 'status';
    disableTelegramBackButton();
    if (!skipHistory && activeModal === 'order') {
        activeModal = null;
        try { if (history.state && history.state.modal === 'order') history.back(); } catch (e) {}
    } else {
        activeModal = null;
    }
}

// ==================== MODAL LENTASI (boshqa mahsulotlar, tugamaydi) ====================
const MODAL_FEED_FIRST = 8;
const MODAL_FEED_STEP = 8;
let modalFeedList = [];
let modalFeedShown = 0;
let modalFeedObserver = null;

function renderModalFeed() {
    const box = document.getElementById('modal-feed');
    const grid = document.getElementById('modal-feed-grid');
    if (!box || !grid) return;
    if (modalFeedObserver) { modalFeedObserver.disconnect(); modalFeedObserver = null; }
    grid.innerHTML = '';
    modalFeedList = products.filter(p => currentProduct && String(p.id) !== String(currentProduct.id));
    shuffleArray(modalFeedList);
    modalFeedShown = 0;
    if (modalFeedList.length === 0) { box.style.display = 'none'; return; }
    box.style.display = 'block';
    appendModalFeed(MODAL_FEED_FIRST);

    const sentinel = document.getElementById('modal-feed-end');
    if (sentinel && 'IntersectionObserver' in window) {
        modalFeedObserver = new IntersectionObserver((entries) => {
            if (entries.some(e => e.isIntersecting)) appendModalFeed(MODAL_FEED_STEP);
        }, { root: document.getElementById('order-modal'), rootMargin: '400px 0px', threshold: 0 });
        modalFeedObserver.observe(sentinel);
    }
}

function appendModalFeed(count) {
    const grid = document.getElementById('modal-feed-grid');
    if (!grid || modalFeedList.length === 0) return;
    const end = Math.min(modalFeedShown + count, MAX_FEED_ITEMS);
    let html = '';
    for (let i = modalFeedShown; i < end; i++) html += buildProductCard(modalFeedList[i % modalFeedList.length]);
    modalFeedShown = end;
    grid.insertAdjacentHTML('beforeend', html);
    attachAllListeners();
    initImageObserver();
}

function preloadModalImages() {
    if (!currentProduct || !currentProduct.images) return;
    currentProduct.images.forEach((imgUrl, idx) => {
        if (idx === currentImageIndex) return;
        const url = getImageUrl(imgUrl, 900);
        if (url && !url.startsWith('data:')) {
            const preloader = new Image();
            preloader.src = url;
        }
    });
}

function updateImage() {
    const img = document.getElementById('modal-image');
    const spinner = document.querySelector('.modal-img-spinner');
    if (!img) return;
    if (spinner) spinner.style.display = 'block';
    img.classList.remove('loaded');
    img.style.transform = '';
    const imgUrl = (currentProduct.images && currentProduct.images.length > 0)
        ? getImageUrl(currentProduct.images[currentImageIndex], 900)
        : "";
    const fallbackUrl = (currentProduct.images && currentProduct.images.length > 0)
        ? originalImageUrl(currentProduct.images[currentImageIndex])
        : "";
    if (!imgUrl) {
        img.src = PLACEHOLDER_PIXEL;
        img.classList.add('loaded');
        if (spinner) spinner.style.display = 'none';
    } else {
        img.onload = function() {
            img.classList.add('loaded');
            if (spinner) spinner.style.display = 'none';
            preloadModalImages();
        };
        img.onerror = function() {
            if (fallbackUrl && img.src !== fallbackUrl && img.getAttribute('data-tried') !== fallbackUrl) {
                img.setAttribute('data-tried', fallbackUrl);
                img.src = fallbackUrl;
                return;
            }
            img.src = PLACEHOLDER_PIXEL;
            img.classList.add('loaded');
            if (spinner) spinner.style.display = 'none';
        };
        img.src = imgUrl;
    }
    const dots = (currentProduct.images || []).map((_, i) =>
        `<span class="${i === currentImageIndex ? 'active' : ''}"></span>`).join('');
    document.getElementById('slider-dots').innerHTML = dots;
    renderThumbs();
}

// Kichik yumaloq rasmlar (asosiy rasm ostida)
function renderThumbs() {
    const box = document.getElementById('modal-thumbs');
    if (!box) return;
    const imgs = currentProduct.images || [];
    const many = imgs.length > 1;
    document.getElementById('modal-img-wrap').classList.toggle('single', !many);
    if (!many) { box.innerHTML = ''; box.hidden = true; return; }
    box.hidden = false;
    const key = String(currentProduct.id) + ':' + imgs.length;
    if (box.getAttribute('data-key') !== key) {
        box.setAttribute('data-key', key);
        box.innerHTML = imgs.map((u, i) => `<button type="button" class="thumb" data-act="slide-go" data-v="${i}" aria-label="${i + 1}-rasm"><img src="${escapeHtml(getImageUrl(u, 200) || '')}" alt="" loading="lazy" decoding="async"></button>`).join('');
    }
    box.querySelectorAll('.thumb').forEach((b, i) => b.classList.toggle('active', i === currentImageIndex));
    const act = box.querySelector('.thumb.active');
    if (act && box.scrollWidth > box.clientWidth) box.scrollTo({ left: act.offsetLeft - box.clientWidth / 2 + act.clientWidth / 2, behavior: 'smooth' });
}
function goToImage(i) {
    if (!currentProduct.images || !currentProduct.images[i] || i === currentImageIndex) return;
    currentImageIndex = i;
    updateImage();
}

function slideImage(dir) {
    if (!currentProduct.images || currentProduct.images.length === 0) return;
    currentImageIndex = (currentImageIndex + dir + currentProduct.images.length) % currentProduct.images.length;
    updateImage();
}

function startCountdown() {
    if (countdownInterval) clearInterval(countdownInterval);
    const RESET_KEY = 'countdown_reset_' + currentProduct.id;
    const DAY = 24 * 60 * 60 * 1000;
    const THREE_DAYS = 72 * 60 * 60 * 1000;
    const now = Date.now();
    let resetTime = parseInt(localStorage.getItem(RESET_KEY) || '0');
    if (!resetTime || (now - resetTime) >= DAY) {
        resetTime = now;
        localStorage.setItem(RESET_KEY, resetTime.toString());
    }
    const endTime = resetTime + THREE_DAYS;
    function tick() {
        const diff = Math.max(0, endTime - Date.now());
        const days = Math.floor(diff / (24 * 60 * 60 * 1000));
        const hours = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
        const minutes = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000));
        const seconds = Math.floor((diff % (60 * 1000)) / 1000);
        document.getElementById('cd-days').innerText = String(days).padStart(2, '0');
        document.getElementById('cd-hours').innerText = String(hours).padStart(2, '0');
        document.getElementById('cd-minutes').innerText = String(minutes).padStart(2, '0');
        document.getElementById('cd-seconds').innerText = String(seconds).padStart(2, '0');
    }
    tick();
    countdownInterval = setInterval(tick, 1000);
}

// Meta Pixel: buyurtma yuborildi (Lead). Ism va telefon YUBORILMAYDI, faqat mahsulot va narx.
function pixelData() {
    return { content_ids: [String(currentProduct.id)], content_type: 'product', content_name: String(currentProduct.title || ''),
        value: Number(currentProduct.discount_price || currentProduct.price || 0), currency: 'UZS', num_items: 1 };
}

// Buyurtma muvaffaqiyatli yuborilganda: Lead (eski kampaniyalar uchun) va Purchase (xarid, to'lov yetkazilganda)
function trackLead() {
    try {
        if (window.mmTrack && currentProduct) {
            const d = pixelData();
            mmTrack('Lead', d);
            mmTrack('Purchase', d);
        }
    } catch (e) { /* o'lchash xatosi buyurtmaga halaqit bermasin */ }
}

// Buyurtma formasi bilan birinchi aloqa (AddToCart) va tasdiqlash bosilishi (InitiateCheckout): oynaga bir martadan
function trackFunnel(name, key) {
    try {
        if (window.mmTrackOnce && currentProduct) mmTrackOnce(key + ':' + currentProduct.id + ':' + orderOpenedAt, name, pixelData());
    } catch (e) { /* o'lchash xatosi buyurtmaga halaqit bermasin */ }
}

async function submitOrder(event) {
    event.preventDefault();
    const name = document.getElementById('order-name').value.trim();
    const phone = document.getElementById('order-phone').value.trim();
    const statusEl = document.getElementById('order-status');
    const submitBtn = document.querySelector('.order-submit-btn');

    if (!name || name.length < 4) { statusEl.innerText = "Ism kamida 4 harf!"; statusEl.className = "status err"; return; }
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 12) { statusEl.innerText = "Telefon to'liq emas!"; statusEl.className = "status err"; return; }
    if (currentProduct.sizes && currentProduct.sizes.length > 0 && !selectedSize) { statusEl.innerText = "O'lchamni tanlang!"; statusEl.className = "status err"; return; }
    if (currentProduct.colors && currentProduct.colors.length > 0 && !selectedColor) { statusEl.innerText = "Rangni tanlang!"; statusEl.className = "status err"; return; }
    trackFunnel('InitiateCheckout', 'ic');

    let colorName = "";
    if (selectedColor) {
        const c = COLORS.find(x => x.id === selectedColor);
        if (c) colorName = c.name;
    }

    // Botlardan himoya: yashirin maydon (odam ko'rmaydi) va formani to'ldirish vaqti
    const hpEl = document.getElementById('order-hp');
    const orderData = {
        hp: hpEl ? hpEl.value : '',
        t: Date.now() - (orderOpenedAt || Date.now()),
        product_id: String(currentProduct.id),
        product_title: currentProduct.title,
        price: currentProduct.discount_price,
        customer_name: name,
        customer_phone: phone,
        size: selectedSize || "",
        color: colorName
    };

    if (isTelegram) {
        tg.sendData(JSON.stringify({ action: 'order', ...orderData }));
        trackLead();
        statusEl.innerText = "Buyurtmangiz qabul qilindi!";
        statusEl.className = "status ok";
        setTimeout(() => {
            if (window.MMNY && window.MMNY.active) window.MMNY.celebrate();
            try { tg.showAlert((window.t || String)("Buyurtmangiz qabul qilindi!")); } catch(e) {}
            closeModal();
        }, 500);
    } else {
        if (submitBtn) { submitBtn.disabled = true; submitBtn.innerText = 'Yuborilmoqda...'; }
        try {
            const res = await fetch(`${API_URL}/api/public_order`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderData)
            });
            const data = await res.json();
            if (data.success) {
                trackLead();
                statusEl.innerText = "Buyurtmangiz qabul qilindi!";
                statusEl.className = "status ok";
                setTimeout(() => {
                    if (window.MMNY && window.MMNY.active) window.MMNY.celebrate();
                    alert((window.t || String)("Buyurtmangiz qabul qilindi!\n\nTez orada operatorlarimiz siz bilan bog'lanadi."));
                    closeModal();
                }, 500);
            } else {
                statusEl.innerText = "" + (data.error || "Xatolik");
                statusEl.className = "status err";
            }
        } catch (e) {
            statusEl.innerText = "Tarmoq xatosi";
            statusEl.className = "status err";
        } finally {
            if (submitBtn) { submitBtn.disabled = false; submitBtn.innerText = 'Tasdiqlash'; }
        }
    }
}


// ==================== TASHRIF ====================
async function trackVisit() {
    try {
        // Reklama manbasi: ?utm_source=instagram&utm_campaign=... (server faqat kichik harf/raqam/_.- ni qabul qiladi)
        const q = new URLSearchParams(location.search);
        await fetch(`${API_URL}/api/visit`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ page: 'main', src: (q.get('utm_source') || '').slice(0, 40), cmp: (q.get('utm_campaign') || '').slice(0, 40) })
        });
    } catch (e) {}
}


// ==================== ZAXIRA ====================
window.addEventListener('popstate', function(event) {
    if (activeModal === 'order') closeModal(true);
});


// ==================== HODISALAR (inline onclick o'rniga: qat'iy CSP) ====================
// Yurakcha kartochka ichida: kartochka ochilmasligi uchun capture bosqichida ushlanadi
document.addEventListener('click', function(e) {
    const f = e.target.closest('[data-fav]');
    if (!f) return;
    e.stopPropagation();
    e.preventDefault();
    toggleFav(f.getAttribute('data-fav'));
}, true);
// Qidiruv pastga surilganda ham tepada qoladi: sarlavha qidiruvgacha yuqoriga chiqib to'xtaydi
function stickHeader() {
    const h = document.querySelector('.app-header'), s = h && h.querySelector('.search-box');
    if (h && s) h.style.setProperty('--hdr-stick', (-(s.offsetTop - 8)) + 'px');
}
window.addEventListener('resize', stickHeader);
window.addEventListener('load', stickHeader);
stickHeader();
updateFavBadge();
document.addEventListener('click', function(e) {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const v = el.getAttribute('data-v');
    switch (el.getAttribute('data-act')) {
        case 'banner-go': goToBanner(parseInt(v, 10)); break;
        case 'category': setCategory(v); break;
        case 'tab': setTab(v); break;
        case 'promo': setPromo(v); break;
        case 'mavsum': setMavsum(v); break;
        case 'favs': showFavs(); break;
        case 'deal': openModal(el.getAttribute('data-deal')); break;
        case 'search-clear': clearSearch(); break;
        case 'slide-prev': slideImage(-1); break;
        case 'slide-next': slideImage(1); break;
        case 'slide-go': goToImage(parseInt(v, 10)); break;
        case 'close-modal': closeModal(); break;
        case 'load-more': loadMoreProducts(); break;
    }
});
(function() {
    const search = document.getElementById('search-input');
    if (search) search.addEventListener('input', filterProducts);
    const form = document.getElementById('order-form');
    if (form) form.addEventListener('submit', submitOrder);
    if (form) form.addEventListener('focusin', function () { trackFunnel('AddToCart', 'atc'); });
    const logo = document.querySelector('.logo-img');
    if (logo) {
        const hide = () => { logo.style.display = 'none'; };
        logo.addEventListener('error', hide);
        if (logo.complete && logo.naturalWidth === 0) hide();
    }
})();


// ==================== START ====================
try { localStorage.removeItem('mm_profile'); localStorage.removeItem('mm_orders'); } catch (e) {}
initBanner();
renderCategories();
loadProducts();
startAutoShuffle();
trackVisit();
