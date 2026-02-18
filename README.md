# HRMS Lite

> A lightweight Human Resource Management System for managing employees and tracking daily attendance.

## 🌐 Live Demo

| Service | URL |
|---------|-----|
| Frontend | _Deploy to Vercel and update here_ |
| Backend API | _Deploy to Render and update here_ |
| API Docs | `<backend-url>/docs` |

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Vanilla CSS |
| Backend | Python FastAPI |
| Database | SQLite (via SQLAlchemy ORM) |
| Frontend Deploy | Vercel |
| Backend Deploy | Render |

## 📁 Project Structure

```
hrms-lite/
├── backend/          # FastAPI backend
│   ├── main.py       # App entry point
│   ├── database.py   # SQLAlchemy setup
│   ├── models.py     # DB models
│   ├── schemas.py    # Pydantic schemas
│   └── routers/
│       ├── employees.py
│       └── attendance.py
└── frontend/         # React + Vite frontend
    └── src/
        ├── components/
        ├── pages/
        └── services/
```

## 🚀 Running Locally

### Prerequisites
- Python 3.9+
- Node.js 18+

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start server
uvicorn main:app --reload --port 8000
```

API will be available at `http://localhost:8000`  
Interactive docs at `http://localhost:8000/docs`

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend will be available at `http://localhost:5173`

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/employees` | List all employees |
| POST | `/api/employees` | Create employee |
| DELETE | `/api/employees/{id}` | Delete employee |
| GET | `/api/attendance` | List attendance records |
| POST | `/api/attendance` | Mark attendance |
| GET | `/api/attendance/summary` | Attendance summary per employee |
| GET | `/api/dashboard` | Dashboard statistics |

## ✨ Features

- **Employee Management**: Add, view, and delete employees with unique ID and email validation
- **Attendance Tracking**: Mark daily attendance (Present/Absent) with duplicate prevention
- **Dashboard**: Real-time stats — total employees, today's present/absent counts
- **Attendance Summary**: Total present days per employee with attendance rate progress bar
- **Filters**: Filter attendance records by employee and date
- **UI States**: Loading, empty, and error states on all pages
- **Search**: Live search across employee list

## ⚠️ Assumptions & Limitations

- Single admin user — no authentication required
- SQLite database (file-based) — suitable for demo/small scale; swap to PostgreSQL for production
- No leave management, payroll, or advanced HR features (out of scope)
- Attendance can only be marked once per employee per day

## 🚢 Deployment

### Backend → Render

1. Push code to GitHub
2. Create new **Web Service** on [Render](https://render.com)
3. Set **Build Command**: `pip install -r requirements.txt`
4. Set **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Set **Root Directory**: `backend`

### Frontend → Vercel

1. Import GitHub repo on [Vercel](https://vercel.com)
2. Set **Root Directory**: `frontend`
3. Set **Environment Variable**: `VITE_API_URL=https://your-backend.onrender.com`
4. Deploy
