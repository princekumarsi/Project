# Resumaze

Resume builder and analysis app with a React (Vite) frontend and Flask backend.

## Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.10+
- **MongoDB** (local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))
- **OpenAI API key** (for resume analysis/optimization)

Optional for PDF export from HTML:
- **wkhtmltopdf** ([download](https://wkhtmltopdf.org/downloads.html)) — required for `pdfkit`; add its `bin` folder to your PATH.

## Setup

### 1. Backend

```powershell
cd backend

# Create and activate virtual environment (already done if you ran setup)
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install dependencies (already done)
pip install -r requirements.txt

# Install Playwright browsers (for PDF generation)
playwright install

# Copy env example and add your values
copy .env.example .env
# Edit .env: set MONGO_URI, SECRET_KEY, OPENAI_API_KEY
```

**Backend `.env`:**

| Variable        | Description                    |
|----------------|--------------------------------|
| `MONGO_URI`    | MongoDB connection string      |
| `SECRET_KEY`   | Flask secret key               |
| `OPENAI_API_KEY` | OpenAI API key for analysis |

### 2. Frontend

```powershell
cd frontend

# Install dependencies (already done)
npm install

# Copy env example and point to backend
copy .env.example .env
# Default: VITE_BASE_URL=http://localhost:5006
```

## Run

**Terminal 1 – Backend (port 5006):**

```powershell
cd backend
.\venv\Scripts\Activate.ps1
python run.py
```

**Terminal 2 – Frontend (port 3000):**

```powershell
cd frontend
npm run dev
```

Open **http://localhost:3000** in your browser.

## Scripts

| Location   | Command           | Description              |
|-----------|-------------------|--------------------------|
| Frontend  | `npm run dev`     | Start Vite dev server    |
| Frontend  | `npm run build`   | Production build         |
| Frontend  | `npm run preview` | Preview production build |
| Backend   | `python run.py`    | Start Flask on port 5006  |

## Notes

- **MongoDB**: Use a local instance or create a free cluster at MongoDB Atlas and set `MONGO_URI` in `backend/.env`.
- **pdfkit**: If you use PDF export from HTML, install wkhtmltopdf and ensure it’s on your PATH.
- **Playwright**: First run of `playwright install` may take a few minutes to download Chromium.
