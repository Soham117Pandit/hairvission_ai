from sqlalchemy import (
    Column, BigInteger, String, Boolean, DateTime, Text, JSON,
    Numeric, ForeignKey, SmallInteger, func, Index, UniqueConstraint
)
from sqlalchemy.orm import relationship
from config.database import Base


class User(Base):
    __tablename__ = "users"

    id            = Column(BigInteger, primary_key=True, autoincrement=True)
    uuid          = Column(String(36),  unique=True, nullable=False)
    email         = Column(String(255), unique=True, nullable=False)
    username      = Column(String(80),  unique=True, nullable=False)
    full_name     = Column(String(150))
    password_hash = Column(String(255))
    avatar_url    = Column(String(512))
    role          = Column(String(20),  default="user",  nullable=False)
    is_active     = Column(Boolean,     default=True,    nullable=False)
    is_verified   = Column(Boolean,     default=False,   nullable=False)
    verify_token  = Column(String(255))
    reset_token   = Column(String(255))
    reset_expires = Column(DateTime)
    created_at    = Column(DateTime, server_default=func.now())
    updated_at    = Column(DateTime, server_default=func.now(), onupdate=func.now())
    last_login_at = Column(DateTime)

    uploads        = relationship("Upload",       back_populates="user", cascade="all, delete-orphan")
    oauth_accounts = relationship("OAuthAccount", back_populates="user", cascade="all, delete-orphan")


class OAuthAccount(Base):
    __tablename__ = "oauth_accounts"

    id            = Column(BigInteger, primary_key=True, autoincrement=True)
    user_id       = Column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    provider      = Column(String(30),  nullable=False)
    provider_id   = Column(String(255), nullable=False)
    access_token  = Column(Text)
    refresh_token = Column(Text)
    token_expires = Column(DateTime)
    created_at    = Column(DateTime, server_default=func.now())
    updated_at    = Column(DateTime, server_default=func.now(), onupdate=func.now())

    user = relationship("User", back_populates="oauth_accounts")

    __table_args__ = (UniqueConstraint("provider", "provider_id", name="uq_oauth_provider"),)


class Upload(Base):
    __tablename__ = "uploads"

    id            = Column(BigInteger, primary_key=True, autoincrement=True)
    uuid          = Column(String(36),  unique=True, nullable=False)
    user_id       = Column(BigInteger,  ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    session_name  = Column(String(150))
    front_image   = Column(String(512), nullable=False)
    left_image    = Column(String(512), nullable=False)
    right_image   = Column(String(512), nullable=False)
    back_image    = Column(String(512), nullable=False)
    status        = Column(String(20),  default="pending", nullable=False)
    error_message = Column(Text)
    created_at    = Column(DateTime, server_default=func.now())
    updated_at    = Column(DateTime, server_default=func.now(), onupdate=func.now())

    user             = relationship("Upload.__class__.__mro__"[0]  if False else "User",            back_populates="uploads")
    face_analysis    = relationship("FaceAnalysis",  back_populates="upload", uselist=False, cascade="all, delete-orphan")
    hair_analysis    = relationship("HairAnalysis",  back_populates="upload", uselist=False, cascade="all, delete-orphan")
    recommendations  = relationship("Recommendation",  back_populates="upload", cascade="all, delete-orphan")
    generated_images = relationship("GeneratedImage",  back_populates="upload", cascade="all, delete-orphan")


# Fix relationship
Upload.user = relationship("User", back_populates="uploads")


class FaceAnalysis(Base):
    __tablename__ = "face_analysis"

    id              = Column(BigInteger, primary_key=True, autoincrement=True)
    upload_id       = Column(BigInteger, ForeignKey("uploads.id", ondelete="CASCADE"), unique=True, nullable=False)
    user_id         = Column(BigInteger, ForeignKey("users.id",   ondelete="CASCADE"), nullable=False)
    face_shape      = Column(String(30), nullable=False)
    face_shape_conf = Column(Numeric(5, 4), default=0)
    jaw_width       = Column(Numeric(8, 4))
    forehead_width  = Column(Numeric(8, 4))
    face_length     = Column(Numeric(8, 4))
    cheekbone_width = Column(Numeric(8, 4))
    has_beard       = Column(Boolean, default=False)
    beard_density   = Column(String(20))
    has_glasses     = Column(Boolean, default=False)
    age_estimate    = Column(SmallInteger)
    gender_estimate = Column(String(20))
    skin_tone       = Column(String(20))
    raw_landmarks   = Column(JSON)
    created_at      = Column(DateTime, server_default=func.now())

    upload = relationship("Upload", back_populates="face_analysis")


class HairAnalysis(Base):
    __tablename__ = "hair_analysis"

    id            = Column(BigInteger, primary_key=True, autoincrement=True)
    upload_id     = Column(BigInteger, ForeignKey("uploads.id", ondelete="CASCADE"), unique=True, nullable=False)
    user_id       = Column(BigInteger, ForeignKey("users.id",   ondelete="CASCADE"), nullable=False)
    density       = Column(String(20), default="medium")
    texture       = Column(String(20), default="straight")
    thickness     = Column(String(20), default="medium")
    hairline_type = Column(String(30))
    hair_color    = Column(String(30))
    hair_length   = Column(String(20))
    scalp_visible = Column(Boolean, default=False)
    confidence    = Column(Numeric(5, 4), default=0)
    created_at    = Column(DateTime, server_default=func.now())

    upload = relationship("Upload", back_populates="hair_analysis")


class Recommendation(Base):
    __tablename__ = "recommendations"

    id                  = Column(BigInteger, primary_key=True, autoincrement=True)
    upload_id           = Column(BigInteger, ForeignKey("uploads.id", ondelete="CASCADE"), nullable=False)
    user_id             = Column(BigInteger, ForeignKey("users.id",   ondelete="CASCADE"), nullable=False)
    hairstyle_name      = Column(String(100), nullable=False)
    hairstyle_slug      = Column(String(100), nullable=False)
    rank                = Column(SmallInteger, default=1)
    suitability_score   = Column(Numeric(4, 2), default=0)
    maintenance_score   = Column(Numeric(4, 2), default=0)
    trend_score         = Column(Numeric(4, 2), default=0)
    overall_score       = Column(Numeric(4, 2), default=0)
    description         = Column(Text)
    reasons             = Column(JSON)
    reference_image_url = Column(String(512))
    created_at          = Column(DateTime, server_default=func.now())

    upload = relationship("Upload", back_populates="recommendations")


class GeneratedImage(Base):
    __tablename__ = "generated_images"

    id                = Column(BigInteger, primary_key=True, autoincrement=True)
    uuid              = Column(String(36),  unique=True, nullable=False)
    upload_id         = Column(BigInteger,  ForeignKey("uploads.id",       ondelete="CASCADE"),  nullable=False)
    user_id           = Column(BigInteger,  ForeignKey("users.id",         ondelete="CASCADE"),  nullable=False)
    recommendation_id = Column(BigInteger,  ForeignKey("recommendations.id", ondelete="SET NULL"))
    hairstyle_name    = Column(String(100), nullable=False)
    image_url         = Column(String(512), nullable=False)
    thumbnail_url     = Column(String(512))
    generation_time   = Column(Numeric(6, 2))
    model_used        = Column(String(100))
    prompt_used       = Column(Text)
    status            = Column(String(20),  default="completed")
    is_favorite       = Column(Boolean, default=False)
    created_at        = Column(DateTime, server_default=func.now())

    upload = relationship("Upload", back_populates="generated_images")


class Favorite(Base):
    __tablename__ = "favorites"

    id                 = Column(BigInteger, primary_key=True, autoincrement=True)
    user_id            = Column(BigInteger, ForeignKey("users.id",            ondelete="CASCADE"), nullable=False)
    generated_image_id = Column(BigInteger, ForeignKey("generated_images.id", ondelete="CASCADE"), nullable=False)
    created_at         = Column(DateTime, server_default=func.now())

    __table_args__ = (UniqueConstraint("user_id", "generated_image_id", name="uq_fav_user_img"),)


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id          = Column(BigInteger, primary_key=True, autoincrement=True)
    user_id     = Column(BigInteger, ForeignKey("users.id", ondelete="SET NULL"))
    action      = Column(String(100), nullable=False)
    entity_type = Column(String(50))
    entity_id   = Column(BigInteger)
    ip_address  = Column(String(45))
    user_agent  = Column(Text)
    metadata    = Column(JSON)
    created_at  = Column(DateTime, server_default=func.now())
