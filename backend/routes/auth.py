import uuid, secrets, logging
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from config.database import get_db
from config.settings import settings
from models.models import User, OAuthAccount
from schemas.schemas import (
    RegisterRequest, LoginRequest, TokenResponse,
    RefreshTokenRequest, ForgotPasswordRequest, ResetPasswordRequest, UserResponse,
)
from middleware.auth import (
    hash_password, verify_password, create_access_token,
    create_refresh_token, decode_token, get_current_user,
)
import httpx

router = APIRouter(prefix="/api/auth", tags=["auth"])
logger = logging.getLogger(__name__)


def _tokens(user: User) -> TokenResponse:
    data = {"sub": str(user.id)}
    return TokenResponse(
        access_token=create_access_token(data),
        refresh_token=create_refresh_token(data),
        token_type="bearer",
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )


@router.post("/register", response_model=UserResponse, status_code=201)
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == req.email).first():
        raise HTTPException(400, "Email already registered")
    if db.query(User).filter(User.username == req.username).first():
        raise HTTPException(400, "Username taken")
    user = User(
        uuid=str(uuid.uuid4()), email=req.email, username=req.username,
        full_name=req.full_name, password_hash=hash_password(req.password),
        is_verified=True, is_active=True,
    )
    db.add(user); db.commit(); db.refresh(user)
    return user


@router.post("/login", response_model=TokenResponse)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email, User.is_active == True).first()
    if not user or not user.password_hash or not verify_password(req.password, user.password_hash):
        raise HTTPException(401, "Invalid credentials")
    user.last_login_at = datetime.utcnow()
    db.commit()
    return _tokens(user)


@router.post("/refresh", response_model=TokenResponse)
def refresh(req: RefreshTokenRequest, db: Session = Depends(get_db)):
    payload = decode_token(req.refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(401, "Invalid refresh token")
    user = db.query(User).filter(User.id == int(payload["sub"]), User.is_active == True).first()
    if not user:
        raise HTTPException(401, "User not found")
    return _tokens(user)


@router.post("/logout")
def logout(current_user: User = Depends(get_current_user)):
    return {"message": "Logged out"}


@router.get("/me", response_model=UserResponse)
def me(current_user: User = Depends(get_current_user)):
    return current_user


@router.post("/forgot-password")
def forgot_password(req: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email).first()
    if user:
        token = secrets.token_urlsafe(32)
        user.reset_token = token
        user.reset_expires = datetime.utcnow() + timedelta(hours=1)
        db.commit()
        logger.info(f"Reset token for {user.email}: {token}")
    return {"message": "If that email exists, a reset link has been sent."}


@router.post("/reset-password")
def reset_password(req: ResetPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(
        User.reset_token == req.token,
        User.reset_expires > datetime.utcnow(),
    ).first()
    if not user:
        raise HTTPException(400, "Invalid or expired token")
    user.password_hash = hash_password(req.new_password)
    user.reset_token = None
    user.reset_expires = None
    db.commit()
    return {"message": "Password reset successfully"}


@router.get("/google")
def google_login():
    from urllib.parse import urlencode
    params = {
        "client_id": settings.GOOGLE_CLIENT_ID,
        "redirect_uri": settings.GOOGLE_REDIRECT_URI,
        "response_type": "code",
        "scope": "openid email profile",
        "access_type": "offline",
    }
    return {"auth_url": "https://accounts.google.com/o/oauth2/v2/auth?" + urlencode(params)}


@router.get("/google/callback", response_model=TokenResponse)
async def google_callback(code: str, db: Session = Depends(get_db)):
    async with httpx.AsyncClient() as client:
        r = await client.post("https://oauth2.googleapis.com/token", data={
            "code": code, "client_id": settings.GOOGLE_CLIENT_ID,
            "client_secret": settings.GOOGLE_CLIENT_SECRET,
            "redirect_uri": settings.GOOGLE_REDIRECT_URI,
            "grant_type": "authorization_code",
        })
        tokens = r.json()
        if "error" in tokens:
            raise HTTPException(400, tokens.get("error_description", "Google auth failed"))
        ur = await client.get("https://www.googleapis.com/oauth2/v2/userinfo",
                              headers={"Authorization": f"Bearer {tokens['access_token']}"})
        gdata = ur.json()

    oauth = db.query(OAuthAccount).filter(
        OAuthAccount.provider == "google", OAuthAccount.provider_id == gdata["id"]
    ).first()
    if oauth:
        user = db.query(User).filter(User.id == oauth.user_id).first()
    else:
        user = db.query(User).filter(User.email == gdata["email"]).first()
        if not user:
            base = gdata["email"].split("@")[0]; uname = base; i = 1
            while db.query(User).filter(User.username == uname).first():
                uname = f"{base}{i}"; i += 1
            user = User(uuid=str(uuid.uuid4()), email=gdata["email"], username=uname,
                        full_name=gdata.get("name"), avatar_url=gdata.get("picture"),
                        is_verified=True, is_active=True)
            db.add(user); db.flush()
        db.add(OAuthAccount(user_id=user.id, provider="google", provider_id=gdata["id"],
                            access_token=tokens.get("access_token")))
        db.commit(); db.refresh(user)

    user.last_login_at = datetime.utcnow()
    db.commit()
    return _tokens(user)
