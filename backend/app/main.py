from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router as api_router

# Load environment variables from backend/.env if present.
# No-op if the file does not exist or python-dotenv is absent.
load_dotenv()

app = FastAPI(
    title="VocalPrep API",
    description="Backend API for VocalPrep - English communication practice platform",
    version="0.1.0",
)

# Allow the Vite dev server (http://localhost:5173) to call the API during development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:4173"],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

# Include API routes
app.include_router(api_router, prefix="/api")