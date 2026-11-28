from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import User, UserFollow, UserSubscription
from app.schemas import FollowToggleResponse, SubscribeToggleResponse


def _ensure_target_user(db: Session, actor_id: int, target_user_id: int, action: str) -> None:
    if actor_id == target_user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"You cannot {action} yourself.",
        )
    if db.get(User, target_user_id) is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found.",
        )


def toggle_follow(db: Session, follower_id: int, target_user_id: int) -> FollowToggleResponse:
    """Toggle follow status from follower_id to target_user_id."""
    _ensure_target_user(db, follower_id, target_user_id, "follow")

    existing = db.scalar(
        select(UserFollow).where(
            UserFollow.follower_id == follower_id,
            UserFollow.following_id == target_user_id,
        )
    )
    if existing is not None:
        db.delete(existing)
        following = False
    else:
        db.add(UserFollow(follower_id=follower_id, following_id=target_user_id))
        following = True

    db.commit()
    followers_count = (
        db.scalar(
            select(func.count(UserFollow.id)).where(UserFollow.following_id == target_user_id)
        )
        or 0
    )
    return FollowToggleResponse(following=following, followers_count=followers_count)


def toggle_subscribe(
    db: Session,
    subscriber_id: int,
    target_user_id: int,
) -> SubscribeToggleResponse:
    """Toggle subscription status from subscriber_id to target_user_id."""
    _ensure_target_user(db, subscriber_id, target_user_id, "subscribe to")

    existing = db.scalar(
        select(UserSubscription).where(
            UserSubscription.subscriber_id == subscriber_id,
            UserSubscription.target_user_id == target_user_id,
        )
    )
    if existing is not None:
        db.delete(existing)
        subscribed = False
    else:
        db.add(UserSubscription(subscriber_id=subscriber_id, target_user_id=target_user_id))
        subscribed = True

    db.commit()
    subscribers_count = (
        db.scalar(
            select(func.count(UserSubscription.id)).where(
                UserSubscription.target_user_id == target_user_id
            )
        )
        or 0
    )
    return SubscribeToggleResponse(subscribed=subscribed, subscribers_count=subscribers_count)
