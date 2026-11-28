from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models import Comment, Post, User
from app.schemas import AuthorSummary, CommentCreate, CommentResponse


def _ensure_post_exists(db: Session, post_id: int) -> None:
    exists = db.scalar(select(Post.id).where(Post.id == post_id))
    if exists is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found.",
        )


def _serialize_comment(
    comment: Comment,
    replies: list[CommentResponse] | None = None,
) -> CommentResponse:
    return CommentResponse(
        id=comment.id,
        post_id=comment.post_id,
        parent_id=comment.parent_id,
        content=comment.content,
        created_at=comment.created_at,
        author=AuthorSummary.model_validate(comment.author),
        replies=replies if replies is not None else [],
    )


def list_comments(db: Session, post_id: int) -> list[CommentResponse]:
    """Return 2-level comments (top-level comments with nested replies) ordered oldest-first."""
    _ensure_post_exists(db, post_id)
    rows = list(
        db.scalars(
            select(Comment)
            .options(joinedload(Comment.author))
            .where(Comment.post_id == post_id)
            .order_by(Comment.created_at.asc())
        ).all()
    )

    replies_by_parent: dict[int, list[CommentResponse]] = {}
    top_level: list[Comment] = []

    for row in rows:
        if row.parent_id is None:
            top_level.append(row)
        else:
            replies_by_parent.setdefault(row.parent_id, []).append(_serialize_comment(row))

    return [
        _serialize_comment(comment, replies=replies_by_parent.get(comment.id, []))
        for comment in top_level
    ]


def create_comment(
    db: Session,
    post_id: int,
    author: User,
    payload: CommentCreate,
) -> CommentResponse:
    """Add a new top-level comment or a level-2 reply to an existing post."""
    _ensure_post_exists(db, post_id)

    if payload.parent_id is not None:
        parent = db.scalar(
            select(Comment).where(Comment.id == payload.parent_id, Comment.post_id == post_id)
        )
        if parent is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Parent comment not found.",
            )
        if parent.parent_id is not None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Replies are limited to 2 levels.",
            )

    comment = Comment(
        post_id=post_id,
        parent_id=payload.parent_id,
        author_id=author.id,
        content=payload.content,
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)
    comment.author = author
    return _serialize_comment(comment)


def delete_comment(db: Session, post_id: int, comment_id: int, user_id: int) -> None:
    """Delete a comment (and its replies) if it belongs to the post and requesting user."""
    comment = db.scalar(
        select(Comment).where(Comment.id == comment_id, Comment.post_id == post_id)
    )
    if comment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Comment not found.",
        )
    if comment.author_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only delete your own comments.",
        )
    db.delete(comment)
    db.commit()
