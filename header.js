// header.js — общая шапка для всех страниц

// Префикс путей: если страницы лежат в разных папках,
// поменяй тут одну строчку вместо правки путей в разметке
const assetsPrefix = '../';

const headerHTML = `
    <div class="header">
    <span id="data"></span>
    <span id="time"></span>

    <div class="lang-switcher-wrapper">
        <button class="header_bt_lang" title="Смена языка">
            <svg xmlns="http://www.w3.org/2000/svg" fill="#C1DFF0" viewBox="0 0 24 24" height="50px" width="50px">
                <path d="M8.13,21.21Q6.3,20.43 4.94,19.06Q3.58,17.7 2.79,15.88T2,11.99T2.79,8.11T4.94,4.94T8.13,
                2.79T12.01,2t3.88,0.79t3.17,2.15t2.15,3.17T22,11.99t-0.79,3.89t-2.15,3.19t-3.17,2.15T12.01,22T8.13,
                21.21ZM12,19.95q0.65-0.9 1.13-1.88T13.9,16H10.1q0.3,1.1 0.77,2.07T12,19.95Zm-2.6-0.4q-0.45-0.82-0.79-1.71T8.05,
                16H5.1q0.72,1.25 1.81,2.18T9.4,19.55Zm5.2,0q1.4-0.45 2.49-1.38T18.9,16H15.95q-0.22,0.95-0.56,
                1.84q-0.34,0.89-0.79,1.71ZM4.25,14h3.4q-0.08-0.5-0.11-0.99T7.5,12t0.04-1.01T7.65,10H4.25q-0.13,
                0.5-0.19,0.99Q4,11.48 4,12q0,0.52 0.06,1.01T4.25,14Zm5.4,0h4.7q0.07-0.5 0.11-0.99T14.5,12t-0.04-1.01T14.35,
                10H9.65q-0.07,0.5-0.11,0.99Q9.5,11.48 9.5,12q0,0.52 0.04,1.01Q9.58,13.5 9.65,14Zm6.7,0h3.4q0.13-0.5 0.19-0.99T20,
                12t-0.06-1.01T19.75,10h-3.4q0.07,0.5 0.11,0.99Q16.5,11.48 16.5,12q0,0.52-0.04,1.01T16.35,14Zm-0.4-6H18.9q-0.73-1.25-1.81-2.18T14.6,
                4.45q0.45,0.82 0.79,1.71T15.95,8ZM10.1,8h3.8q-0.3-1.1-0.78-2.07T12,4.05q-0.65,0.9-1.13,1.88T10.1,8Zm-5,0H8.05Q8.28,7.05 8.61,
                6.16T9.4,4.45Q8,4.9 6.91,5.82T5.1,8Z"/>
            </svg>
        </button>

                <!-- Выпадающий список языков -->
        <ul id="langList" class="search_list"></ul>
    </div>
    </div>
<!-- Логотип: <img src="${assetsPrefix}imgs/logo.png" ...> -->
`;

document.getElementById('headerPlaceholder').innerHTML = headerHTML;







// ================== КНОПКА ИИ-ПОМОЩНИКА ==================
if (!document.getElementById('aiHelperBtn')) {
    const aiBtn = document.createElement('a');
    aiBtn.id = 'aiHelperBtn';
    aiBtn.href = 'assistant.html';
    aiBtn.title = 'ИИ-помощник FlightHelp';
    aiBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
             width="32px" height="32px" fill="#fff">
            <path d="M12,2A7,7 0 0,1 19,9C19,11.38 17.81,13.47 16,14.74V17A1,1 0 0,1 15,18H13V20A1,1 0 0,1 12,21H11A1,1 0 0,1 10,20V18H9A1,1 0 0,1 8,17V14.74C6.19,13.47 5,11.38 5,9A7,7 0 0,1 12,2M9,21H15V22A1,1 0 0,1 14,23H10A1,1 0 0,1 9,22V21Z"/>
        </svg>
        <span data-i18n="helper_btn">Помощник</span>`;
    document.body.appendChild(aiBtn);
}
