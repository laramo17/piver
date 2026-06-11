from datetime import datetime
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app import crud
from app.database import get_db
from app.models import EventType
from app.schemas import EventCreate, EventRead

router = APIRouter(prefix="/events", tags=["events"])


@router.post("", response_model=EventRead, status_code=status.HTTP_201_CREATED)
def create_event(body: EventCreate, db: Session = Depends(get_db)):
    return crud.create_event(db, body)


@router.get("", response_model=dict)
def list_events(
    user_id: str | None = Query(None),
    type: EventType | None = Query(None),
    created_after: datetime | None = Query(None, description="ISO 8601, e.g. 2024-01-01T00:00:00Z"),
    created_before: datetime | None = Query(None, description="ISO 8601, e.g. 2024-12-31T23:59:59Z"),
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    events = crud.list_events(
        db, user_id=user_id, event_type=type,
        created_after=created_after, created_before=created_before,
        limit=limit, offset=offset,
    )
    total = crud.count_events(
        db, user_id=user_id, event_type=type,
        created_after=created_after, created_before=created_before,
    )
    return {
        "total": total,
        "limit": limit,
        "offset": offset,
        "items": [EventRead.model_validate(e) for e in events],
    }
