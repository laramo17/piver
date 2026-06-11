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


def _apply_filters(q, user_id, event_type, created_after, created_before):
    if user_id:
        q = q.where(Event.user_id == user_id)
    if event_type:
        q = q.where(Event.type == event_type)
    if created_after:
        q = q.where(Event.created_at >= created_after)
    if created_before:
        q = q.where(Event.created_at <= created_before)
    return q


def list_events(
    db: Session,
    user_id: str | None = None,
    event_type: EventType | None = None,
    created_after: datetime | None = None,
    created_before: datetime | None = None,
    limit: int = 100,
    offset: int = 0,
) -> list[Event]:
    q = _apply_filters(select(Event), user_id, event_type, created_after, created_before)
    q = q.order_by(Event.created_at.desc()).limit(limit).offset(offset)
    return list(db.execute(q).scalars())


def count_events(
    db: Session,
    user_id: str | None = None,
    event_type: EventType | None = None,
    created_after: datetime | None = None,
    created_before: datetime | None = None,
) -> int:
    q = _apply_filters(
        select(func.count()).select_from(Event), user_id, event_type, created_after, created_before
    )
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
