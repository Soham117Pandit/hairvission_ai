from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Any
from datetime import datetime


class RegisterRequest(BaseModel):
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=80)
    full_name: Optional[str] = None
    password: str = Field(..., min_length=8)

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int

class RefreshTokenRequest(BaseModel):
    refresh_token: str

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(..., min_length=8)


class UserResponse(BaseModel):
    id: int
    uuid: str
    email: str
    username: str
    full_name: Optional[str] = None
    avatar_url: Optional[str] = None
    role: str
    is_active: bool
    is_verified: bool
    created_at: datetime
    last_login_at: Optional[datetime] = None
    class Config:
        from_attributes = True

class UserUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    username: Optional[str] = Field(None, min_length=3, max_length=80)

class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str = Field(..., min_length=8)


class UploadResponse(BaseModel):
    id: int
    uuid: str
    session_name: Optional[str] = None
    front_image: str
    left_image: str
    right_image: str
    back_image: str
    status: str
    created_at: datetime
    class Config:
        from_attributes = True


class FaceAnalysisResponse(BaseModel):
    id: int
    upload_id: int
    face_shape: str
    face_shape_conf: float
    jaw_width: Optional[float] = None
    forehead_width: Optional[float] = None
    face_length: Optional[float] = None
    cheekbone_width: Optional[float] = None
    has_beard: bool
    beard_density: Optional[str] = None
    has_glasses: bool
    age_estimate: Optional[int] = None
    gender_estimate: Optional[str] = None
    skin_tone: Optional[str] = None
    created_at: datetime
    class Config:
        from_attributes = True


class HairAnalysisResponse(BaseModel):
    id: int
    upload_id: int
    density: str
    texture: str
    thickness: str
    hairline_type: Optional[str] = None
    hair_color: Optional[str] = None
    hair_length: Optional[str] = None
    scalp_visible: bool
    confidence: float
    created_at: datetime
    class Config:
        from_attributes = True


class RecommendationResponse(BaseModel):
    id: int
    hairstyle_name: str
    hairstyle_slug: str
    rank: int
    suitability_score: float
    maintenance_score: float
    trend_score: float
    overall_score: float
    description: Optional[str] = None
    reasons: Optional[List[str]] = None
    reference_image_url: Optional[str] = None
    class Config:
        from_attributes = True


class GeneratedImageResponse(BaseModel):
    id: int
    uuid: str
    hairstyle_name: str
    image_url: str
    thumbnail_url: Optional[str] = None
    generation_time: Optional[float] = None
    status: str
    is_favorite: bool
    created_at: datetime
    class Config:
        from_attributes = True


class FullAnalysisResponse(BaseModel):
    upload: UploadResponse
    face_analysis: Optional[FaceAnalysisResponse] = None
    hair_analysis: Optional[HairAnalysisResponse] = None
    recommendations: List[RecommendationResponse] = []
    generated_images: List[GeneratedImageResponse] = []


class SystemStatsResponse(BaseModel):
    total_users: int
    active_users: int
    total_uploads: int
    total_generated: int
    pending_jobs: int
