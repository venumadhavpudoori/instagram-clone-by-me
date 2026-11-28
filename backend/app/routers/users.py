from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import FollowToggleResponse, SubscribeToggleResponse
from app.security import get_current_user
from app.services import user_relation_service

router = APIRouter(prefix="/api/users", tags=["users"])


@router.post("/{user_id}/follow", response_model=FollowToggleResponse)
def toggle_follow(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> FollowToggleResponse:
    """Follow or unfollow a user."""
    return user_relation_service.toggle_follow(
        db=db,
        follower_id=current_user.id,
        target_user_id=user_id,
    )


@router.post("/{user_id}/subscribe", response_model=SubscribeToggleResponse)
def toggle_subscribe(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SubscribeToggleResponse:
    """Subscribe or unsubscribe to a user."""
    return user_relation_service.toggle_subscribe(
        db=db,
        subscriber_id=current_user.id,
        target_user_id=user_id,
    )
