# VocalPrep

A free, Versant-style English communication practice platform for personal practice.

## Features

- Practice English communication skills with confidence
- Versant-style assessment-style exercises
- Track progress with practice history
- AI-powered evaluation (coming soon)

## Project Structure

```
VocalPrep/
├── frontend/           # React + TypeScript frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── data/
│   │   ├── types/
│   │   └── utils/
│   └── package.json
│
├── backend/            # FastAPI backend
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── tests/
│   └── requirements.txt
│
├── .gitignore
└── README.md
```

## Tech Stack

**Frontend:**
- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Lucide React icons

**Backend:**
- Python
- FastAPI
- Uvicorn

## Getting Started

### Prerequisites

- Node.js 18+ 
- Python 3.9+
- npm or yarn

### Install Dependencies

```bash
# Frontend
cd frontend
npm install

# Backend
cd ../backend
pip install -r requirements.txt
```

### Running the Application

```bash
# Start frontend
cd frontend
npm run dev

# Start backend
cd backend
uvicorn app.main:app --reload
```

## API Endpoints

### GET /api/health

Health check endpoint to verify the backend is running.

**Response:**
```json
{
  "status": "ok",
  "message": "VocalPrep backend is running"
}
```

## Development

Both frontend and backend run in development mode by default:

- Frontend: `npm run dev` (http://localhost:5173)
- Backend: `uvicorn app.main:app --reload` (http://localhost:8000)

## License

This project is independently developed and not affiliated with the official Versant product.