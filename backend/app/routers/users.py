from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import crud
from app.database import get_db
from app.schemas import UserSummary

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/{user_id}/summary", response_model=UserSummary)
def get_user_summary(user_id: str, db: Session = Depends(get_db)):
    summary = crud.get_user_summary(db, user_id)
    if summary.total_events == 0:
        raise HTTPException(status_code=404, detail=f"No events found for user '{user_id}'")
    return summary
