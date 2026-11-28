from datetime import datetime
import re
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


USERNAME_RE = re.compile(r"^[a-zA-Z0-9._]+$")


class UserCreate(BaseModel):
    """Payload for registering a new user."""

    email: EmailStr
    username: str = Field(min_length=3, max_length=30)
    full_name: str = Field(default="", max_length=100)
    password: str = Field(min_length=6, max_length=128)

    @field_validator("username")
    @classmethod
    def normalize_username(cls, value: str) -> str:
        cleaned = value.strip().lower()
        if not USERNAME_RE.match(cleaned):
            raise ValueError("Username may only contain letters, numbers, periods, and underscores.")
        return cleaned

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: EmailStr) -> str:
        return str(value).strip().lower()

    @field_validator("full_name")
    @classmethod
    def normalize_full_name(cls, value: str) -> str:
        return value.strip()


class UserLogin(BaseModel):
    """Payload for logging in with email or username."""

    identifier: str = Field(min_length=1, max_length=255)
    password: str = Field(min_length=1, max_length=128)

    @field_validator("identifier")
    @classmethod
    def normalize_identifier(cls, value: str) -> str:
        return value.strip().lower()


class UserResponse(BaseModel):
    """Public user profile returned by auth endpoints."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    email: EmailStr
    full_name: str
    created_at: datetime


class AuthResponse(BaseModel):
    """Response returned on successful signup or login."""

    user: UserResponse
    access_token: str
    token_type: str = "bearer"


class MessageResponse(BaseModel):
    """Simple status message response."""

    message: str


class AuthorSummary(BaseModel):
    """Minimal author info embedded in posts and comments."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    full_name: str


class BentoCardItem(BaseModel):
    """Single tile inside a post's Bento grid."""

    title: str = Field(min_length=1, max_length=80)
    subtitle: str = Field(default="", max_length=160)
    badge: str = Field(default="", max_length=30)
    size: str = Field(default="small", pattern="^(small|wide|tall)$")
    theme: str = Field(default="neutral", pattern="^(neutral|sky|amber|purple|dark)$")
    image_url: str = Field(default="", max_length=500)

    @field_validator("title", "subtitle", "badge", "image_url")
    @classmethod
    def strip_bento_fields(cls, value: str) -> str:
        return value.strip()


class PostCreate(BaseModel):
    """Payload for creating a social media post."""

    title: str = Field(min_length=1, max_length=200)
    content: str = Field(min_length=1, max_length=5000)
    topic_tag: str = Field(default="", max_length=40)
    author_badge: str = Field(default="", max_length=40)
    image_urls: list[str] = Field(default_factory=list, max_length=6)
    bento_cards: list[BentoCardItem] = Field(default_factory=list, max_length=8)

    @field_validator("title", "content", "topic_tag", "author_badge")
    @classmethod
    def strip_text(cls, value: str) -> str:
        return value.strip()

    @field_validator("image_urls")
    @classmethod
    def clean_image_urls(cls, urls: list[str]) -> list[str]:
        return [u.strip() for u in urls if u and u.strip()]


class PostResponse(BaseModel):
    """Post representation with engagement metrics."""

    id: int
    title: str
    content: str
    topic_tag: str
    author_badge: str
    image_urls: list[str]
    bento_cards: list[BentoCardItem] = Field(default_factory=list)
    views_count: int
    likes_count: int
    comments_count: int
    is_liked: bool
    is_following: bool = False
    is_subscribed: bool = False
    created_at: datetime
    author: AuthorSummary


class FollowToggleResponse(BaseModel):
    """Result of toggling follow on a user."""

    following: bool
    followers_count: int


class SubscribeToggleResponse(BaseModel):
    """Result of toggling subscription to a user."""

    subscribed: bool
    subscribers_count: int


class LikeToggleResponse(BaseModel):
    """Result of toggling a like on a post."""

    liked: bool
    likes_count: int


class ViewIncrementResponse(BaseModel):
    """Updated view count for a post."""

    views_count: int


class CommentCreate(BaseModel):
    """Payload for creating a comment or reply on a post."""

    content: str = Field(min_length=1, max_length=2000)
    parent_id: int | None = None

    @field_validator("content")
    @classmethod
    def strip_content(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Comment cannot be empty.")
        return cleaned


class CommentResponse(BaseModel):
    """Comment representation returned by comment endpoints (2-level tree)."""

    id: int
    post_id: int
    parent_id: int | None = None
    content: str
    created_at: datetime
    author: AuthorSummary
    replies: list["CommentResponse"] = Field(default_factory=list)
