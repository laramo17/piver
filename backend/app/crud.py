from datetime import datetime
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Event, EventType
from app.schemas import EventCreate, EventTypeCount, UserSummary


def create_event(db: Session, data: EventCreate) -> Event:
    event = Event(**data.model_dump())
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


def list_events(
    db: Session,
    user_id: str | None = None,
    event_type: EventType | None = None,
    limit: int = 100,
    offset: int = 0,
) -> list[Event]:
    q = select(Event)
    if user_id:
        q = q.where(Event.user_id == user_id)
    if event_type:
        q = q.where(Event.type == event_type)
    q = q.order_by(Event.created_at.desc()).limit(limit).offset(offset)
    return list(db.execute(q).scalars())


def count_events(
    db: Session,
    user_id: str | None = None,
    event_type: EventType | None = None,
) -> int:
    q = select(func.count()).select_from(Event)
    if user_id:
        q = q.where(Event.user_id == user_id)
    if event_type:
        q = q.where(Event.type == event_type)
    return db.execute(q).scalar_one()


def get_user_summary(db: Session, user_id: str) -> UserSummary:
    rows = db.execute(
        select(Event.type, func.count().label("count"))
        .where(Event.user_id == user_id)
        .group_by(Event.type)
    ).all()

    total = sum(r.count for r in rows)
    breakdown = [EventTypeCount(type=r.type, count=r.count) for r in rows]

    bounds = db.execute(
        select(func.min(Event.created_at), func.max(Event.created_at)).where(
            Event.user_id == user_id
        )
    ).one()

    return UserSummary(
        user_id=user_id,
        total_events=total,
        breakdown=breakdown,
        first_event_at=bounds[0],
        last_event_at=bounds[1],
    )
