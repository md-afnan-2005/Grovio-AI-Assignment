# 📝 Markdown Notes App

A full-stack Notes Application with Markdown editing, real-time split-screen preview, and complete CRUD operations.

**Stack:** React · Node.js (Express) · SQLite

---

## 📁 Project Structure

```
markdown-notes-app/
├── backend/
│   ├── src/
│   │   ├── server.js          ← Express entry point
│   │   ├── database.js        ← SQLite connection & table setup
│   │   └── routes/
│   │       └── notes.js       ← CRUD REST endpoints
│   ├── database.sqlite        ← Pre-seeded SQLite database
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── App.js             ← Root component & state
    │   ├── App.css            ← Full styling (light + dark)
    │   ├── index.js
    │   ├── components/
    │   │   ├── NotesList.js   ← Sidebar with search
    │   │   └── Editor.js      ← Split-pane editor + preview
    │   └── services/
    │       └── api.js         ← Axios API service
    └── package.json
```

---

## ⚙️ Setup & Run Locally

### Prerequisites
- Node.js v18+
- npm v9+

---

### 1. Backend

```bash
cd backend

# Copy environment config
cp .env.example .env

# Install dependencies
npm install

# Start dev server (with auto-reload)
npm run dev

# OR start production server
npm start
```

Backend runs at: **http://localhost:5000**

---

### 2. Frontend

Open a **new terminal**:

```bash
cd frontend

# Copy environment config
cp .env.example .env

# Install dependencies
npm install

# Start React dev server
npm start
```

Frontend runs at: **http://localhost:3000**

---

## 🗄️ Database

The app uses **SQLite** via the `sqlite3` npm package.

- Database file: `backend/database.sqlite`
- Auto-created on first server start if missing
- Pre-seeded with 4 sample notes for demo purposes

### Schema

```sql
CREATE TABLE notes (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  title      TEXT NOT NULL DEFAULT 'Untitled',
  content    TEXT NOT NULL DEFAULT '',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🔌 API Endpoints

| Method | Endpoint      | Description              |
|--------|---------------|--------------------------|
| GET    | /health       | Health check             |
| GET    | /notes        | List all notes (paginated, searchable) |
| GET    | /notes/:id    | Get a single note        |
| POST   | /notes        | Create a new note        |
| PUT    | /notes/:id    | Update a note            |
| DELETE | /notes/:id    | Delete a note            |

### Query params for GET /notes
- `search` — full-text search across title & content
- `page` — page number (default: 1)
- `limit` — results per page (default: 20)

---

## ✨ Features

### Core
- ✅ Create, edit, delete, and list notes
- ✅ Markdown editor with live split-screen preview
- ✅ Persistent SQLite storage
- ✅ RESTful API with proper status codes

### Bonus
- ✅ **Debounced auto-save** (saves 1.5s after you stop typing)
- ✅ **Search** across all note titles and content
- ✅ **Dark mode** with localStorage persistence
- ✅ **Ctrl+S / Cmd+S** keyboard shortcut to save
- ✅ **Responsive design** — works on mobile & desktop
- ✅ **Pagination** support in the API

---

## 🚀 Deployment

### Frontend → Vercel
```bash
cd frontend && npm run build
# Deploy the build/ folder to Vercel
```

### Backend → Render
1. Push to GitHub
2. Create a new Web Service on Render
3. Set Build Command: `npm install`
4. Set Start Command: `npm start`
5. Add env var: `FRONTEND_URL=https://your-vercel-app.vercel.app`

---

## 📦 Environment Variables

### backend/.env
```
PORT=5000
FRONTEND_URL=http://localhost:3000
```

### frontend/.env
```
REACT_APP_API_URL=http://localhost:5000
```
