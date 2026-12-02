// Ilova rejimini erta aniqlash: qulf/ochilish ekrani sahifa ko'rinishidan oldin chiqishi uchun.
// PIN qulfi faqat Google Play'dagi MaxiMarket ilovasida (TWA, uz.maxi_market.twa) ishlaydi (egasi, 2026-12-02).
// Brauzerda ham, brauzerdan "O'rnatish" bilan qo'yilgan sayt yorlig'ida (PWA) ham qulf yo'q.
// TWA birinchi ochilganda referrer "android-app://..." bo'ladi; keyingi sahifalarda belgi sessionStorage'dan olinadi.
(function () {
    try {
        var app = (document.referrer || '').indexOf('android-app://') === 0;
        try {
            if (app) sessionStorage.setItem('mm_twa', '1');
            else if (sessionStorage.getItem('mm_twa') === '1') app = true;
        } catch (e) {}
        if (app) document.documentElement.classList.add('is-app', 'mm-locked');
    } catch (e) {}
})();
