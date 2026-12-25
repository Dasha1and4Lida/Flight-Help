import os
import sqlite3

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "flighthelp.db")
conn = sqlite3.connect(DB_PATH)
cur = conn.cursor()

cur.executescript("""
DROP TABLE IF EXISTS flight_status_history;
DROP TABLE IF EXISTS flights;
DROP TABLE IF EXISTS airlines;
DROP TABLE IF EXISTS airports;
DROP TABLE IF EXISTS articles;

CREATE TABLE airports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    iata_code TEXT UNIQUE NOT NULL,
    icao_code TEXT,
    name TEXT NOT NULL,
    city TEXT,
    country TEXT,
    timezone TEXT
);

CREATE TABLE airlines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    iata_code TEXT UNIQUE NOT NULL,
    icao_code TEXT,
    name TEXT NOT NULL,
    logo_url TEXT
);

CREATE TABLE flights (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    flight_number TEXT NOT NULL,
    flight_date TEXT NOT NULL,
    airline_id INTEGER REFERENCES airlines(id),
    origin_airport_id INTEGER REFERENCES airports(id),
    destination_airport_id INTEGER REFERENCES airports(id),
    scheduled_departure TEXT NOT NULL,
    scheduled_arrival TEXT,
    actual_departure TEXT,
    actual_arrival TEXT,
    terminal TEXT,
    gate TEXT,
    boarding_start TEXT,
    status TEXT NOT NULL DEFAULT 'onTime',
    delay_minutes INTEGER DEFAULT 0,
    delay_reason_code TEXT,
    delay_reason_text TEXT,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (flight_number, flight_date)
);

CREATE TABLE flight_status_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    flight_id INTEGER REFERENCES flights(id),
    status TEXT,
    delay_minutes INTEGER,
    reason_text TEXT,
    changed_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    language TEXT DEFAULT 'ru',
    published_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_flights_number ON flights (flight_number);
""")

airports = [
    ("SVO", "UUEE", "Шереметьево", "Москва", "Россия", "Europe/Moscow"),
    ("VKO", "UUWW", "Внуково", "Москва", "Россия", "Europe/Moscow"),
    ("DME", "UUDD", "Домодедово", "Москва", "Россия", "Europe/Moscow"),
    ("ARH", "ULAA", "Архангельск", "Архангельск", "Россия", "Europe/Moscow"),
    ("KZN", "UWKD", "Казань", "Казань", "Россия", "Europe/Moscow"),
    ("LED", "ULLI", "Пулково", "Санкт-Петербург", "Россия", "Europe/Moscow"),
    ("SVX", "USSS", "Кольцово", "Екатеринбург", "Россия", "Asia/Yekaterinburg"),
]
cur.executemany(
    "INSERT INTO airports (iata_code, icao_code, name, city, country, timezone) VALUES (?,?,?,?,?,?)",
    airports,
)

airlines = [
    ("SU", "AFL", "Аэрофлот", "imgs/SU.png"),
    ("FV", "SDM", "Россия", "imgs/FV.png"),
    ("A4", "AZO", "Азимут", "imgs/A4.png"),
    ("U6", "SVR", "Уральские авиалинии", "imgs/U6.png"),
    ("5N", "AUL", "Аэрофлот", "imgs/SU.png"),
]
cur.executemany(
    "INSERT INTO airlines (iata_code, icao_code, name, logo_url) VALUES (?,?,?,?)",
    airlines,
)

flights = [
    ("5N 504", "2026-12-22", 5, 1, 4, "2026-12-22 12:10", "2026-12-22 13:50",
     None, None, None, None, None, "delayed", 45, "aircraft_late",
     "Задержан на 45 мин — позднее прибытие самолёта из Петрозаводска"),
    ("A4 778", "2026-12-22", 2, 2, 5, "2026-12-22 18:45", "2026-12-22 20:30",
     None, None, None, None, None, "cancelled", 0, "weather",
     "Отменён по метеоусловиям, пассажирам предложен ближайший рейс A4 780 на следующий день"),
    ("FV 6102", "2026-12-22", 3, 6, 1, "2026-12-22 07:05", "2026-12-22 08:20",
     None, None, "B", None, "2026-12-22 06:20", "onTime", 0, None,
     "Прибытие по расписанию, терминал B, посадка начнётся в 6:20"),
    ("SU 111", "2026-12-22", 3, 1, 6, "2026-12-22 23:11", "2026-12-23 00:25",
     None, None, "A", None, "2026-12-22 22:31", "onTime", 0, None,
     "Прибытие по расписанию, терминал A, посадка начнётся в 22:31"),
    ("U6 178", "2026-12-22", 4, 3, 7, "2026-12-22 10:20", "2026-12-22 12:35",
     None, None, None, None, None, "delayed", 330, "technical",
     "Задержан на 5 ч 30 мин — замена воздушного судна по техническим причинам"),
]
cur.executemany(
    """INSERT INTO flights
    (flight_number, flight_date, airline_id, origin_airport_id, destination_airport_id,
     scheduled_departure, scheduled_arrival, actual_departure, actual_arrival,
     terminal, gate, boarding_start, status, delay_minutes, delay_reason_code, delay_reason_text)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
    flights,
)

conn.commit()
conn.close()
print("База пересоздана")