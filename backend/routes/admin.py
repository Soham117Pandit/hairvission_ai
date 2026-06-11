from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from config.database import get_db
from models.models import User, Upload, GeneratedImage, ActivityLog
from schemas.schemas import SystemStatsResponse
from middleware.auth import require_admin

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/stats", response_model=SystemStatsResponse)
def stats(db: Session = Depends(get_db), _: User = Depends(require_admin)):
    return SystemStatsResponse(
        total_users=db.query(User).count(),
        active_users=db.query(User).filter(User.is_active == True).count(),
        total_uploads=db.query(Upload).count(),
        total_generated=db.query(GeneratedImage).count(),
        pending_jobs=db.query(Upload).filter(Upload.status.in_(["pending","processing"])).count(),
    )


@router.get("/users")
def list_users(skip: int = 0, limit: int = 50, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    users = db.query(User).offset(skip).limit(limit).all()
    return [{"id":u.id,"email":u.email,"username":u.username,"role":u.role,
             "is_active":u.is_active,"created_at":u.created_at} for u in users]


@router.put("/users/{user_id}/toggle-active")
def toggle_user(user_id: int, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user: raise HTTPException(404, "User not found")
    user.is_active = not user.is_active; db.commit()
    return {"message": f"User {'activated' if user.is_active else 'deactivated'}"}


@router.get("/uploads")
def list_uploads(skip: int = 0, limit: int = 50, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    uploads = db.query(Upload).order_by(Upload.created_at.desc()).offset(skip).limit(limit).all()
    return [{"id":u.id,"user_id":u.user_id,"status":u.status,"created_at":u.created_at} for u in uploads]
