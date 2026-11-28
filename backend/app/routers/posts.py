from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import (
    LikeToggleResponse,
    MessageResponse,
    PostCreate,
    PostResponse,
    ViewIncrementResponse,
)
from app.security import get_current_user, get_optional_current_user
from app.services import post_service

router = APIRouter(prefix="/api/posts", tags=["posts"])


@router.get("", response_model=list[PostResponse])
def list_posts(
    topic: str | None = Query(default=None),
    current_user: User | None = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
) -> list[PostResponse]:
    """List community posts, optionally filtered by topic tag."""
    return post_service.list_posts(
        db=db,
        current_user_id=current_user.id if current_user else None,
        topic=topic,
    )


@router.post("", response_model=PostResponse, status_code=status.HTTP_201_CREATED)
def create_post(
    payload: PostCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PostResponse:
    """Create a new community post."""
    return post_service.create_post(db=db, author=current_user, payload=payload)


@router.get("/{post_id}", response_model=PostResponse)
def get_post(
    post_id: int,
    current_user: User | None = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
) -> PostResponse:
    """Fetch a single post and increment its view count."""
    return post_service.get_post(
        db=db,
        post_id=post_id,
        current_user_id=current_user.id if current_user else None,
        increment_views=True,
    )


@router.post("/{post_id}/view", response_model=ViewIncrementResponse)
def record_view(
    post_id: int,
    current_user: User | None = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
) -> ViewIncrementResponse:
    """Record a post view (deduplicated per authenticated user)."""
    return post_service.increment_view(
        db=db,
        post_id=post_id,
        current_user_id=current_user.id if current_user else None,
    )


@router.post("/{post_id}/like", response_model=LikeToggleResponse)
def toggle_like(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> LikeToggleResponse:
    """Toggle like status for the current user on a post."""
    return post_service.toggle_like(db=db, post_id=post_id, user_id=current_user.id)


@router.delete("/{post_id}", response_model=MessageResponse)
def delete_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MessageResponse:
    """Delete a post owned by the current user."""
    post_service.delete_post(db=db, post_id=post_id, user_id=current_user.id)
    return MessageResponse(message="Post deleted successfully.")
