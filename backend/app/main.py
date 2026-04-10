from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from app.api import auth, admin, employee, public
from app.core.config import settings

app = FastAPI(title="NFC Employee ID API", version="1.0.0")

# ── CORS ─────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # tighten in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Static uploads ───────────────────────────────────────────
Path(settings.UPLOAD_DIR).mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# ── Routers ──────────────────────────────────────────────────
app.include_router(auth.router,     prefix="/api")
app.include_router(admin.router,    prefix="/api")
app.include_router(employee.router, prefix="/api")
app.include_router(public.router,   prefix="/api")


@app.get("/health")
async def health():
    return {"status": "ok"}
