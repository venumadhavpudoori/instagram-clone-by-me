from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import CommentCreate, CommentResponse, MessageResponse
from app.security import get_current_user
from app.services import comment_service

router = APIRouter(prefix="/api/posts/{post_id}/comments", tags=["comments"])


@router.get("", response_model=list[CommentResponse])
def list_comments(post_id: int, db: Session = Depends(get_db)) -> list[CommentResponse]:
    """List all comments for a post."""
    return comment_service.list_comments(db=db, post_id=post_id)


@router.post("", response_model=CommentResponse, status_code=status.HTTP_201_CREATED)
def create_comment(
    post_id: int,
    payload: CommentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CommentResponse:
    """Create a new comment on a post."""
    return comment_service.create_comment(
        db=db,
        post_id=post_id,
        author=current_user,
        payload=payload,
    )


@router.delete("/{comment_id}", response_model=MessageResponse)
def delete_comment(
    post_id: int,
    comment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MessageResponse:
    """Delete a comment owned by the current user."""
    comment_service.delete_comment(
        db=db,
        post_id=post_id,
        comment_id=comment_id,
        user_id=current_user.id,
    )
    return MessageResponse(message="Comment deleted successfully.")
