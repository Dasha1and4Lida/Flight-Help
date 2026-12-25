// ================== БАЗА ЗНАНИЙ ПОМОЩНИКА (для кнопок) ==================
const botTopics = [
    {
        titleRu: 'Перед дорогой', titleEn: 'Before the trip',
        keywords: ['перед дорогой', 'подготовка', 'чемодан', 'собраться', 'prepare', 'before'],
        answerRu: `Перед вылетом проверьте:\n• за 24 часа — онлайн-регистрацию на рейс;\n• срок действия паспорта и визы;\n• лимиты багажа у вашей авиакомпании;\n• зарядите телефон и скачайте посадочный талон.\nПриезжайте в аэропорт за 2–2,5 часа до вылета.`,
        answerEn: `Before departure check:\n• online check-in — 24 hours before;\n• passport and visa validity;\n• baggage limits of your airline;\n• charge your phone and download the boarding pass.\nArrive at the airport 2–2.5 hours before departure.`
    },
    {
        titleRu: 'Что делать при задержке', titleEn: 'What to do during a delay',
        keywords: ['задерж', 'отмен', 'не вылет', 'delay', 'cancel'],
        answerRu: `Если рейс задержали:\n• уточните причину у представителя авиакомпании;\n• при задержке от 2 часов положены бесплатные напитки;\n• от 4 часов — горячее питание;\n• при долгой ночной задержке — гостиница и трансфер.\nСохраняйте чеки: часть расходов можно компенсировать.`,
        answerEn: `If your flight is delayed:\n• ask the airline staff about the reason;\n• over 2 hours — free refreshments;\n• over 4 hours — hot meals;\n• for a long overnight delay — hotel and transfer.\nKeep your receipts: some expenses can be reimbursed.`
    },
    {
        titleRu: 'Права пассажира', titleEn: 'Passenger rights',
        keywords: ['права', 'компенсац', 'выплат', 'rights', 'entitle'],
        answerRu: `Вы имеете право на:\n• информацию о причинах задержки;\n• бесплатные напитки, питание и гостиницу при долгой задержке;\n• возврат билета при отмене рейса без сборов;\n• компенсацию при отмене или сильной задержке по вине перевозчика.`,
        answerEn: `You are entitled to:\n• information about the delay reason;\n• free refreshments, meals and a hotel during long delays;\n• a full refund if the flight is cancelled;\n• compensation for cancellation or a major carrier-caused delay.`
    },
    {
        titleRu: 'Как подготовиться к пересадке', titleEn: 'Preparing for a layover',
        keywords: ['пересадк', 'стыковк', 'транзит', 'transfer', 'layover'],
        answerRu: `При пересадке:\n• закладывайте минимум 2 часа между рейсами;\n• уточните, надо ли получать багаж — при разных билетах да;\n• проверьте, тот же ли терминал вам нужен;\n• узнайте, нужна ли виза для выхода в город.`,
        answerEn: `During a layover:\n• allow at least 2 hours between flights;\n• check whether you must collect your luggage — with separate tickets, yes;\n• verify whether the terminal is the same;\n• find out if you need a visa to leave the airport.`
    },
    {
        titleRu: 'Памятка пассажира', titleEn: 'Passenger memo',
        keywords: ['памятка', 'чеклист', 'список', 'memo', 'checklist'],
        answerRu: `Короткая памятка:\n• билеты и посадочный — в телефоне и на бумаге;\n• документы: паспорт, виза, страховка;\n• лекарства и ценные вещи — только в ручную кладь;\n• жидкости до 100 мл — в прозрачном пакете;\n• приходите к выходу на посадку за 30–40 минут до вылета.`,
        answerEn: `Quick memo:\n• tickets and boarding pass — on your phone and on paper;\n• documents: passport, visa, insurance;\n• medicines and valuables — in hand luggage only;\n• liquids up to 100 ml — in a clear bag;\n• be at the gate 30–40 minutes before departure.`
    },
    {
        titleRu: 'Документы на стойке регистрации', titleEn: 'Documents at the check-in desk',
        keywords: ['документ', 'регистрац', 'стойк', 'documents', 'passport', 'check-in'],
        answerRu: `На стойке регистрации подготовьте:\n• паспорт;\n• маршрутную квитанцию или код бронирования;\n• свидетельство о рождении — если летите с ребёнком;\n• визу и страховку — для международных рейсов.`,
        answerEn: `Have ready at the desk:\n• your passport;\n• the itinerary receipt or booking code;\n• a birth certificate if travelling with a child;\n• visa and insurance for international flights.`
    }
];

const CHAT_I18N = {
    ru: {
        greet: 'Здравствуйте! Я ИИ-помощник FlightHelp. Помогу с подготовкой к поездке, задержками рейсов и правами пассажира. Выберите тему или напишите вопрос.',
        placeholder: 'Напишите вопрос...',
        back: 'Назад'
    },
    en: {
        greet: 'Hello! I am the FlightHelp AI assistant. I can help with trip preparation, flight delays and passenger rights. Pick a topic or type a question.',
        placeholder: 'Type your question...',
        back: 'Back'
    }
};

// ================== ЛОГИКА ЧАТА ==================
const chatWindow = document.getElementById('chatWindow');
const chatInput = document.getElementById('chatInput');
const chatQuick = document.getElementById('chatQuick');

function chatLang() {
    return (typeof currentLang !== 'undefined' && currentLang === 'en') ? 'en' : 'ru';
}

function addMsg(text, who) {
    const div = document.createElement('div');
    div.className = 'chat_msg chat_msg_' + who;
    div.textContent = text;
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    return div;
}

function addTyping() {
    const div = addMsg('', 'bot');
    div.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
    return div;
}

function showQuickButtons() {
    const lang = chatLang();
    chatQuick.innerHTML = '';
    botTopics.forEach(t => {
        const btn = document.createElement('button');
        btn.textContent = t['title' + (lang === 'en' ? 'En' : 'Ru')];
        btn.addEventListener('click', () => {
            sendMessage(t['title' + (lang === 'en' ? 'En' : 'Ru')]);
        });
        chatQuick.appendChild(btn);
    });
}

async function sendMessage(text) {
    if (!text) return;
    addMsg(text, 'user');
    const typing = addTyping();

    const params = new URLSearchParams(window.location.search);
    const flightNumber = params.get('flight') || '';

    try {
        const res = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: text,
                flight: flightNumber,
                lang: chatLang()
            })
        });
        const data = await res.json();
        typing.textContent = data.reply || 'Нет ответа';
    } catch (e) {
        typing.textContent = 'Ошибка соединения с сервером.';
    }
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function send() {
    const text = chatInput.value.trim();
    if (!text) return;
    chatInput.value = '';
    sendMessage(text);
}

function initChat() {
    const lang = chatLang();
    chatWindow.innerHTML = '';
    addMsg(CHAT_I18N[lang].greet, 'bot');
    showQuickButtons();
    chatInput.placeholder = CHAT_I18N[lang].placeholder;
}

document.getElementById('chatSend').addEventListener('click', send);
chatInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') send();
});

initChat();

function updateBackBtn() {
    const backBtn = document.querySelector('.btn-back-chat span');
    if (backBtn) backBtn.textContent = CHAT_I18N[chatLang()].back;
}
updateBackBtn();
const chatOverlay = document.getElementById('chatOverlay');
const aiBtn = document.getElementById('aiHelperBtn');
const chatClose = document.getElementById('chatClose');

if (aiBtn && chatOverlay) {
    aiBtn.addEventListener('click', (e) => {
        e.preventDefault();
        chatOverlay.classList.add('visible');
    });
}
if (chatClose && chatOverlay) {
    chatClose.addEventListener('click', () => {
        chatOverlay.classList.remove('visible');
    });
}
if (chatOverlay) {
    chatOverlay.addEventListener('click', (e) => {
        if (e.target === chatOverlay) chatOverlay.classList.remove('visible');
    });
}