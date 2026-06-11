from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine
from app.routers import events, users

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Piver Events API",
    description="Event ingestion and user activity summary API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(events.router)
app.include_router(users.router)


@app.get("/health")
def health():
    return {"status": "ok"}
