/* Sayt tili: o'zbek (asosiy), rus, ingliz (2026-12-02, egasi).
   Interfeys yozuvlari lug'at bo'yicha almashtiriladi: sahifa va keyin chiziladigan qismlar (MutationObserver).
   Mahsulot nomi va tavsifi bazadagi tilda qoladi. Tanlangan til faqat brauzerda (localStorage 'mm_lang'), shaxsiy ma'lumot emas.
   Matn faqat textContent/nodeValue orqali o'zgartiriladi (XSS yo'q). Bu skript boshqa skriptlardan oldin yuklanadi. */
(function () {
    'use strict';
    var LANGS = [['uz', "O'zbekcha", 'UZ'], ['ru', 'Русский', 'RU'], ['en', 'English', 'EN']];
    var lang = 'uz';
    try { lang = localStorage.getItem('mm_lang') || 'uz'; } catch (e) {}
    if (['uz', 'ru', 'en'].indexOf(lang) < 0) lang = 'uz';

    // uz -> [ru, en]. Kalitda apostroflar ' ga keltiriladi.
    var D = {
        "Mahsulot qidirish...": ['Поиск товаров...', 'Search products...'],
        'Barchasi': ['Все', 'All'],
        'Elektronika': ['Электроника', 'Electronics'],
        'Kiyim': ['Одежда', 'Clothing'],
        'Poyabzallar': ['Обувь', 'Shoes'],
        'Aksessuarlar': ['Аксессуары', 'Accessories'],
        'Parfyumeriya': ['Парфюмерия', 'Perfume'],
        "Go'zallik": ['Красота', 'Beauty'],
        'Maishiy texnika': ['Бытовая техника', 'Appliances'],
        'Salomatlik': ['Здоровье', 'Health'],
        'Bolalar': ['Детям', 'Kids'],
        'Sport': ['Спорт', 'Sports'],
        'Kitoblar': ['Книги', 'Books'],
        'Avto': ['Авто', 'Auto'],
        'Uy uchun': ['Для дома', 'Home'],
        "Sovg'alar": ['Подарки', 'Gifts'],
        'Boshqa': ['Другое', 'Other'],
        "Yangi yil sovg'alari": ['Новогодние подарки', 'New Year gifts'],
        '100 minggacha': ['До 100 тыс.', 'Under 100k'],
        '200 minggacha': ['До 200 тыс.', 'Under 200k'],
        "Sovg'aga zo'r": ['Отличный подарок', 'Great gift'],
        'Sotib olish': ['Купить', 'Buy'],
        'Mavsumiy chegirmalar': ['Сезонные скидки', 'Seasonal deals'],
        "Eng ko'p sotilganlar": ['Самые продаваемые', 'Best sellers'],
        'Yangi kelganlar': ['Новинки', 'New arrivals'],
        "Oxirgi ko'rilganlar": ['Недавно просмотренные', 'Recently viewed'],
        'Nega MaxiMarket?': ['Почему MaxiMarket?', 'Why MaxiMarket?'],
        "Mahsulotni qo'lingizga olgach to'laysiz": ['Оплата при получении', 'Pay on delivery'],
        "Butun O'zbekiston bo'ylab yetkazamiz": ['Доставляем по всему Узбекистану', 'We deliver across Uzbekistan'],
        'Yetkazish 1–4 kunda': ['Доставка за 1–4 дня', 'Delivery in 1–4 days'],
        'Savollar uchun Telegram bot: @MaxiMarketUzbot': ['Вопросы: Telegram-бот @MaxiMarketUzbot', 'Questions: Telegram bot @MaxiMarketUzbot'],
        "Hozircha mahsulotlar yo'q": ['Пока нет товаров', 'No products yet'],
        "Xatolik. Qayta urinib ko'ring.": ['Ошибка. Попробуйте ещё раз.', 'Error. Please try again.'],
        'Bugungi chegirma': ['Скидка дня', 'Deal of the day'],
        'Saralanganlar': ['Избранное', 'Favorites'],
        "Saralanganlar bo'sh. Mahsulotdagi yurakchani bosing.": ['В избранном пусто. Нажмите на сердечко у товара.', 'No favorites yet. Tap the heart on a product.'],
        'Mahsulot topilmadi': ['Товары не найдены', 'No products found'],
        "Barcha mahsulotlar ko'rsatildi": ['Показаны все товары', 'All products shown'],
        "Yana ko'rish": ['Показать ещё', 'Show more'],
        'Aksiya tugashiga:': ['До конца акции:', 'Sale ends in:'],
        'KUN': ['ДНЕЙ', 'DAYS'], 'SOAT': ['ЧАСОВ', 'HOURS'], 'DAQIQA': ['МИНУТ', 'MIN'], 'SONIYA': ['СЕКУНД', 'SEC'],
        "To'liq ismi sharif *": ['Имя и фамилия *', 'Full name *'],
        "To'liq ismi sharif": ['Имя и фамилия', 'Full name'],
        'Telefon raqamingiz *': ['Ваш номер телефона *', 'Your phone number *'],
        "O'lchamni tanlang:": ['Выберите размер:', 'Choose a size:'],
        'Rangni tanlang:': ['Выберите цвет:', 'Choose a color:'],
        'Tasdiqlash': ['Подтвердить', 'Confirm'],
        'Omborda:': ['В наличии:', 'In stock:'],
        'Omborda:': ['В наличии:', 'In stock:'],
        'Sotilgan:': ['Продано:', 'Sold:'],
        'Sotilgan:': ['Продано:', 'Sold:'],
        'dona': ['шт.', 'pcs'],
        "so'm": ['сум', 'UZS'],
        "O'zbekiston bo'ylab yetkazib beramiz | Qo'lingizga olgach keyin to'lov qilasiz":
            ['Доставка по всему Узбекистану | Оплата при получении', 'Delivery across Uzbekistan | Pay on delivery'],
        "O'zbekiston bo'ylab yetkazib beramiz | Qo'lingizga olgach to'lov qilasiz":
            ['Доставка по всему Узбекистану | Оплата при получении', 'Delivery across Uzbekistan | Pay on delivery'],
        'Sizga yoqishi mumkin': ['Вам может понравиться', 'You may also like'],
        'Bosh sahifa': ['Главная', 'Home'],
        'Bosh sahifa': ['Главная', 'Home'],
        "Bosh sahifaga o'tish": ['На главную', 'Go to home page'],
        'Ism kamida 4 harf!': ['Имя: минимум 4 буквы!', 'Name must be at least 4 letters!'],
        "Telefon to'liq emas!": ['Номер телефона неполный!', 'Phone number is incomplete!'],
        "O'lchamni tanlang!": ['Выберите размер!', 'Choose a size!'],
        'Rangni tanlang!': ['Выберите цвет!', 'Choose a color!'],
        'Buyurtmangiz qabul qilindi!': ['Ваш заказ принят!', 'Your order has been received!'],
        'Buyurtmangiz qabul qilindi!': ['Ваш заказ принят!', 'Your order has been received!'],
        "Buyurtmangiz qabul qilindi!\n\nTez orada operatorlarimiz siz bilan bog'lanadi.":
            ['Ваш заказ принят!\n\nНаш оператор скоро свяжется с вами.', 'Your order has been received!\n\nOur operator will contact you shortly.'],
        'Yuborilmoqda...': ['Отправка...', 'Sending...'],
        'Tarmoq xatosi': ['Ошибка сети', 'Network error'],
        'Buyurtma berish': ['Оформить заказ', 'Place order'],
        'Buyurtma berish': ['Оформить заказ', 'Order now'],
        'Yuklanmoqda…': ['Загрузка…', 'Loading…'],
        "MaxiMarket ilovasini telefoningizga o'rnating — tezroq kiring":
            ['Установите приложение MaxiMarket — так быстрее', 'Install the MaxiMarket app — it’s faster'],
        "O'rnatish": ['Установить', 'Install'],
        'internet magazin': ['интернет-магазин', 'online store'],
        'PIN-kodni kiriting': ['Введите PIN-код', 'Enter your PIN'],
        'Unutdim': ['Забыл', 'Forgot'],
        // hudud oynasi
        'Buyurtmani qayerga yetkazamiz': ['Куда доставить заказ', 'Where should we deliver?'],
        'Hududingizni tanlang: yetkazib berish narxi va muddati.': ['Выберите регион: стоимость и срок доставки.', 'Choose your region: delivery cost and time.'],
        'Toshkent shahar': ['г. Ташкент', 'Tashkent city'],
        "Farg'ona": ['Фергана', 'Fergana'],
        'Toshkent viloyati': ['Ташкентская область', 'Tashkent region'],
        'Sirdaryo': ['Сырдарья', 'Syrdarya'],
        'Surxondaryo': ['Сурхандарья', 'Surkhandarya'],
        'Samarqand': ['Самарканд', 'Samarkand'],
        'Namangan': ['Наманган', 'Namangan'],
        'Navoiy': ['Навои', 'Navoi'],
        'Qashqadaryo': ['Кашкадарья', 'Kashkadarya'],
        "Qoraqalpog'iston": ['Каракалпакстан', 'Karakalpakstan'],
        'Jizzax': ['Джизак', 'Jizzakh'],
        'Buxoro': ['Бухара', 'Bukhara'],
        'Andijon': ['Андижан', 'Andijan'],
        'Xorazm': ['Хорезм', 'Khorezm'],
        'Yetkazib berish hududi': ['Регион доставки', 'Delivery region'],
        'Profil': ['Профиль', 'Profile'],
        'Yopish': ['Закрыть', 'Close'],
        'Til': ['Язык', 'Language'],
        // Yangi yil
        'Yangi yilga qoldi:': ['До Нового года:', 'Until New Year:'],
        'Yangi yilingiz bilan!': ['С Новым годом!', 'Happy New Year!'],
        'Bayram chegirmalari davom etmoqda': ['Праздничные скидки продолжаются', 'Holiday discounts continue'],
        'Yangi yilgacha yetib kelishi uchun 27-dekabrgacha buyurtma bering (yetkazish 1–4 kun)':
            ['Чтобы получить до Нового года, закажите до 27 декабря (доставка 1–4 дня)', 'Order by December 27 to receive it before New Year (delivery 1–4 days)'],
        'Yangi yilingiz bilan! Buyurtmangiz qabul qilindi': ['С Новым годом! Ваш заказ принят', 'Happy New Year! Your order has been received'],
        // profil
        'Xush kelibsiz!': ['Добро пожаловать!', 'Welcome!'],
        "MaxiMarket: O'zbekiston bo'ylab yetkazib berish": ['MaxiMarket: доставка по всему Узбекистану', 'MaxiMarket: delivery across Uzbekistan'],
        'Yetkazib berish narxi va muddati': ['Стоимость и срок доставки', 'Delivery cost and time'],
        'Xarid qilish': ['Покупки', 'Shop'],
        'Barcha mahsulotlar va chegirmalar': ['Все товары и скидки', 'All products and deals'],
        'Telegram bot': ['Telegram-бот', 'Telegram bot'],
        'Buyurtma va savollar': ['Заказы и вопросы', 'Orders and questions'],
        'Telegram kanal': ['Telegram-канал', 'Telegram channel'],
        'Yangi mahsulotlar va aksiyalar': ['Новинки и акции', 'New products and deals'],
        'Maxfiylik siyosati': ['Политика конфиденциальности', 'Privacy policy'],
        'Mahsulot rasmi': ['Фото товара', 'Product photo'],
        'Oldingi': ['Назад', 'Previous'],
        'Keyingi': ['Далее', 'Next']
    };

    function norm(s) { return s.replace(/[‘’ʻʼ`]/g, "'").replace(/[ \t]+/g, ' ').trim(); }
    var N = {};
    for (var k in D) if (Object.prototype.hasOwnProperty.call(D, k)) N[norm(k)] = D[k];
    var idx = lang === 'ru' ? 0 : 1;

    // o'zgaruvchan qismli yozuvlar
    var R = [
        [/^Yana ko'rish \((\d+) ta qoldi\)$/, function (m) { return lang === 'ru' ? 'Показать ещё (осталось ' + m[1] + ')' : 'Show more (' + m[1] + ' left)'; }],
        [/^(\d+) kun (\d\d:\d\d:\d\d)$/, function (m) { return m[1] + (lang === 'ru' ? ' дн. ' : ' d ') + m[2]; }],
        [/^([\d\s.,]+) so'm · (\d+) kungacha$/, function (m) {
            return lang === 'ru' ? m[1].trim() + ' сум · до ' + m[2] + ' дн.' : m[1].trim() + ' UZS · up to ' + m[2] + (m[2] === '1' ? ' day' : ' days');
        }],
        [/^([\d\s.,]+) so'm$/, function (m) { return m[1].trim() + (lang === 'ru' ? ' сум' : ' UZS'); }]
    ];

    function t(s) {
        if (lang === 'uz' || s == null) return s;
        var str = String(s), key = norm(str);
        if (!key) return str;
        var hit = N[key];
        if (hit) return hit[idx];
        for (var i = 0; i < R.length; i++) {
            var m = key.match(R[i][0]);
            if (m) return R[i][1](m);
        }
        return str;
    }

    function trText(node) {
        var v = node.nodeValue;
        if (!v || !/[A-Za-z]/.test(v)) return;
        var out = t(v);
        if (out !== v && norm(out) !== norm(v)) {
            var lead = v.match(/^\s*/)[0], trail = v.match(/\s*$/)[0];
            node.nodeValue = lead + out + trail;
        }
    }

    var ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
    function trEl(el) {
        for (var i = 0; i < ATTRS.length; i++) {
            var a = el.getAttribute && el.getAttribute(ATTRS[i]);
            if (a) { var o = t(a); if (o !== a) el.setAttribute(ATTRS[i], o); }
        }
    }

    function walk(root) {
        if (!root) return;
        if (root.nodeType === 3) { trText(root); return; }
        if (root.nodeType !== 1) return;
        var tag = root.nodeName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') return;
        trEl(root);
        var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null);
        var n;
        while ((n = w.nextNode())) {
            if (n.nodeType === 3) {
                var p = n.parentNode && n.parentNode.nodeName;
                if (p !== 'SCRIPT' && p !== 'STYLE' && p !== 'TEXTAREA') trText(n);
            } else trEl(n);
        }
    }

    // ---------- til tanlash tugmasi ----------
    function code() { for (var i = 0; i < LANGS.length; i++) if (LANGS[i][0] === lang) return LANGS[i][2]; return 'UZ'; }

    function setLang(l) {
        try { localStorage.setItem('mm_lang', l); } catch (e) {}
        location.reload();
    }

    function closeMenu() { var m = document.getElementById('lang-menu'); if (m) m.remove(); }

    function openMenu(anchor) {
        closeMenu();
        var m = document.createElement('div');
        m.id = 'lang-menu';
        m.className = 'lang-menu';
        m.setAttribute('role', 'menu');
        LANGS.forEach(function (L) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'lang-item' + (L[0] === lang ? ' active' : '');
            b.setAttribute('role', 'menuitemradio');
            b.setAttribute('aria-checked', L[0] === lang ? 'true' : 'false');
            b.textContent = L[1];
            b.addEventListener('click', function () { if (L[0] !== lang) setLang(L[0]); else closeMenu(); });
            m.appendChild(b);
        });
        document.body.appendChild(m);
        var r = anchor.getBoundingClientRect();
        m.style.top = (r.bottom + window.scrollY + 6) + 'px';
        m.style.right = Math.max(8, document.documentElement.clientWidth - r.right) + 'px';
    }

    document.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-act="lang"]');
        if (b) { e.preventDefault(); if (document.getElementById('lang-menu')) closeMenu(); else openMenu(b); return; }
        if (!(e.target.closest && e.target.closest('#lang-menu'))) closeMenu();
    });

    function paintCodes() {
        var els = document.querySelectorAll('[data-lang-code]');
        for (var i = 0; i < els.length; i++) els[i].textContent = code();
        els = document.querySelectorAll('[data-lang-name]');
        for (i = 0; i < els.length; i++) for (var j = 0; j < LANGS.length; j++) if (LANGS[j][0] === lang) els[i].textContent = LANGS[j][1];
    }

    window.MMLang = { lang: lang, t: t, set: setLang };
    window.t = t;
    document.documentElement.lang = lang;

    function start() {
        paintCodes();
        if (lang === 'uz') return;
        walk(document.body);
        var obs = new MutationObserver(function (list) {
            for (var i = 0; i < list.length; i++) {
                var r = list[i];
                if (r.type === 'characterData') trText(r.target);
                else if (r.type === 'attributes') trEl(r.target);
                else for (var j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]);
            }
        });
        obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
