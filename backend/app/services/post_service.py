from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.models import Comment, Post, PostLike, PostView, User, UserFollow, UserSubscription
from app.schemas import (
    AuthorSummary,
    BentoCardItem,
    LikeToggleResponse,
    PostCreate,
    PostResponse,
    ViewIncrementResponse,
)


def _serialize_post(
    post: Post,
    likes_count: int,
    comments_count: int,
    is_liked: bool,
    is_following: bool = False,
    is_subscribed: bool = False,
) -> PostResponse:
    return PostResponse(
        id=post.id,
        title=post.title,
        content=post.content,
        topic_tag=post.topic_tag,
        author_badge=post.author_badge,
        image_urls=post.image_urls or [],
        bento_cards=[BentoCardItem.model_validate(item) for item in (post.bento_cards or [])],
        views_count=post.views_count,
        likes_count=likes_count,
        comments_count=comments_count,
        is_liked=is_liked,
        is_following=is_following,
        is_subscribed=is_subscribed,
        created_at=post.created_at,
        author=AuthorSummary.model_validate(post.author),
    )


def _get_post_or_404(db: Session, post_id: int) -> Post:
    post = db.scalar(select(Post).options(joinedload(Post.author)).where(Post.id == post_id))
    if post is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found.",
        )
    return post


def _record_unique_views(db: Session, posts: list[Post], user_id: int | None) -> None:
    """Record a unique view for each post the given user has not viewed yet."""
    if user_id is None or not posts:
        return

    post_ids = [post.id for post in posts]
    already_viewed = set(
        db.scalars(
            select(PostView.post_id).where(
                PostView.post_id.in_(post_ids),
                PostView.user_id == user_id,
            )
        ).all()
    )

    new_views = [post for post in posts if post.id not in already_viewed]
    if not new_views:
        return

    for post in new_views:
        db.add(PostView(post_id=post.id, user_id=user_id))
        post.views_count += 1
    db.commit()


def list_posts(
    db: Session,
    current_user_id: int | None = None,
    topic: str | None = None,
) -> list[PostResponse]:
    """Return posts ordered newest-first with aggregated like and comment counts."""
    stmt = select(Post).options(joinedload(Post.author)).order_by(Post.created_at.desc())
    if topic and topic.strip():
        stmt = stmt.where(Post.topic_tag == topic.strip())

    posts = list(db.scalars(stmt).all())
    if not posts:
        return []

    _record_unique_views(db, posts, current_user_id)

    post_ids = [post.id for post in posts]

    like_rows = db.execute(
        select(PostLike.post_id, func.count(PostLike.id))
        .where(PostLike.post_id.in_(post_ids))
        .group_by(PostLike.post_id)
    ).all()
    likes_map = {post_id: count for post_id, count in like_rows}

    comment_rows = db.execute(
        select(Comment.post_id, func.count(Comment.id))
        .where(Comment.post_id.in_(post_ids))
        .group_by(Comment.post_id)
    ).all()
    comments_map = {post_id: count for post_id, count in comment_rows}

    liked_post_ids: set[int] = set()
    following_author_ids: set[int] = set()
    subscribed_author_ids: set[int] = set()
    if current_user_id is not None:
        author_ids = list({post.author_id for post in posts})
        liked_post_ids = set(
            db.scalars(
                select(PostLike.post_id).where(
                    PostLike.post_id.in_(post_ids),
                    PostLike.user_id == current_user_id,
                )
            ).all()
        )
        following_author_ids = set(
            db.scalars(
                select(UserFollow.following_id).where(
                    UserFollow.follower_id == current_user_id,
                    UserFollow.following_id.in_(author_ids),
                )
            ).all()
        )
        subscribed_author_ids = set(
            db.scalars(
                select(UserSubscription.target_user_id).where(
                    UserSubscription.subscriber_id == current_user_id,
                    UserSubscription.target_user_id.in_(author_ids),
                )
            ).all()
        )

    return [
        _serialize_post(
            post=post,
            likes_count=likes_map.get(post.id, 0),
            comments_count=comments_map.get(post.id, 0),
            is_liked=post.id in liked_post_ids,
            is_following=post.author_id in following_author_ids,
            is_subscribed=post.author_id in subscribed_author_ids,
        )
        for post in posts
    ]


def get_post(
    db: Session,
    post_id: int,
    current_user_id: int | None = None,
    increment_views: bool = True,
) -> PostResponse:
    """Fetch a single post and record a unique view for the current user."""
    post = _get_post_or_404(db, post_id)
    if increment_views:
        if current_user_id is not None:
            _record_unique_views(db, [post], current_user_id)
        else:
            post.views_count += 1
            db.commit()
        db.refresh(post)

    likes_count = (
        db.scalar(select(func.count(PostLike.id)).where(PostLike.post_id == post.id)) or 0
    )
    comments_count = (
        db.scalar(select(func.count(Comment.id)).where(Comment.post_id == post.id)) or 0
    )
    is_liked = False
    if current_user_id is not None:
        is_liked = (
            db.scalar(
                select(PostLike.id).where(
                    PostLike.post_id == post.id,
                    PostLike.user_id == current_user_id,
                )
            )
            is not None
        )

    return _serialize_post(post, likes_count, comments_count, is_liked)


def create_post(db: Session, author: User, payload: PostCreate) -> PostResponse:
    """Create and persist a new post authored by the given user."""
    post = Post(
        author_id=author.id,
        author_badge=payload.author_badge,
        topic_tag=payload.topic_tag,
        title=payload.title,
        content=payload.content,
        image_urls=payload.image_urls,
        bento_cards=[card.model_dump() for card in payload.bento_cards],
        views_count=1,
    )
    db.add(post)
    db.commit()
    db.refresh(post)
    db.add(PostView(post_id=post.id, user_id=author.id))
    db.commit()
    post.author = author
    return _serialize_post(post, likes_count=0, comments_count=0, is_liked=False)


def toggle_like(db: Session, post_id: int, user_id: int) -> LikeToggleResponse:
    """Toggle a user's like on a post and return the updated count."""
    _get_post_or_404(db, post_id)

    existing_like = db.scalar(
        select(PostLike).where(PostLike.post_id == post_id, PostLike.user_id == user_id)
    )
    if existing_like is not None:
        db.delete(existing_like)
        liked = False
    else:
        db.add(PostLike(post_id=post_id, user_id=user_id))
        liked = True

    db.commit()
    likes_count = db.scalar(select(func.count(PostLike.id)).where(PostLike.post_id == post_id)) or 0
    return LikeToggleResponse(liked=liked, likes_count=likes_count)


def increment_view(
    db: Session,
    post_id: int,
    current_user_id: int | None = None,
) -> ViewIncrementResponse:
    """Record a view for a post (unique per authenticated user)."""
    post = _get_post_or_404(db, post_id)
    if current_user_id is not None:
        _record_unique_views(db, [post], current_user_id)
    else:
        post.views_count += 1
        db.commit()
    db.refresh(post)
    return ViewIncrementResponse(views_count=post.views_count)


def delete_post(db: Session, post_id: int, user_id: int) -> None:
    """Delete a post if owned by the requesting user."""
    post = _get_post_or_404(db, post_id)
    if post.author_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only delete your own posts.",
        )
    db.delete(post)
    db.commit()
