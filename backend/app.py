from flask import Flask, jsonify, send_from_directory, request
import sqlite3
import os
import asyncio

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "flighthelp.db")
FRONTEND_DIR = os.path.join(BASE_DIR, "..")

app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path="")

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def row_to_frontend(row):
    from_city = row["origin_city"] or ""
    from_airport = row["origin_name"] or ""
    from_iata = row["origin_iata"] or ""
    to_city = row["dest_city"] or ""
    to_airport = row["dest_name"] or ""
    to_iata = row["dest_iata"] or ""

    from_full = f"{from_city} ({from_airport})"
    to_full = f"{to_city} ({to_airport})"
    cause = row["delay_reason_text"] or ""
    sched_dep = row["scheduled_departure"] or ""
    sched_arr = row["scheduled_arrival"] or ""

    time_str = sched_dep[11:16] if len(sched_dep) >= 16 else sched_dep
    arr_str = sched_arr[11:16] if len(sched_arr) >= 16 else (sched_arr or "--:--")

    return {
        "number": row["flight_number"],
        "logo": row["airline_logo"] or "imgs/A4.png",
        "fromRu": from_full,
        "fromEn": from_full,
        "toRu": to_full,
        "toEn": to_full,
        "fromCityRu": from_city,
        "fromCityEn": from_city,
        "fromAirportRu": from_airport,
        "fromAirportEn": from_airport,
        "toCityRu": to_city,
        "toCityEn": to_city,
        "toAirportRu": to_airport,
        "toAirportEn": to_airport,
        "fromCode": from_iata,
        "toCode": to_iata,
        "airlineRu": row["airline_name"] or "",
        "airlineEn": row["airline_name"] or "",
        "time": time_str,
        "arrTime": arr_str,
        "status": row["status"],
        "causeRu": cause,
        "causeEn": cause,
        "date": row["flight_date"],
        "fromUtc": 3,
        "toUtc": 3,
    }

@app.route("/")
def index():
    return send_from_directory(FRONTEND_DIR, "index.html")

@app.route("/infoscreen.html")
def infoscreen():
    return send_from_directory(FRONTEND_DIR, "infoscreen.html")

@app.route("/api/flights")
def get_flights():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT f.*,
               al.name AS airline_name, al.iata_code AS airline_iata, al.logo_url AS airline_logo,
               o.name AS origin_name, o.city AS origin_city, o.iata_code AS origin_iata,
               d.name AS dest_name, d.city AS dest_city, d.iata_code AS dest_iata
        FROM flights f
        LEFT JOIN airlines al ON al.id = f.airline_id
        LEFT JOIN airports o ON o.id = f.origin_airport_id
        LEFT JOIN airports d ON d.id = f.destination_airport_id
        ORDER BY f.id
    """)
    rows = cur.fetchall()
    conn.close()
    return jsonify([row_to_frontend(r) for r in rows])

@app.route("/api/flights/<path:flight_number>")
def get_flight(flight_number):
    normalized = flight_number.upper().replace(" ", "")
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT f.*,
               al.name AS airline_name, al.iata_code AS airline_iata, al.logo_url AS airline_logo,
               o.name AS origin_name, o.city AS origin_city, o.iata_code AS origin_iata,
               d.name AS dest_name, d.city AS dest_city, d.iata_code AS dest_iata
        FROM flights f
        LEFT JOIN airlines al ON al.id = f.airline_id
        LEFT JOIN airports o ON o.id = f.origin_airport_id
        LEFT JOIN airports d ON d.id = f.destination_airport_id
        WHERE REPLACE(UPPER(f.flight_number), ' ', '') = ?
        ORDER BY f.flight_date DESC
        LIMIT 1
    """, (normalized,))
    row = cur.fetchone()
    conn.close()
    if not row:
        return jsonify({"error": "Flight not found"}), 404
    return jsonify(row_to_frontend(row))

SYSTEM_PROMPT = (
    "Ты помощник сервиса FlightHelp. Отвечай кратко и по делу на русском языке. "
    "Помогаешь пассажирам понять статус рейса, причину задержки, что положено при задержке "
    "(напитки после 2 часов, питание после 4 часов, гостиница при длительной задержке), "
    "как читать статусы «задержан», «отменён», «по расписанию», «посадка началась»."
)

# Готовые ответы на темы кнопок из assistant.js
BOT_TOPICS = [
    {
        "titles": ["перед дорогой", "before the trip"],
        "keywords": ["перед дорогой", "подготовка", "чемодан", "собраться", "prepare", "before"],
        "answer_ru": (
            "Перед вылетом проверьте:\n"
            "• за 24 часа — онлайн-регистрацию на рейс;\n"
            "• срок действия паспорта и визы;\n"
            "• лимиты багажа у вашей авиакомпании;\n"
            "• зарядите телефон и скачайте посадочный талон.\n"
            "Приезжайте в аэропорт за 2–2,5 часа до вылета."
        ),
        "answer_en": (
            "Before departure check:\n"
            "• online check-in — 24 hours before;\n"
            "• passport and visa validity;\n"
            "• baggage limits of your airline;\n"
            "• charge your phone and download the boarding pass.\n"
            "Arrive at the airport 2–2.5 hours before departure."
        ),
    },
    {
        "titles": ["что делать при задержке", "what to do during a delay"],
        "keywords": ["задерж", "отмен", "не вылет", "delay", "cancel"],
        "answer_ru": (
            "Если рейс задержали:\n"
            "• уточните причину у представителя авиакомпании;\n"
            "• при задержке от 2 часов положены бесплатные напитки;\n"
            "• от 4 часов — горячее питание;\n"
            "• при долгой ночной задержке — гостиница и трансфер.\n"
            "Сохраняйте чеки: часть расходов можно компенсировать."
        ),
        "answer_en": (
            "If your flight is delayed:\n"
            "• ask the airline staff about the reason;\n"
            "• over 2 hours — free refreshments;\n"
            "• over 4 hours — hot meals;\n"
            "• for a long overnight delay — hotel and transfer.\n"
            "Keep your receipts: some expenses can be reimbursed."
        ),
    },
    {
        "titles": ["права пассажира", "passenger rights"],
        "keywords": ["права", "компенсац", "выплат", "rights", "entitle"],
        "answer_ru": (
            "Вы имеете право на:\n"
            "• информацию о причинах задержки;\n"
            "• бесплатные напитки, питание и гостиницу при долгой задержке;\n"
            "• возврат билета при отмене рейса без сборов;\n"
            "• компенсацию при отмене или сильной задержке по вине перевозчика."
        ),
        "answer_en": (
            "You are entitled to:\n"
            "• information about the delay reason;\n"
            "• free refreshments, meals and a hotel during long delays;\n"
            "• a full refund if the flight is cancelled;\n"
            "• compensation for cancellation or a major carrier-caused delay."
        ),
    },
    {
        "titles": ["как подготовиться к пересадке", "preparing for a layover"],
        "keywords": ["пересадк", "стыковк", "транзит", "transfer", "layover"],
        "answer_ru": (
            "При пересадке:\n"
            "• закладывайте минимум 2 часа между рейсами;\n"
            "• уточните, надо ли получать багаж — при разных билетах да;\n"
            "• проверьте, тот же ли терминал вам нужен;\n"
            "• узнайте, нужна ли виза для выхода в город."
        ),
        "answer_en": (
            "During a layover:\n"
            "• allow at least 2 hours between flights;\n"
            "• check whether you must collect your luggage — with separate tickets, yes;\n"
            "• verify whether the terminal is the same;\n"
            "• find out if you need a visa to leave the airport."
        ),
    },
    {
        "titles": ["памятка пассажира", "passenger memo"],
        "keywords": ["памятка", "чеклист", "список", "memo", "checklist"],
        "answer_ru": (
            "Короткая памятка:\n"
            "• билеты и посадочный — в телефоне и на бумаге;\n"
            "• документы: паспорт, виза, страховка;\n"
            "• лекарства и ценные вещи — только в ручную кладь;\n"
            "• жидкости до 100 мл — в прозрачном пакете;\n"
            "• приходите к выходу на посадку за 30–40 минут до вылета."
        ),
        "answer_en": (
            "Quick memo:\n"
            "• tickets and boarding pass — on your phone and on paper;\n"
            "• documents: passport, visa, insurance;\n"
            "• medicines and valuables — in hand luggage only;\n"
            "• liquids up to 100 ml — in a clear bag;\n"
            "• be at the gate 30–40 minutes before departure."
        ),
    },
    {
        "titles": ["документы на стойке регистрации", "documents at the check-in desk"],
        "keywords": ["документ", "регистрац", "стойк", "documents", "passport", "check-in"],
        "answer_ru": (
            "На стойке регистрации подготовьте:\n"
            "• паспорт;\n"
            "• маршрутную квитанцию или код бронирования;\n"
            "• свидетельство о рождении — если летите с ребёнком;\n"
            "• визу и страховку — для международных рейсов."
        ),
        "answer_en": (
            "Have ready at the desk:\n"
            "• your passport;\n"
            "• the itinerary receipt or booking code;\n"
            "• a birth certificate if travelling with a child;\n"
            "• visa and insurance for international flights."
        ),
    },
]

def find_topic_answer(question: str, lang: str) -> str | None:
    q = question.lower().strip()
    for topic in BOT_TOPICS:
        for title in topic["titles"]:
            if q == title.lower() or title.lower() in q:
                return topic["answer_ru"] if lang != "en" else topic["answer_en"]
        for kw in topic["keywords"]:
            if kw.lower() in q:
                return topic["answer_ru"] if lang != "en" else topic["answer_en"]
    return None

def get_gigachat_key():
    return (
        os.environ.get("GIGACHAT_CREDENTIALS")
        or os.environ.get("GIGACHAT_AUTH_KEY")
        or os.environ.get("GIGACHAT_API_KEY")
        or ""
    )

def extract_text(content) -> str:
    if content is None:
        return ""
    if isinstance(content, str):
        return content.strip()
    if isinstance(content, list):
        parts = []
        for item in content:
            if hasattr(item, "text"):
                parts.append(item.text)
            elif isinstance(item, dict):
                parts.append(item.get("text", ""))
            else:
                parts.append(str(item))
        return "".join(parts).strip()
    if hasattr(content, "text"):
        return str(content.text).strip()
    return str(content).strip()

def call_gigachat(question: str) -> str:
    creds = get_gigachat_key()
    if not creds:
        return "Ключ GigaChat не задан."
    try:
        from gigachat import GigaChat
        from gigachat.models import ChatCompletionRequest, ChatMessage
    except ImportError:
        return "Библиотека gigachat не установлена."

    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    try:
        with GigaChat(
            credentials=creds,
            scope="GIGACHAT_API_PERS",
            verify_ssl_certs=False,
            model="GigaChat-2",
        ) as client:
            request = ChatCompletionRequest(
                messages=[
                    ChatMessage(role="system", content=SYSTEM_PROMPT),
                    ChatMessage(role="user", content=question),
                ]
            )
            response = client.chat.create(request)
            return extract_text(response.messages[0].content)
    except Exception as e:
        return f"Ошибка GigaChat: {e}"
    finally:
        loop.close()

@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json(silent=True) or {}
    question = (data.get("message") or data.get("question") or "").strip()
    lang = (data.get("lang") or "ru").lower()
    if not question:
        return jsonify({"error": "Пустой вопрос", "reply": "Пустой вопрос"}), 400

    topic_answer = find_topic_answer(question, lang)
    if topic_answer:
        return jsonify({"answer": topic_answer, "reply": topic_answer})

    answer = call_gigachat(question)
    return jsonify({"answer": answer, "reply": answer})

@app.route("/api/ai", methods=["POST"])
def ai_chat():
    return chat()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)