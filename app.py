import datetime
import json
import os
import random
from pathlib import Path

from dotenv import load_dotenv
import feedparser
import requests
from flask import Flask, flash, jsonify, redirect, render_template, request, url_for

load_dotenv()

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
MESSAGES_FILE = os.path.join(DATA_DIR, "messages.json")
FERTILIZERS_FILE = os.path.join(DATA_DIR, "fertilizers.json")

app = Flask(__name__, template_folder="templates")
app.config["SECRET_KEY"] = os.environ.get("FLASK_SECRET_KEY", "dev-gbfarmltd-secret")


def ensure_data_path() -> None:
    os.makedirs(DATA_DIR, exist_ok=True)
    if not os.path.exists(MESSAGES_FILE):
        with open(MESSAGES_FILE, "w", encoding="utf-8") as message_file:
            json.dump([], message_file, indent=2)


def load_messages() -> list[dict]:
    ensure_data_path()
    with open(MESSAGES_FILE, "r", encoding="utf-8") as message_file:
        return json.load(message_file)


def save_message(message: dict) -> None:
    messages = load_messages()
    messages.append(message)
    with open(MESSAGES_FILE, "w", encoding="utf-8") as message_file:
        json.dump(messages, message_file, indent=2)


def load_fertilizers() -> dict:
    ensure_data_path()
    if not os.path.exists(FERTILIZERS_FILE):
        return {"last_updated": None, "products": [], "history": {}}
    with open(FERTILIZERS_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


def ticker_change(price: float, volatility: float = 0.04) -> tuple[float, float]:
    change = round(random.uniform(-volatility, volatility) * price, 2)
    pct = round((change / price) * 100, 2) if price else 0.0
    return change, pct


@app.route("/api/market")
def api_market() -> tuple[dict, int]:
    fertilizers = load_fertilizers()
    tickers = []

    pepper_items = [
        {"name": "Bell Pepper", "symbol": "BELL", "price": 770, "unit": "crate", "category": "Sweet"},
        {"name": "Scotch Bonnet", "symbol": "SCNB", "price": 950, "unit": "crate", "category": "Hot"},
        {"name": "Habanero", "symbol": "HBNR", "price": 860, "unit": "crate", "category": "Hot"}
    ]

    for item in pepper_items:
        change, pct = ticker_change(item["price"], 0.05)
        tickers.append({
            "symbol": item["symbol"],
            "name": item["name"],
            "price": item["price"],
            "unit": item["unit"],
            "category": item["category"],
            "change": change,
            "percent_change": pct
        })

    for fertilizer in fertilizers.get("products", []):
        change, pct = ticker_change(fertilizer["price"], 0.04)
        tickers.append({
            "symbol": fertilizer["name"].upper().replace(" ", "_")[:8],
            "name": fertilizer["name"],
            "price": fertilizer["price"],
            "unit": fertilizer["unit"],
            "category": "Fertilizer",
            "change": change,
            "percent_change": pct
        })

    return jsonify({
        "last_updated": datetime.datetime.utcnow().isoformat() + "Z",
        "tickers": tickers,
        "summary": {
            "market_mode": "Agro Commodities",
            "active_symbols": len(tickers)
        }
    }), 200


@app.route("/")
def home() -> str:
    return render_template("index.html", year=datetime.datetime.now().year)


@app.route("/contact", methods=["POST"])
def submit_contact() -> str:
    name = request.form.get("name", "").strip()
    email = request.form.get("email", "").strip()
    message_text = request.form.get("message", "").strip()

    if not name or not email or not message_text:
        flash("Please complete all fields before sending.")
        return redirect(url_for("home") + "#contact")

    contact_data = {
        "name": name,
        "email": email,
        "message": message_text,
        "received_at": datetime.datetime.utcnow().isoformat() + "Z",
    }
    save_message(contact_data)
    flash("Thank you! Your message has been received. We will contact you soon.")
    return redirect(url_for("home") + "#contact")


@app.route("/api/company")
def api_company() -> tuple[dict, int]:
    company_info = {
        "name": "Gb FARM LTD",
        "location": "Bayelsa State, Nigeria",
        "sector": "Smart pepper farming and agro-services",
        "email": "info@gbfarmltd.com",
        "mission": "Sustainable, data-driven pepper production in the Niger Delta.",
    }
    return jsonify(company_info), 200


@app.route("/api/messages")
def api_messages() -> tuple[dict, int]:
    messages = load_messages()
    return jsonify(count=len(messages), recent_messages=messages[-10:]), 200


@app.route("/api/peppers")
def api_peppers() -> tuple[dict, int]:
    peppers = [
        {"name": "Bell Pepper", "varieties": ["Green", "Red", "Yellow"], "description": "Sweet, crunchy types used widely."},
        {"name": "Hot Pepper", "varieties": ["Scotch Bonnet", "Habanero", "Bird's Eye"], "description": "Spicy varieties popular in West African cuisine."},
        {"name": "Capsicum Chinense", "varieties": ["Naga", "Bhut Jolokia"], "description": "Very hot peppers for niche markets."}
    ]
    return jsonify(peppers=peppers), 200


@app.route("/api/fertilizers")
def api_fertilizers() -> tuple[dict, int]:
    data = load_fertilizers()
    return jsonify(data), 200


@app.route("/api/news")
def api_news() -> tuple[dict, int]:
    rss_url = "https://news.google.com/rss/search?q=pepper+farming+agriculture+fertilizer&hl=en-US&gl=US&ceid=US:en"
    try:
        feed = feedparser.parse(rss_url)
        items = []
        for entry in feed.entries[:8]:
            items.append({
                "title": entry.get("title", ""),
                "link": entry.get("link", ""),
                "published": entry.get("published", "")
            })
        return jsonify(news=items), 200
    except Exception as e:
        return jsonify(error=str(e)), 500


@app.route("/api/weather")
def api_weather() -> tuple[dict, int]:
    api_key = os.environ.get("OPENWEATHER_API_KEY")
    city = request.args.get("city", "Yenagoa")
    if not api_key:
        return jsonify(error="OPENWEATHER_API_KEY not configured"), 400
    url = f"https://api.openweathermap.org/data/2.5/weather?q={city}&units=metric&appid={api_key}"
    try:
        resp = requests.get(url, timeout=10)
        resp.raise_for_status()
        return jsonify(resp.json()), 200
    except Exception as e:
        return jsonify(error=str(e)), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
