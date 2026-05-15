// ==================== НАСТРОЙКИ ДЛЯ ВАШИХ ФОТО ====================
// ⭐ ЗДЕСЬ ВЫ МОЖЕТЕ ВСТАВИТЬ СВОИ ПУТИ К ФОТОГРАФИЯМ ⭐
const posters = {
    default: "./img/11161218.jpg",
    "ДОМОВЕНОК КУЗЯ 2": "./img/Кузя 2.jpg",
    "КРИК 7": "./img/крик.png",
    "НАСЛЕДНИК": "./img/наследник.png",
    "ГОРНИЧНАЯ": "./img/горничная.png",
    "НА ЦЕПИ": "./img/на цепи.png",
    "ГРОЗОВОЙ ПЕРЕВАЛ": "./img/грозовой перевал.png",
    "БЛЕФ": "./img/блеф.jpg",
    "КОСМОБОЙЦЫ": "./img/космобойцы.jpg",
    "ПОБЕГ ИЗ ТЮРЬМЫ": "./img/побег из тюрьмы.jpg",
    "ЛЮБОВЬ И ГРОМ": "./img/любовь и гром.jpg"
};

// ---------- ГЛОБАЛЬНОЕ СОСТОЯНИЕ ПОЛЬЗОВАТЕЛЯ ----------
let currentUser = null;

function loadUserFromStorage() {
    const stored = localStorage.getItem('kinomax_app_user');
    if (stored) {
        try {
            currentUser = JSON.parse(stored);
            if (!currentUser.history) currentUser.history = [];
        } catch (e) {
            currentUser = null;
        }
    } else {
        currentUser = null;
    }
    renderProfileApp();
}

function saveUserToStorage() {
    if (currentUser) {
        localStorage.setItem('kinomax_app_user', JSON.stringify(currentUser));
    } else {
        localStorage.removeItem('kinomax_app_user');
    }
    renderProfileApp();
}

function registerUser(fullName, phone, email, password) {
    if (!fullName || !phone || !email || !password) {
        showModal("❌ Заполните все поля!");
        return false;
    }
    if (currentUser && currentUser.email === email) {
        showModal("Пользователь с таким email уже зарегистрирован");
        return false;
    }
    const newUser = {
        id: Date.now(),
        fullName,
        phone,
        email,
        password,
        bonus: 500,
        history: [{
            type: "Начисление",
            amount: "+500 бонусов",
            date: new Date().toLocaleString(),
            desc: "Приветственный бонус"
        }]
    };
    currentUser = newUser;
    saveUserToStorage();
    showModal(`✅ Добро пожаловать, ${fullName}! Вам начислено 500 бонусов.`);
    return true;
}

function loginUser(email, password) {
    if (!email || !password) {
        showModal("Введите email и пароль");
        return false;
    }
    const stored = localStorage.getItem('kinomax_app_user');
    if (stored) {
        const user = JSON.parse(stored);
        if (user.email === email && user.password === password) {
            currentUser = user;
            saveUserToStorage();
            showModal(`👋 С возвращением, ${user.fullName}!`);
            return true;
        }
    }
    showModal("Неверный email или пароль. Зарегистрируйтесь.");
    return false;
}

function logoutUser() {
    currentUser = null;
    localStorage.removeItem('kinomax_app_user');
    showModal("Вы вышли из аккаунта");
    renderProfileApp();
}

function addBonusTransaction(description, amountChange) {
    if (!currentUser) return;
    currentUser.bonus += amountChange;
    currentUser.history.unshift({
        type: amountChange >= 0 ? "Начисление" : "Списание",
        amount: (amountChange >= 0 ? `+${amountChange}` : `${amountChange}`) + " бон.",
        date: new Date().toLocaleString(),
        desc: description
    });
    if (currentUser.history.length > 15) currentUser.history.pop();
    saveUserToStorage();
}

function renderProfileApp() {
    const root = document.getElementById('profileRoot');
    if (!root) return;

    if (!currentUser) {
        root.innerHTML = `
            <div class="glass-card">
                <div class="auth-tabs" id="authTabsContainer">
                    <button class="auth-switch active-auth" data-auth="login">Вход</button>
                    <button class="auth-switch" data-auth="register">Регистрация</button>
                </div>
                <div id="authFormContainer"></div>
            </div>
        `;

        const loginFormHtml = `
            <div class="auth-form">
                <div class="input-group"><input type="email" id="loginEmail" placeholder="Email"></div>
                <div class="input-group"><input type="password" id="loginPassword" placeholder="Пароль"></div>
                <button class="btn-gold" id="doLoginBtn">Войти</button>
            </div>
        `;

        const registerFormHtml = `
            <div class="auth-form">
                <div class="input-group"><input type="text" id="regName" placeholder="ФИО"></div>
                <div class="input-group"><input type="tel" id="regPhone" placeholder="Телефон"></div>
                <div class="input-group"><input type="email" id="regEmail" placeholder="Email"></div>
                <div class="input-group"><input type="password" id="regPassword" placeholder="Пароль"></div>
                <button class="btn-gold" id="doRegisterBtn">Зарегистрироваться</button>
            </div>
        `;

        const container = document.getElementById('authFormContainer');
        const updateForm = (mode) => {
            container.innerHTML = mode === 'login' ? loginFormHtml : registerFormHtml;

            document.getElementById('doLoginBtn')?.addEventListener('click', () => {
                const email = document.getElementById('loginEmail')?.value;
                const pwd = document.getElementById('loginPassword')?.value;
                loginUser(email, pwd);
            });

            document.getElementById('doRegisterBtn')?.addEventListener('click', () => {
                const name = document.getElementById('regName')?.value;
                const phone = document.getElementById('regPhone')?.value;
                const email = document.getElementById('regEmail')?.value;
                const pwd = document.getElementById('regPassword')?.value;
                registerUser(name, phone, email, pwd);
            });
        };

        updateForm('login');

        const loginTab = document.querySelector('[data-auth="login"]');
        const regTab = document.querySelector('[data-auth="register"]');

        if (loginTab && regTab) {
            loginTab.addEventListener('click', () => {
                loginTab.classList.add('active-auth');
                regTab.classList.remove('active-auth');
                updateForm('login');
            });
            regTab.addEventListener('click', () => {
                regTab.classList.add('active-auth');
                loginTab.classList.remove('active-auth');
                updateForm('register');
            });
        }
        return;
    }

    const historyHtml = currentUser.history && currentUser.history.length
        ? currentUser.history.map(item => `
            <div class="history-item">
                <span>${item.desc}</span>
                <span style="color:#ffcd7e;">${item.amount}</span>
                <span style="font-size:12px;">${item.date}</span>
            </div>
        `).join('')
        : '<div class="history-item">Нет операций</div>';

    root.innerHTML = `
        <div class="glass-card">
            <div class="profile-header">
                <div>
                    <h2 style="color:#ffcd7e;">${currentUser.fullName}</h2>
                    <p style="color:#9ca3c7;">${currentUser.email} | ${currentUser.phone}</p>
                </div>
                <div class="bonus-badge">🎁 ${currentUser.bonus} бонусов</div>
            </div>
            <div style="margin: 20px 0;">
                <button class="btn-gold" id="addDemoBonusBtn" style="margin-right:12px;">➕ +100 бонусов (демо)</button>
                <button class="btn-gold" id="buyTicketBonusDemo" style="background:#2a2f3f; color:#ffcd7e;">🎟 Купить билет ( -50 бонусов)</button>
            </div>
            <div>
                <h4>📜 История операций</h4>
                <div class="history-list">${historyHtml}</div>
            </div>
            <div style="margin-top: 28px;">
                <button class="personal-btn" id="logoutFinalBtn" style="background:#ff5a5a20; color:#ff9f7e;">Выйти из аккаунта</button>
            </div>
        </div>
    `;

    document.getElementById('addDemoBonusBtn')?.addEventListener('click', () => {
        addBonusTransaction("Акция: бонус за визит", 100);
        showModal("+100 бонусов начислено!");
    });

    document.getElementById('buyTicketBonusDemo')?.addEventListener('click', () => {
        if (currentUser.bonus >= 50) {
            addBonusTransaction("Покупка билета (скидка бонусами)", -50);
            showModal("Билет успешно куплен! Списано 50 бонусов.");
        } else {
            showModal("Недостаточно бонусов.");
        }
    });

    document.getElementById('logoutFinalBtn')?.addEventListener('click', () => logoutUser());
}

// ---------- ДАННЫЕ ДЛЯ ФИЛЬМОВ ----------
function getMoviePoster(title) {
    return posters[title] || posters.default;
}

const moviesWithSessions = [
    { title: "ДОМОВЕНОК КУЗЯ 2", rating: "8.7", duration: "98 мин", genre: "Комедия", sessions: ["10:00", "12:30", "15:00", "17:45", "20:20", "22:55"] },
    { title: "КРИК 7", rating: "8.5", duration: "112 мин", genre: "Ужасы", sessions: ["11:00", "13:45", "16:30", "19:15", "22:00", "00:10"] },
    { title: "НАСЛЕДНИК", rating: "8.3", duration: "135 мин", genre: "Драма", sessions: ["10:30", "14:00", "17:20", "20:40", "23:50"] },
    { title: "ГОРНИЧНАЯ", rating: "7.9", duration: "104 мин", genre: "Детектив", sessions: ["12:00", "15:15", "18:30", "21:45"] },
    { title: "НА ЦЕПИ", rating: "7.6", duration: "118 мин", genre: "Боевик", sessions: ["11:20", "14:40", "18:00", "21:20", "23:40"] },
    { title: "ГРОЗОВОЙ ПЕРЕВАЛ", rating: "7.8", duration: "125 мин", genre: "Мелодрама", sessions: ["13:00", "16:10", "19:30", "22:45"] },
    { title: "БЛЕФ", rating: "8.2", duration: "95 мин", genre: "Комедия", sessions: ["09:50", "12:10", "14:50", "17:30", "20:15", "22:50"] },
    { title: "КОСМОБОЙЦЫ", rating: "8.0", duration: "110 мин", genre: "Фантастика", sessions: ["11:40", "14:20", "17:10", "20:00", "22:40"] },
    { title: "ПОБЕГ ИЗ ТЮРЬМЫ", rating: "8.9", duration: "122 мин", genre: "Триллер", sessions: ["12:15", "15:35", "18:55", "21:30", "00:00"] },
    { title: "ЛЮБОВЬ И ГРОМ", rating: "7.5", duration: "108 мин", genre: "Романтика", sessions: ["10:20", "13:30", "16:45", "20:10"] }
];

function renderScheduleNow() {
    const container = document.getElementById('moviesScheduleContainer');
    if (!container) return;
    container.innerHTML = '';

    moviesWithSessions.forEach(movie => {
        const card = document.createElement('div');
        card.className = 'movie-schedule-card';

        let sessionsHtml = `<div class="session-times">`;
        movie.sessions.forEach(s => {
            sessionsHtml += `<span class="time-slot" data-time="${s}" data-movie="${movie.title}">${s}</span>`;
        });
        sessionsHtml += `</div>`;

        const posterPath = getMoviePoster(movie.title);

        card.innerHTML = `
            <img class="movie-poster" src="${posterPath}" alt="${movie.title}" onerror="this.src='${posters.default}'; this.onerror=null;">
            <div class="movie-info">
                <div class="movie-header">
                    <span class="movie-title-large">${movie.title}</span>
                    <span class="rating-badge">⭐ ${movie.rating}/10</span>
                </div>
                <div class="movie-meta">
                    <span>⏱ ${movie.duration}</span>
                    <span>🎭 ${movie.genre}</span>
                </div>
                ${sessionsHtml}
            </div>
        `;

        card.addEventListener('click', (e) => {
            if (e.target.classList && !e.target.classList.contains('time-slot')) {
                showModal(`${movie.title}\n⭐ Рейтинг: ${movie.rating} | Длительность: ${movie.duration}\nЖанр: ${movie.genre}\nДоступные сеансы: ${movie.sessions.join(', ')}`);
            }
        });

        container.appendChild(card);
    });

    document.querySelectorAll('.time-slot').forEach(el => {
        el.addEventListener('click', (e) => {
            e.stopPropagation();
            const movieTitle = el.getAttribute('data-movie');
            const time = el.getAttribute('data-time');
            showModal(`✅ Билет на фильм "${movieTitle}" на ${time} успешно добавлен в корзину!`);
        });
    });
}

function initOffersLoyaltyButtons() {
    document.getElementById('getLoyaltyCardBtn')?.addEventListener('click', () => showModal('Мультикарта оформлена! +500 бонусов на счёт.'));
    document.getElementById('bonusRuleBtn')?.addEventListener('click', () => showModal('Как копить: 1 билет = 5-15% бонусами.'));
    document.getElementById('spendBonusBtn')?.addEventListener('click', () => showModal('Тратить бонусы можно на билеты (до 90% стоимости) и в баре (до 50%).'));
    document.getElementById('certificateBtn')?.addEventListener('click', () => document.getElementById('nominalModal').classList.add('active-modal'));
    document.getElementById('childTicketBtn')?.addEventListener('click', () => showModal('Детский билет со скидкой 50% добавлен.'));
    document.getElementById('familyOffer')?.addEventListener('click', () => showModal('Семейная скидка 30%: 2 взрослых + 2 детей.'));
    document.getElementById('multicardMoreBtn')?.addEventListener('click', () => showModal('Мультикарта Premium: 20% кешбэка по выходным.'));
    document.getElementById('regBonusTag')?.addEventListener('click', () => {
        activateTab('profile');
        showModal('Зарегистрируйтесь и получите 500 бонусов!');
    });
}

function renderSoon() {
    const soonList = ["✨ Домовенок 3: возвращение — 15 июня", "🔥 Крик 8: Новая глава — 22 июня", "🎬 Наследник: Начало — 29 июня", "🎸 Горячий тур: концерт в кино — 5 июля", "⭐ Супергеройский замес — 12 июля"];
    const container = document.getElementById('soonGrid');
    if (container) {
        container.innerHTML = soonList.map(s => `<div class="movie-schedule-card" style="margin:0 0 12px 0; cursor:pointer;">${s}</div>`).join('');
    }
    document.querySelectorAll('#soonGrid .movie-schedule-card').forEach(el => {
        el.addEventListener('click', () => showModal(`Премьера: ${el.innerText}. Скоро в прокате!`));
    });
}

function renderUnified() {
    const items = [
        { type: "КИНОТЕАТР", name: "Киномакс Москва (Авиапарк)", desc: "IMAX, 9 залов", extra: "м. ЦСКА" },
        { type: "КОНЦЕРТ", name: "Рок-хиты 90-х", desc: "Видеоконцерт на экране", extra: "5 июня" },
        { type: "НОВОСТЬ", name: "Новый зал Dolby Atmos", desc: "Погружение в звук", extra: "Спеццена" },
        { type: "КИНОТЕАТР", name: "Киномакс Казань", desc: "4DX, VIP lounge", extra: "Мега ТЦ" },
        { type: "КОНЦЕРТ", name: "Симфония Ханса Циммера", desc: "Живой оркестр", extra: "20 июня" },
        { type: "НОВОСТЬ", name: "Встреча с режиссёром «Наследник»", desc: "Q&A сессия", extra: "30 мая" }
    ];
    const container = document.getElementById('unifiedContainer');
    if (container) {
        container.innerHTML = items.map(i => `
            <div class="movie-schedule-card" style="margin:0;">
                <div style="background:#f9b43a20; display:inline-block; padding:4px 12px; border-radius:20px;">${i.type}</div>
                <h4 style="margin:10px 0 5px;">${i.name}</h4>
                <p>${i.desc}</p>
                <small>📍 ${i.extra}</small>
            </div>
        `).join('');
    }
    document.querySelectorAll('#unifiedContainer .movie-schedule-card').forEach(el => {
        el.addEventListener('click', () => showModal(`Подробнее: ${el.innerText.split('\n')[0]}. Контакты на сайте.`));
    });
}

function renderActions() {
    const acts = ["🔥 Понедельник - билеты 199₽", "🍿 Попкорн-дуэт: 2 по цене 1", "🎂 Именинникам скидка 25%", "🎓 Студентам 20% по будням до 16:00"];
    const container = document.getElementById('actionsGrid');
    if (container) {
        container.innerHTML = acts.map(a => `<div class="movie-schedule-card" style="margin:0 0 12px;">✨ ${a}</div>`).join('');
    }
    document.querySelectorAll('#actionsGrid .movie-schedule-card').forEach(el => {
        el.addEventListener('click', () => showModal(`Акция: ${el.innerText}. Действует во всех кинотеатрах.`));
    });
}

function renderCafe() {
    const menu = ["🍿 Классический попкорн + напиток — 350₽", "🌭 Хот-дог с сырным соусом — 290₽", "🍦 Мороженое Baskin Robbins — 210₽", "🍷 Крафтовое пиво — 380₽"];
    const container = document.getElementById('cafeMenuContainer');
    if (container) {
        container.innerHTML = menu.map(m => `<div class="movie-schedule-card" style="margin:0 0 12px;">${m}</div>`).join('');
    }
    document.querySelectorAll('#cafeMenuContainer .movie-schedule-card').forEach(el => {
        el.addEventListener('click', () => showModal(`Заказ: ${el.innerText}. Добавлено.`));
    });
}


// ---------- ДИНАМИЧЕСКОЕ ИЗМЕНЕНИЕ ДИЗАЙНА И ФОТО ----------
const themes = {
    scheduleNow: { bg: "./img/Screenshot_20260323_102131 1.png", accent: "#f9b43a", accentText: "#ffdf8c", gradStart: "#f9b43a", gradEnd: "#ffdd77", title: "КИНОМАКС — СЕАНСЫ" },
    offersLoyalty: { bg: "./img/online-shopping-bonuses-online-store-phone-vector-illustration_647843-324.avif", accent: "#e67e22", accentText: "#f5b041", gradStart: "#e67e22", gradEnd: "#f39c12", title: "КИНОМАКС — ПРЕДЛОЖЕНИЯ" },
    soon: { bg: "./img/Screenshot_20260323_102131 1.png", accent: "#3498db", accentText: "#85c1e9", gradStart: "#2980b9", gradEnd: "#3498db", title: "КИНОМАКС — СКОРО В ПРОКАТЕ" },
    media: { bg: "./img/Screenshot_20260323_102131 1.png", accent: "#9b59b6", accentText: "#d2b4de", gradStart: "#8e44ad", gradEnd: "#9b59b6", title: "КИНОМАКС — СОБЫТИЯ" },
    action: { bg: "./img/online-shopping-bonuses-online-store-phone-vector-illustration_647843-324.avif", accent: "#e74c3c", accentText: "#f1948a", gradStart: "#c0392b", gradEnd: "#e74c3c", title: "КИНОМАКС — АКЦИИ" },
    vip: { bg: "./img/Screenshot_20260323_102131 1.png", accent: "#f1c40f", accentText: "#f9e79f", gradStart: "#f39c12", gradEnd: "#f1c40f", title: "КИНОМАКС — VIP ЗАЛЫ" },
    cafe: { bg: "./img/1.png", accent: "#2ecc71", accentText: "#a9dfbf", gradStart: "#27ae60", gradEnd: "#2ecc71", title: "КИНОМАКС — КАФЕ & БАР" },
    profile: { bg: "./img/online-shopping-bonuses-online-store-phone-vector-illustration_647843-324.avif", accent: "#e84393", accentText: "#f5b7d5", gradStart: "#c44569", gradEnd: "#e84393", title: "КИНОМАКС — ПРОФИЛЬ" }
};

function applyTheme(themeKey) {
    const theme = themes[themeKey] || themes.scheduleNow;
    const root = document.documentElement;

    root.style.setProperty('--accent-color', theme.accent);
    root.style.setProperty('--accent-text', theme.accentText);
    root.style.setProperty('--grad-start', theme.gradStart);
    root.style.setProperty('--grad-end', theme.gradEnd);

    const r = parseInt(theme.accent.slice(1, 3), 16);
    const g = parseInt(theme.accent.slice(3, 5), 16);
    const b = parseInt(theme.accent.slice(5, 7), 16);
    root.style.setProperty('--accent-glow', `rgba(${r}, ${g}, ${b}, 0.3)`);
    root.style.setProperty('--card-hover-border', theme.accent);
    root.style.setProperty('--btn-hover', theme.accent);

    const bgImg = document.getElementById('dynamicBgImage');
    if (bgImg) {
        bgImg.style.opacity = '0';
        setTimeout(() => {
            bgImg.src = theme.bg;
            bgImg.onload = () => bgImg.style.opacity = '1';
            bgImg.onerror = () => { bgImg.style.opacity = '1'; };
        }, 200);
    }

    const logoElem = document.querySelector('.logo');
    if (logoElem) logoElem.textContent = theme.title;
}

// ---------- УПРАВЛЕНИЕ ТАБАМИ ----------
const sectionsMap = {
    scheduleNow: 'scheduleNowTab',
    offersLoyalty: 'offersLoyaltyTab',
    soon: 'soonTab',
    media: 'mediaTab',
    action: 'actionTab',
    vip: 'vipTab',
    cafe: 'cafeTab',
    profile: 'profileTab'
};

function activateTab(tabId) {
    Object.values(sectionsMap).forEach(id => {
        const sec = document.getElementById(id);
        if (sec) sec.classList.remove('active-section');
    });

    const target = document.getElementById(sectionsMap[tabId]);
    if (target) target.classList.add('active-section');

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-tab') === tabId) btn.classList.add('active');
    });

    switch (tabId) {
        case 'scheduleNow':
            renderScheduleNow();
            applyTheme('scheduleNow');
            break;
        case 'offersLoyalty':
            initOffersLoyaltyButtons();
            applyTheme('offersLoyalty');
            break;
        case 'soon':
            renderSoon();
            applyTheme('soon');
            break;
        case 'media':
            renderUnified();
            applyTheme('media');
            break;
        case 'action':
            renderActions();
            applyTheme('action');
            break;
        case 'cafe':
            renderCafe();
            applyTheme('cafe');
            break;
        case 'vip':
            renderCafe();
            document.getElementById('vipBtnBook')?.addEventListener('click', () => showModal('VIP зал: бронирование по телефону 8-800-555-35-35'));
            applyTheme('vip');
            break;
        case 'profile':
            renderProfileApp();
            applyTheme('profile');
            break;
    }
}

// ---------- ИНИЦИАЛИЗАЦИЯ ----------
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const t = btn.getAttribute('data-tab');
        if (sectionsMap[t]) activateTab(t);
    });
});

document.getElementById('personalBtn')?.addEventListener('click', () => activateTab('profile'));

window.showModal = (msg) => {
    document.getElementById('modalMessage').innerText = msg;
    document.getElementById('simpleModal').classList.add('active-modal');
};

document.getElementById('closeModalBtn')?.addEventListener('click', () => {
    document.getElementById('simpleModal').classList.remove('active-modal');
});

document.getElementById('closeNominalModal')?.addEventListener('click', () => {
    document.getElementById('nominalModal').classList.remove('active-modal');
});

document.querySelectorAll('.time-slot[data-nom]').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const nom = e.target.getAttribute('data-nom') || e.target.innerText.replace('₽', '');
        document.getElementById('nominalModal').classList.remove('active-modal');
        showModal(`Подарочный сертификат на ${nom}₽ добавлен!`);
    });
});

document.querySelectorAll('.client-tag[data-social]').forEach(t => {
    t.addEventListener('click', () => showModal(`Мы в соцсети ${t.innerText}: @kinomax_official`));
});

// Запуск приложения
renderScheduleNow();
initOffersLoyaltyButtons();
renderSoon();
renderUnified();
renderActions();
renderCafe();
document.getElementById('vipBtnBook')?.addEventListener('click', () => showModal('VIP зал: бронирование по телефону 8-800-555-35-35'));
loadUserFromStorage();
applyTheme('scheduleNow');