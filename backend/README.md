# Backend (Auth) — Minimal FastAPI scaffold

This folder contains a minimal FastAPI backend implementing signup and login (JWT).

Quick start (PowerShell):

```powershell
cd c:\Users\Aryan\Desktop\E_com2\backend
# create virtualenv
python -m venv venv
venv\Scripts\activate

# install dependencies
pip install -r requirements.txt

# copy example env
copy .env.example .env
# edit .env to set SECRET_KEY and (optional) DATABASE_URL

# Run dev server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Endpoints:
# POST /auth/signup  { "email": "you@example.com", "password": "pass" }
# POST /auth/login   x-www-form-urlencoded: username=email, password=pass
# GET  /auth/me      (requires Authorization: Bearer <token>)
```

Notes:
- By default uses SQLite `dev.db` in the backend folder. You can switch to PostgreSQL by setting `DATABASE_URL` in `.env`.
- Tokens are JWTs signed with `SECRET_KEY` from `.env`.
