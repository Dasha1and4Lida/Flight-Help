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
        return "Ключ GigaChat не задан. Задай GIGACHAT_AUTH_KEY и перезапусти сервер."
    try:
        from gigachat import GigaChat
        from gigachat.models import ChatCompletionRequest, ChatMessage
    except ImportError:
        return "Библиотека gigachat не установлена. Выполни: pip install gigachat"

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
    question = (data.get("question") or data.get("message") or "").strip()
    if not question:
        return jsonify({"error": "Пустой вопрос"}), 400
    answer = call_gigachat(question)
    return jsonify({"answer": answer, "reply": answer})

@app.route("/api/ai", methods=["POST"])
def ai_chat():
    return chat()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)