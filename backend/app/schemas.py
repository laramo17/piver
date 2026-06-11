import uuid
from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field

from app.models import EventType


class EventCreate(BaseModel):
    user_id: str = Field(..., min_length=1, max_length=255)
    type: EventType
    payload: dict[str, Any] | None = None


class EventRead(BaseModel):
    id: uuid.UUID
    user_id: str
    type: EventType
    created_at: datetime
    payload: dict[str, Any] | None

    model_config = {"from_attributes": True}


class EventTypeCount(BaseModel):
    type: EventType
    count: int


class UserSummary(BaseModel):
    user_id: str
    total_events: int
    breakdown: list[EventTypeCount]
    first_event_at: datetime | None
    last_event_at: datetime | None
