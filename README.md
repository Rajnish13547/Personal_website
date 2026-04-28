# Personal Website

A multilingual (EN / 日本語 / NL) personal site with portfolio, travel blog, hobbies, and a Gmail mailto contact icon. Includes a JWT-protected admin panel for full content CRUD and Cloudinary signed image uploads.

## Stack
- **Frontend**: React 19, Tailwind, shadcn/ui, react-i18next, react-helmet-async, framer-motion, react-markdown
- **Backend**: FastAPI, Motor (async MongoDB), python-jose (JWT), Cloudinary, MyMemory (free auto-translate)
- **Storage**: MongoDB (text/metadata), Cloudinary (images)

## Features
- Public pages: Introduction, Professional Work, Hobbies, Travel Blog (destinations + filtered/searchable posts), Contact
- Light / Dark / System theme (persisted in localStorage)
- 3-language UI (EN / JA / NL) with `Inter` + `Noto Sans JP` fonts; bumps base font-size when locale=ja
- SEO + Open Graph on every page
- Admin panel at `/admin`: edit intro / professional / hobbies, manage destinations & posts, edit UI translations, auto-translate post content via MyMemory free API

## Local setup

### 1. Clone
```bash
git clone https://github.com/<you>/<repo>.git
cd <repo>
```

### 2. Backend
```bash
cd backend
cp .env.example .env       # then fill in real values
pip install -r requirements.txt
uvicorn server:app --reload --port 8001
```

You'll need:
- A MongoDB instance running (local `mongodb://localhost:27017` or [MongoDB Atlas](https://www.mongodb.com/atlas) free tier)
- A [Cloudinary](https://cloudinary.com) free account (cloud name, API key, API secret)
- A strong random `JWT_SECRET` — generate one with:
  ```bash
  python -c "import secrets;print(secrets.token_urlsafe(48))"
  ```
- An `ADMIN_USERNAME` + `ADMIN_PASSWORD` — seeded into MongoDB on first boot

### 3. Frontend
```bash
cd ../frontend
cp .env.example .env       # then set REACT_APP_BACKEND_URL etc.
yarn install
yarn start
```

Open http://localhost:3000.

### 4. Log in to the admin panel
Visit `/login`, sign in with the admin credentials you put in `backend/.env`. The dashboard at `/admin` lets you edit every section. On first boot the DB is seeded with placeholder content you can overwrite.

## Project structure
```
backend/
├── routes/
│   ├── auth_routes.py
│   ├── content_routes.py
│   ├── blog_routes.py
│   ├── cloudinary_routes.py
│   └── translations_routes.py
├── auth.py                 # JWT + password hashing
├── db.py                   # shared Motor client
├── seed_data.py            # placeholder content + i18n seeding
├── server.py               # FastAPI app + lifespan
├── requirements.txt
├── .env.example
└── .env                    # GITIGNORED
frontend/
├── public/
├── src/
│   ├── admin/              # admin pages (dashboard, editors)
│   ├── components/         # Navbar, Footer, SEO, ImageUploader, etc.
│   ├── contexts/           # AuthContext, ThemeContext
│   ├── lib/                # api.js, cloudinary.js
│   ├── locales/            # bundled EN/JA/NL JSON
│   ├── pages/              # public pages
│   ├── App.js, i18n.js
├── tailwind.config.js
├── package.json
├── .env.example
└── .env                    # GITIGNORED
.gitignore
README.md
```

## Deployment notes
- **Never commit `.env`** — it is gitignored. Use `.env.example` as the template.
- Tighten `CORS_ORIGINS` in `backend/.env` to your deployed frontend URL.
- Rotate `JWT_SECRET` and Cloudinary `API_SECRET` before going public.
- For MongoDB Atlas: set `MONGO_URL` to your connection string and pick a `DB_NAME`.

## License
Personal use. Code is yours.
