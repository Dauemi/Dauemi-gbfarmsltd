Setup and run

1. Create a virtual environment (from this folder):

```powershell
python -m venv venv
```

2. Install dependencies:

```powershell
.\venv\Scripts\python -m pip install --upgrade pip
.\venv\Scripts\python -m pip install -r requirements.txt
```

3. Run your Flask app (examples):

- Using Flask CLI (requires `FLASK_APP` set):

```powershell
.\venv\Scripts\python -m flask run
```

- Or run the app directly (works with the provided `app.py`):

```powershell
.\venv\Scripts\python app.py
```

If `python` is not on PATH, use the full Python executable shown by the environment configuration.

Domain & deployment notes

- You own the domain `gbfarmltd.com`. To point it to a hosted Flask app:
	- Deploy the app to a server or PaaS (DigitalOcean, Render, Fly, AWS, etc.).
	- Add an A record at your domain registrar pointing `@` (root) to the server IP.
	- Optionally add a `www` CNAME to your root domain.
	- Use a reverse proxy (nginx) or a PaaS that handles TLS. Use Let's Encrypt for SSL.

- Quick Heroku/Render style steps (example):
	1. Push your repo to GitHub.
	2. Connect the repo to Render/Heroku and set `PORT` and `FLASK_ENV` environment variables.
	3. Configure a custom domain on the platform and follow their DNS instructions.

Security & production hints

- Do not run the development server in production. Use a WSGI server (Gunicorn) behind nginx.
- Keep `FLASK_SECRET_KEY` secret and set it via environment variables.

API keys

- To enable API-driven weather, get an API key from OpenWeatherMap (https://openweathermap.org/) and set it in your environment as `OPENWEATHER_API_KEY`.
- The news feed uses a public Google News RSS search; no key is required. For higher-quality news APIs consider NewsAPI.org or similar (these require keys).

Local development

1. Copy `.env.example` to `.env` and set values (especially `FLASK_SECRET_KEY` and `OPENWEATHER_API_KEY` if you want API weather).

```powershell
copy .env.example .env
```

2. Activate venv and run the app:

```powershell
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```

3. Open http://127.0.0.1:5000 in your browser.
