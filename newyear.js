/* Yangi yil bezaklari (2026-12-02, egasi): qor, logoga Qorbobo qalpog'i, girlyanda, 31-dekabrgacha taymer,
   yetkazib berish muddati eslatmasi, "Yangi yil sovg'alari" va byudjet bo'yicha sovg'alar (app.js filtrlaydi),
   "Sovg'aga zo'r" yorlig'i, buyurtmadan keyin konfetti.
   Faqat Toshkent vaqti bilan 2026-12-01 00:00 dan 2027-01-02 23:59:59 gacha ishlaydi, keyin o'zi o'chadi.
   Tashqi kutubxona yo'q, DOM textContent bilan quriladi, "harakatni kamaytirish" sozlamasida animatsiya yo'q. */
(function () {
    'use strict';
    // Toshkent = UTC+5
    var START = Date.UTC(2026, 10, 30, 19, 0, 0);       // 2026-12-01 00:00 Toshkent
    var END = Date.UTC(2027, 0, 2, 18, 59, 59);          // 2027-01-02 23:59:59 Toshkent
    var NY = Date.UTC(2026, 11, 31, 18, 59, 59);         // 2026-12-31 23:59:59 Toshkent (taymer)
    var SHIP_CUTOFF = Date.UTC(2026, 11, 27, 18, 59, 59); // 27-dekabr 23:59: 1-4 kunda Yangi yilgacha yetadi

    var now = Date.now();
    var active = now >= START && now <= END;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var GIFT_WORDS = ['yangi yil', 'qorbobo', 'archa', 'proyektor', 'girlyanda', 'sovg', 'ayiqcha', 'o‘yinchoq', "o'yinchoq"];

    function el(tag, cls, text) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }

    function priceOf(p) { return (p && (p.discount_price || p.price)) || 0; }

    function isGift(p) {
        if (!p) return false;
        var cats = p.categories || [];
        if (cats.indexOf('sovga') >= 0 || cats.indexOf('bolalar') >= 0) return true;
        var t = String(p.title || '').toLowerCase();
        for (var i = 0; i < GIFT_WORDS.length; i++) if (t.indexOf(GIFT_WORDS[i]) >= 0) return true;
        return false;
    }

    // app.js uchun: virtual turkumlar (Yangi yil sovg'alari va byudjet bo'yicha)
    var CATS = [
        { id: 'ny', emoji: '🎄', name: 'Yangi yil sovg‘alari', test: isGift },
        { id: 'ny100', emoji: '🎁', name: '100 minggacha', test: function (p) { var v = priceOf(p); return v > 0 && v <= 100000; } },
        { id: 'ny200', emoji: '🎁', name: '200 minggacha', test: function (p) { var v = priceOf(p); return v > 0 && v <= 200000; } }
    ];

    function categoryTest(id) {
        for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i].test;
        return null;
    }

    // ---------- bezaklar ----------
    function snow() {
        if (reduce) return;
        var box = el('div', 'ny-snow');
        box.setAttribute('aria-hidden', 'true');
        var n = window.innerWidth < 500 ? 16 : 24;
        for (var i = 0; i < n; i++) {
            var f = el('span', 'ny-flake', '❄');
            var size = 8 + Math.random() * 10;
            f.style.left = (Math.random() * 100).toFixed(2) + '%';
            f.style.fontSize = size.toFixed(1) + 'px';
            f.style.opacity = (0.45 + Math.random() * 0.5).toFixed(2);
            f.style.animationDuration = (9 + Math.random() * 10).toFixed(1) + 's, ' + (3 + Math.random() * 3).toFixed(1) + 's';
            f.style.animationDelay = (-Math.random() * 18).toFixed(1) + 's, 0s';
            box.appendChild(f);
        }
        document.body.appendChild(box);
    }

    function hat() {
        var left = document.querySelector('.logo-wrap') || document.querySelector('.header-left');
        if (!left) return;
        left.classList.add('ny-logo-wrap');
        var h = el('span', 'ny-hat');
        h.setAttribute('aria-hidden', 'true');
        var ns = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 64 48');
        svg.setAttribute('width', '30');
        svg.setAttribute('height', '23');
        var parts = [
            ['path', { d: 'M6 38 C14 12 34 2 52 14 L44 30 Z', fill: '#e53935' }],
            ['path', { d: 'M52 14 C58 18 60 26 58 32', fill: 'none', stroke: '#e53935', 'stroke-width': '7', 'stroke-linecap': 'round' }],
            ['circle', { cx: '58', cy: '35', r: '6', fill: '#fff' }],
            ['rect', { x: '2', y: '34', width: '46', height: '10', rx: '5', fill: '#fff' }]
        ];
        parts.forEach(function (p) {
            var e = document.createElementNS(ns, p[0]);
            for (var k in p[1]) e.setAttribute(k, p[1][k]);
            svg.appendChild(e);
        });
        h.appendChild(svg);
        left.insertBefore(h, left.firstChild);
    }

    function garland() {
        var header = document.querySelector('.app-header');
        if (!header) return;
        var g = el('div', 'ny-garland');
        g.setAttribute('aria-hidden', 'true');
        var colors = ['#ff3b30', '#ffcc00', '#34c759', '#0a84ff', '#ff2d92'];
        for (var i = 0; i < 22; i++) {
            var b = el('span', 'ny-bulb');
            b.style.background = colors[i % colors.length];
            b.style.color = colors[i % colors.length];
            b.style.animationDelay = ((i % 5) * 0.35).toFixed(2) + 's';
            g.appendChild(b);
        }
        header.parentNode.insertBefore(g, header.nextSibling);
    }

    function two(n) { return (n < 10 ? '0' : '') + n; }

    function countdown() {
        var anchor = document.getElementById('banner-carousel');
        if (!anchor) return;
        var bar = el('div', 'ny-bar');
        bar.setAttribute('role', 'status');
        var top = el('div', 'ny-bar-top');
        var label = el('span', 'ny-bar-label');
        var time = el('span', 'ny-bar-time');
        top.appendChild(label);
        top.appendChild(time);
        bar.appendChild(top);
        var ship = el('div', 'ny-bar-ship');
        bar.appendChild(ship);
        anchor.parentNode.insertBefore(bar, anchor.nextSibling);

        function tick() {
            var t = Date.now();
            if (t > END) { bar.remove(); return; }
            if (t <= NY) {
                var s = Math.floor((NY - t) / 1000);
                var d = Math.floor(s / 86400); s -= d * 86400;
                var h = Math.floor(s / 3600); s -= h * 3600;
                var m = Math.floor(s / 60); s -= m * 60;
                label.textContent = '🎄 Yangi yilga qoldi:';
                time.textContent = d + ' kun ' + two(h) + ':' + two(m) + ':' + two(s);
                bar.classList.remove('ny-bar-done');
            } else {
                label.textContent = '🎉 Yangi yilingiz bilan!';
                time.textContent = 'Bayram chegirmalari davom etmoqda';
                bar.classList.add('ny-bar-done');
            }
            ship.textContent = t <= SHIP_CUTOFF
                ? '🚚 Yangi yilgacha yetib kelishi uchun 27-dekabrgacha buyurtma bering (yetkazish 1–4 kun)'
                : '';
            ship.style.display = ship.textContent ? '' : 'none';
        }
        tick();
        setInterval(tick, 1000);
    }

    function celebrate() {
        if (!active || Date.now() > END || reduce) return;
        var box = el('div', 'ny-confetti');
        box.setAttribute('aria-hidden', 'true');
        var colors = ['#ff3b30', '#ffcc00', '#34c759', '#0a84ff', '#ff2d92', '#ffffff'];
        for (var i = 0; i < 60; i++) {
            var c = el('span', 'ny-piece');
            c.style.left = (Math.random() * 100).toFixed(1) + '%';
            c.style.background = colors[i % colors.length];
            c.style.animationDelay = (Math.random() * 0.6).toFixed(2) + 's';
            c.style.animationDuration = (1.8 + Math.random() * 1.4).toFixed(2) + 's';
            box.appendChild(c);
        }
        var msg = el('div', 'ny-toast', '🎄 Yangi yilingiz bilan! Buyurtmangiz qabul qilindi');
        box.appendChild(msg);
        document.body.appendChild(box);
        setTimeout(function () { box.remove(); }, 4200);
    }

    window.MMNY = {
        active: active,
        categories: active ? CATS.map(function (c) { return { id: c.id, emoji: c.emoji, name: c.name }; }) : [],
        categoryTest: function (id) { return active ? categoryTest(id) : null; },
        isGift: function (p) { return active && !!p && (p.categories || []).indexOf('sovga') >= 0; },
        celebrate: celebrate
    };

    if (!active) return;
    function start() {
        document.documentElement.classList.add('ny-on');
        hat();
        garland();
        countdown();
        snow();
        // 2-yanvar 23:59:59 da sahifa ochiq qolsa ham bezaklar yo'qoladi
        var left = END - Date.now();
        if (left > 0 && left < 2147483647) setTimeout(function () {
            document.documentElement.classList.remove('ny-on');
            ['.ny-snow', '.ny-garland', '.ny-bar', '.ny-hat'].forEach(function (s) {
                var e = document.querySelector(s); if (e) e.remove();
            });
        }, left + 1000);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
