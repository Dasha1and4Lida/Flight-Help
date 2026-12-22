// ================== ПОЯВЛЕНИЕ ПРИ ПРОКРУТКЕ ==================
function initReveal() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal_visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    document.querySelectorAll('.reveal:not(.reveal_visible)').forEach(el => observer.observe(el));
}

// ================== ЧАСЫ В ШАПКЕ ==================
const cl = document.getElementById('time');
const dt = document.getElementById('data');
if (cl && dt) {
    function updateClock() {
      const now = new Date();
      cl.textContent = new Intl.DateTimeFormat('ru-RU', {
        hour: '2-digit',
        minute: '2-digit'
      }).format(now);
    }

    function updateData() {
        const now2 = new Date();
        dt.textContent = new Intl.DateTimeFormat('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit'
        }).format(now2)
    }

    updateClock();
    updateData();
    setInterval(updateClock, 1000);
    setInterval(updateData, 1000);
}

// ================== ДАННЫЕ РЕЙСОВ ==================
let flights = [];

const flightI18n = {
    ru: {
        labels: { number: 'Номер рейса:', from: 'откуда:', to: 'куда:',
                  time: 'Плановое время вылета:', status: 'Статус:' },
        statuses: { delayed: 'Задержан', cancelled: 'Отменён', onTime: 'По расписанию' },
        notFound: 'Ничего не найдено'
    },
    en: {
        labels: { number: 'Flight number:', from: 'from:', to: 'to:',
                  time: 'Scheduled departure:', status: 'Status:' },
        statuses: { delayed: 'Delayed', cancelled: 'Cancelled', onTime: 'On schedule' },
        notFound: 'Nothing found'
    }
};

function langSuffix() {
    return currentLang === 'en' ? 'En' : 'Ru';
}

// ================== КАРТОЧКИ РЕЙСОВ ==================
const cardsContainer = document.getElementById('flightCards');

function createCard(f) {
    const L = flightI18n[currentLang] || flightI18n.ru;
    const s = langSuffix();

    const card = document.createElement('div');
    card.className = 'info_cardflight reveal';

    card.innerHTML = `
        <div class="info_cardflight_icon-box">
            <img src="${f.logo}" class="info_cardflight_icon" alt="Логотип авиакомпании">
        </div>
        <div class="info_cardflight_about">
            <p class="info_cardflight_about_numberflight">${L.labels.number} <span class="f-number">${f.number}</span></p>
            <p class="info_cardflight_about_from">${L.labels.from} <span class="f-from">${f['from' + s]}</span></p>
            <p class="info_cardflight_about_to">${L.labels.to} <span class="f-to">${f['to' + s]}</span></p>
            <p class="info_cardflight_about_plantime">${L.labels.time} <span class="f-time">${f.time}</span></p>
        </div>
        <img src="imgs/line.png" class="info_cardflight_line">
        <div class="info_cardflight_comment">
            <p class="info_cardflight_comment_status">${L.labels.status}<br><span class="f-status ${f.status}">${L.statuses[f.status]}</span></p>
            <p class="info_cardflight_comment_cause">${f['cause' + s]}</p>
        </div>
    `;

    card.addEventListener('click', () => {
        window.location.href = `infoscreen.html?flight=${encodeURIComponent(f.number)}`;
    });
    card.style.cursor = 'pointer';

    return card;
}

function renderFlights() {
    if (!cardsContainer) return;
    cardsContainer.innerHTML = '';
    flights.forEach(f => cardsContainer.appendChild(createCard(f)));
    initReveal();
}

// ================== РЕЗЕРВНЫЕ ДАННЫЕ (если сервер не запущен) ==================
const fallbackFlights = [
    {
        number: "5N 504", logo: "imgs/SU.png",
        fromRu: "Москва (Шереметьево)", fromEn: "Moscow (Sheremetyevo)",
        toRu: "Архангельск", toEn: "Arkhangelsk",
        fromCityRu: "Москва", fromCityEn: "Moscow",
        fromAirportRu: "Шереметьево", fromAirportEn: "Sheremetyevo",
        toCityRu: "Архангельск", toCityEn: "Arkhangelsk",
        toAirportRu: "Архангельск", toAirportEn: "Arkhangelsk",
        fromCode: "SVO", toCode: "ARH",
        airlineRu: "Аэрофлот", airlineEn: "Aeroflot",
        time: "12:10", arrTime: "13:50", status: "delayed",
        causeRu: "Задержан на 45 мин — позднее прибытие самолёта из Петрозаводска",
        causeEn: "Delayed by 45 min — late arrival of the aircraft from Petrozavodsk",
        date: "2026-12-22", fromUtc: 3, toUtc: 3
    },
    {
        number: "A4 778", logo: "imgs/FV.png",
        fromRu: "Москва (Внуково)", fromEn: "Moscow (Vnukovo)",
        toRu: "Казань", toEn: "Kazan",
        fromCityRu: "Москва", fromCityEn: "Moscow",
        fromAirportRu: "Внуково", fromAirportEn: "Vnukovo",
        toCityRu: "Казань", toCityEn: "Kazan",
        toAirportRu: "Казань", toAirportEn: "Kazan",
        fromCode: "VKO", toCode: "KZN",
        airlineRu: "Россия", airlineEn: "Rossiya",
        time: "18:45", arrTime: "20:30", status: "cancelled",
        causeRu: "Отменён по метеоусловиям, пассажирам предложен ближайший рейс A4 780 на следующий день",
        causeEn: "Cancelled due to weather, passengers offered the next flight A4 780 the following day",
        date: "2026-12-22", fromUtc: 3, toUtc: 3
    },
    {
        number: "FV 6102", logo: "imgs/A4.png",
        fromRu: "Санкт-Петербург (Пулково)", fromEn: "Saint Petersburg (Pulkovo)",
        toRu: "Москва (Шереметьево)", toEn: "Moscow (Sheremetyevo)",
        fromCityRu: "Санкт-Петербург", fromCityEn: "Saint Petersburg",
        fromAirportRu: "Пулково", fromAirportEn: "Pulkovo",
        toCityRu: "Москва", toCityEn: "Moscow",
        toAirportRu: "Шереметьево", toAirportEn: "Sheremetyevo",
        fromCode: "LED", toCode: "SVO",
        airlineRu: "Азимут", airlineEn: "Azimuth",
        time: "07:05", arrTime: "08:20", status: "onTime",
        causeRu: "Прибытие по расписанию, терминал B, посадка начнётся в 6:20",
        causeEn: "On schedule, terminal B, boarding starts at 6:20",
        date: "2026-12-22", fromUtc: 3, toUtc: 3
    },
    {
        number: "SU 111", logo: "imgs/A4.png",
        fromRu: "Москва (Шереметьево)", fromEn: "Moscow (Sheremetyevo)",
        toRu: "Санкт-Петербург (Пулково)", toEn: "Saint Petersburg (Pulkovo)",
        fromCityRu: "Москва", fromCityEn: "Moscow",
        fromAirportRu: "Шереметьево", fromAirportEn: "Sheremetyevo",
        toCityRu: "Санкт-Петербург", toCityEn: "Saint Petersburg",
        toAirportRu: "Пулково", toAirportEn: "Pulkovo",
        fromCode: "SVO", toCode: "LED",
        airlineRu: "Азимут", airlineEn: "Azimuth",
        time: "23:11", arrTime: "00:25", status: "onTime",
        causeRu: "Прибытие по расписанию, терминал A, посадка начнётся в 22:31",
        causeEn: "On schedule, terminal A, boarding starts at 22:31",
        date: "2026-12-22", fromUtc: 3, toUtc: 3
    },
    {
        number: "U6 178", logo: "imgs/U6.png",
        fromRu: "Москва (Домодедово)", fromEn: "Moscow (Domodedovo)",
        toRu: "Екатеринбург (Кольцово)", toEn: "Yekaterinburg (Koltsovo)",
        fromCityRu: "Москва", fromCityEn: "Moscow",
        fromAirportRu: "Домодедово", fromAirportEn: "Domodedovo",
        toCityRu: "Екатеринбург", toCityEn: "Yekaterinburg",
        toAirportRu: "Кольцово", toAirportEn: "Koltsovo",
        fromCode: "DME", toCode: "SVX",
        airlineRu: "Уральские авиалинии", airlineEn: "Ural Airlines",
        time: "10:20", arrTime: "12:35", status: "delayed",
        causeRu: "Задержан на 5 ч 30 мин — замена воздушного судна по техническим причинам",
        causeEn: "Delayed by 5 h 30 min — aircraft replacement due to technical reasons",
        date: "2026-12-22", fromUtc: 3, toUtc: 5
    }
];

// ================== ЗАГРУЗКА РЕЙСОВ С СЕРВЕРА ==================
async function loadFlights() {
    try {
        const res = await fetch('/api/flights');
        if (!res.ok) throw new Error('Ошибка загрузки');
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
            flights = data;
        } else {
            flights = fallbackFlights;
        }
    } catch (e) {
        console.warn('Сервер недоступен, используются локальные данные:', e);
        flights = fallbackFlights;
    }
    renderFlights();
    renderNews();
    initReveal();
    renderFlightScreen();
}

// ================== ПОИСК ==================
const input = document.getElementById('flightSearch');
const list = document.getElementById('flightList');

if (input && list) {
    function renderList(query) {
        list.innerHTML = '';
        const q = query.trim().toLowerCase();
        const L = flightI18n[currentLang] || flightI18n.ru;
        const s = langSuffix();

        const filtered = flights.filter(f =>
            f.number.toLowerCase().includes(q) ||
            f['from' + s].toLowerCase().includes(q) ||
            f['to' + s].toLowerCase().includes(q)
        );

        if (filtered.length === 0) {
            list.innerHTML = `<li class="search_item search_item_empty">${L.notFound}</li>`;
            return;
        }

        filtered.forEach(f => {
            const li = document.createElement('li');
            li.className = 'search_item';
            li.textContent = `${f.number} — ${f['from' + s]} → ${f['to' + s]}, ${f.time}`;
            li.addEventListener('click', () => {
                window.location.href = `infoscreen.html?flight=${encodeURIComponent(f.number)}`;
            });
            list.appendChild(li);
        });
    }

    input.addEventListener('focus', () => renderList(input.value));
    input.addEventListener('input', () => renderList(input.value));

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search')) list.innerHTML = '';
    });
}

// ================== СТРАНИЦА РЕЙСА ==================
const flightId = new URLSearchParams(window.location.search).get('flight');

function renderFlightScreen() {
    const el = id => document.getElementById(id);
    if (!el('card_number')) return;

    const f = flights.find(x => x.number === flightId);
    const L = flightI18n[currentLang] || flightI18n.ru;
    const s = langSuffix();

    if (!f) {
        el('card_title').textContent = L.notFound;
        return;
    }

    el('card_title').textContent = currentLang === 'en'
        ? `Flight ${f.number}`
        : `Информация о рейсе ${f.number}`;

    el('card_number').textContent = f.number;
    el('card_airline').textContent = f['airline' + s];
    el('card_from_code').textContent = f.fromCode;
    el('card_from').textContent = f['fromCity' + s];
    el('card_from_airport').textContent = f['fromAirport' + s];
    el('card_to_code').textContent = f.toCode;
    el('card_to').textContent = f['toCity' + s];
    el('card_to_airport').textContent = f['toAirport' + s];

    const statusEl = el('card_status');
    statusEl.textContent = L.statuses[f.status];
    statusEl.classList.remove('onTime', 'delayed', 'cancelled');
    statusEl.classList.add(f.status);

    el('card_cause').textContent = f['cause' + s];
    el('card_time').textContent = f.time;
    el('card_arrive_time').textContent = f.arrTime;
    el('card_from_utc').textContent = currentLang === 'en'
        ? `Local time: UTC+${f.fromUtc}` : `Местное время: UTC+${f.fromUtc}`;
    el('card_to_utc').textContent = currentLang === 'en'
        ? `Local time: UTC+${f.toUtc}` : `Местное время: UTC+${f.toUtc}`;

    const now = new Intl.DateTimeFormat(currentLang === 'en' ? 'en-GB' : 'ru-RU',
        { hour: '2-digit', minute: '2-digit' }).format(new Date());
    el('card_updated').textContent = currentLang === 'en'
        ? `Updated at ${now}` : `Обновлено в ${now}`;

    const dateEl = el('card_schedule_date');
    if (dateEl) {
        const d = new Date(f.date + 'T00:00:00');
        const ruMonths = ['января','февраля','марта','апреля','мая','июня',
                  'июля','августа','сентября','октября','ноября','декабря'];
        if (currentLang === 'en') {
            const enMonths = ['January','February','March','April','May','June',
                            'July','August','September','October','November','December'];
            dateEl.textContent = `${d.getDate()} ${enMonths[d.getMonth()]} ${d.getFullYear()}`;
        } else {
            dateEl.textContent = `${d.getDate()} ${ruMonths[d.getMonth()]} ${d.getFullYear()}`;
        }
    }
}

// ================== НОВОСТИ ==================
const newsData = [
    {
        id: 1,
        titleRu: 'Зимой в московских аэропортах усилили противопогодные службы',
        titleEn: 'Moscow airports strengthen weather-response services for winter',
        textRu: 'Из-за снегопадов и гололёда доля задержек по погодным условиям резко растёт. В Домодедово и Внуково увеличили количество команд, обрабатывающих взлётно-посадочные полосы: на расчистку уходит меньше времени, но всё же советуют закладывать запас при стыковках.',
        textEn: 'Due to snowfalls and ice, weather-related delays are on the rise. Domodedovo and Vnukovo have increased the number of runway-clearing crews: clearing now takes less time, but it is still recommended to allow extra time for connections.'
    },
    {
        id: 2,
        titleRu: 'Пассажирам напоминают: при задержке рейса более чем на 2 часа положены бесплатные напитки',
        titleEn: 'Reminder: flights delayed over 2 hours come with free refreshments',
        textRu: 'Правила обслуживания при задержках действуют и на внутренних, и на международных рейсах. Чем дольше ожидание, тем больше услуг предоставляет авиакомпания — от напитков до питания и гостиницы при долгой задержке. Узнать, что именно положено в вашей ситуации, можно у ИИ-помощника FlightHelp.',
        textEn: 'Delay-service rules apply to both domestic and international flights. The longer the wait, the more services the airline must provide — from refreshments to meals and hotel accommodation for long delays. Ask the FlightHelp AI assistant to find out what you are entitled to.'
    },
    {
        id: 3,
        titleRu: 'Как читать статус рейса: «задержан», «отменён» и «посадка началась» — что означает каждый',
        titleEn: 'How to read a flight status: what "delayed", "cancelled" and "boarding" each mean',
        textRu: 'Короткий гайд по статусам в карточках рейсов: в чём разница между задержкой и отменой, когда начинается регистрация и что делать, если статус не меняется дольше часа. Его можно попросить у ИИ-помощника FlightHelp.',
        textEn: 'A short guide to flight statuses: the difference between a delay and a cancellation, when check-in opens, and what to do if the status has not changed for over an hour. Available from the FlightHelp AI assistant.'
    },
    {
        id: 4,
        titleRu: 'Ростер рейсов: почему самолёт иногда прилетает «не своим» бортом',
        titleEn: 'Aircraft swaps: why a plane sometimes arrives "on the wrong flight"',
        textRu: 'Технический разбор для любопытных: перестановка воздушных судов часто спасает расписание — если один рейс отменили, его самолёт может отправиться с другим рейсом. Именно поэтому бывает «позднее прибытие самолёта» — самая частая причина каскадных задержек.',
        textEn: 'A technical explainer for the curious: aircraft swaps often save the schedule — if one flight is cancelled, its plane may depart on another route. That is why "late aircraft arrival" exists — the most common cause of cascading delays.'
    }
];

function createNewsCard(n) {
    const suffix = currentLang === 'en' ? 'En' : 'Ru';
    const card = document.createElement('div');
    card.className = 'hroniki_news_card reveal';

    const title = document.createElement('h3');
    title.className = 'hroniki_news_card_title';
    title.textContent = n['title' + suffix];

    const text = document.createElement('p');
    text.className = 'hroniki_news_card_text';
    text.textContent = n['text' + suffix];

    card.appendChild(title);
    card.appendChild(text);
    return card;
}

function renderNews() {
    const container = document.getElementById('hronikiNews');
    if (!container) return;
    container.innerHTML = '';
    newsData.forEach(n => container.appendChild(createNewsCard(n)));
}

// ===== Словарь переводов =====
const translations = {
    ru: {
        _name: 'Русский',
        subtitle: 'Помощь на высоте',
        search_hint: 'Введите номер, чтобы узнать время вылета, статус и выход на посадку',
        placeholder: 'Введите номер рейса',
        info_title: 'Информация о рейсах',
        hroniki_title: 'Хроника полётов:',
        hroniki_title2: 'события на аэродроме и в небе',
        bye_1: 'На этом пока всё.',
        bye_2: 'Хорошего полёта!',
        schedule_header: 'Расписание',
        flight_from_text: 'Фактический вылет',
        flight_to_text: 'Ожидаемый прилёт',
        back_btn: 'Проверить другой рейс',
        helper_btn: 'Помощник'
    },
    en: {
        _name: 'English',
        subtitle: 'Help at altitude',
        search_hint: 'Enter the flight number to see departure time, status and boarding gate',
        placeholder: 'Enter flight number',
        info_title: 'Flight information',
        hroniki_title: 'Flight chronicle',
        hroniki_title2: 'events on the airfield and and in the sky',
        bye_1: "That's all for now.",
        bye_2: 'Have a nice flight!',
        schedule_header: 'Schedule',
        flight_from_text: 'Actual departure',
        flight_to_text: 'Expected arrival',
        back_btn: 'Check another flight',
        helper_btn: 'Assistant'
    }
};

let currentLang = localStorage.getItem('lang') || 'ru';

function applyLanguage(lang) {
    if (!translations[lang]) lang = 'ru';
    currentLang = lang;
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[lang][key] !== undefined) {
            el.textContent = translations[lang][key];
        }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (translations[lang][key] !== undefined) {
            el.placeholder = translations[lang][key];
        }
    });

    renderFlights();
    renderNews();
    initReveal();
    renderFlightScreen();
    if (typeof initChat === 'function') initChat();
    if (typeof updateBackBtn === 'function') updateBackBtn();
    if (typeof updateHelperBtnTitle === 'function') updateHelperBtnTitle();
}

const langBtn = document.querySelector('.header_bt_lang');
const langList = document.getElementById('langList');

if (langBtn && langList) {
    langList.innerHTML = '';
    Object.keys(translations).forEach(code => {
        const li = document.createElement('li');
        li.dataset.lang = code;
        li.textContent = translations[code]._name;
        langList.appendChild(li);
    });

    langBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        langList.classList.toggle('visible');
    });

    langList.addEventListener('click', (e) => {
        const li = e.target.closest('li');
        if (li) {
            langList.classList.remove('visible');
            applyLanguage(li.dataset.lang);
        }
    });

    document.addEventListener('click', (e) => {
        if (!langList.contains(e.target) && !langBtn.contains(e.target)) {
            langList.classList.remove('visible');
        }
    });
}

function updateHelperBtnTitle() {
    const aiBtn = document.getElementById('aiHelperBtn');
    if (aiBtn) aiBtn.title = (currentLang === 'en')
        ? 'FlightHelp AI assistant'
        : 'ИИ-помощник FlightHelp';
}

applyLanguage(localStorage.getItem('lang') || 'ru');
loadFlights();