from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from app.api.v1 import auth as auth_router
from app.api.v1 import projects as projects_router
import app.models  # noqa: F401

app = FastAPI(title="Task History Hub (V2) Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.get("/api/hello")
async def hello():
    return {"message": "Task History Hub V2 backend - placeholder"}


# include API routers
app.include_router(auth_router.router, prefix="/api/v1")
app.include_router(projects_router.router, prefix="/api/v1")
