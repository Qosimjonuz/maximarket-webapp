/* Yetkazib berish hududi: "Buyurtmani qayerga yetkazamiz" oynasi (bosh sahifa va profil).
   Faqat tanlangan hudud nomi brauzerda saqlanadi (shaxsiy ma'lumot emas). DOM textContent bilan quriladi (XSS yo'q). */
(function () {
    'use strict';
    var PRICE = "30 000 so‘m";
    var REGIONS = [
        ['Toshkent shahar', 1], ['Farg‘ona', 2], ['Toshkent viloyati', 2], ['Sirdaryo', 2],
        ['Surxondaryo', 3], ['Samarqand', 2], ['Namangan', 2], ['Navoiy', 2], ['Qashqadaryo', 2],
        ['Qoraqalpog‘iston', 4], ['Jizzax', 2], ['Buxoro', 2], ['Andijon', 2], ['Xorazm', 4]
    ];
    var KEY = 'mm_region';

    function current() {
        var v = null;
        try { v = localStorage.getItem(KEY); } catch (e) {}
        for (var i = 0; i < REGIONS.length; i++) if (REGIONS[i][0] === v) return REGIONS[i];
        return REGIONS[0];
    }

    function info(r) { return PRICE + ' · ' + r[1] + ' kungacha'; }

    function paint() {
        var r = current();
        var els = document.querySelectorAll('[data-region-label]');
        for (var i = 0; i < els.length; i++) els[i].textContent = r[0];
        els = document.querySelectorAll('[data-region-info]');
        for (i = 0; i < els.length; i++) els[i].textContent = info(r);
    }

    function el(tag, cls, text) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }

    function close() {
        var o = document.getElementById('dlv-overlay');
        if (o) o.remove();
        document.removeEventListener('keydown', onKey);
    }

    function onKey(e) { if (e.key === 'Escape') close(); }

    function open() {
        close();
        var cur = current()[0];
        var overlay = el('div', 'dlv-overlay');
        overlay.id = 'dlv-overlay';
        var sheet = el('div', 'dlv-sheet');
        sheet.setAttribute('role', 'dialog');
        sheet.setAttribute('aria-modal', 'true');
        sheet.setAttribute('aria-labelledby', 'dlv-title');
        var x = el('button', 'dlv-close', '✕');
        x.type = 'button';
        x.setAttribute('aria-label', 'Yopish');
        x.addEventListener('click', close);
        var h = el('h2', 'dlv-title', 'Buyurtmani qayerga yetkazamiz');
        h.id = 'dlv-title';
        var p = el('p', 'dlv-sub', 'Yetkazib berish muddati va narxini mahsulot sahifasida ko‘rsatamiz.');
        var list = el('div', 'dlv-list');
        REGIONS.forEach(function (r) {
            var b = el('button', 'dlv-item' + (r[0] === cur ? ' active' : ''));
            b.type = 'button';
            b.setAttribute('aria-pressed', r[0] === cur ? 'true' : 'false');
            var name = el('span', 'dlv-name');
            name.appendChild(el('span', 'dlv-check', r[0] === cur ? '✓' : ''));
            name.appendChild(document.createTextNode(r[0]));
            b.appendChild(name);
            b.appendChild(el('span', 'dlv-info', info(r)));
            b.addEventListener('click', function () {
                try { localStorage.setItem(KEY, r[0]); } catch (e) {}
                paint();
                close();
            });
            list.appendChild(b);
        });
        sheet.appendChild(x);
        sheet.appendChild(h);
        sheet.appendChild(p);
        sheet.appendChild(list);
        overlay.appendChild(sheet);
        overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
        document.body.appendChild(overlay);
        document.addEventListener('keydown', onKey);
        var a = sheet.querySelector('.dlv-item.active');
        if (a && a.focus) a.focus();
    }

    document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('[data-act="delivery"]');
        if (t) { e.preventDefault(); open(); }
    });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
    window.MMDelivery = { open: open, current: current };
})();
