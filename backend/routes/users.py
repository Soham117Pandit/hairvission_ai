from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from config.database import get_db
from models.models import User, GeneratedImage, Favorite, Upload
from schemas.schemas import UserResponse, UserUpdateRequest, ChangePasswordRequest
from middleware.auth import get_current_user, hash_password, verify_password

router = APIRouter(prefix="/api/users", tags=["users"])


@router.get("/me", response_model=UserResponse)
def get_profile(u: User = Depends(get_current_user)):
    return u


@router.put("/me", response_model=UserResponse)
def update_profile(req: UserUpdateRequest, u: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if req.username and req.username != u.username:
        if db.query(User).filter(User.username == req.username).first():
            raise HTTPException(400, "Username taken")
        u.username = req.username
    if req.full_name is not None:
        u.full_name = req.full_name
    db.commit(); db.refresh(u)
    return u


@router.post("/me/change-password")
def change_password(req: ChangePasswordRequest, u: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not u.password_hash:
        raise HTTPException(400, "OAuth account — cannot change password")
    if not verify_password(req.old_password, u.password_hash):
        raise HTTPException(400, "Current password incorrect")
    u.password_hash = hash_password(req.new_password)
    db.commit()
    return {"message": "Password changed"}


@router.get("/me/stats")
def get_stats(u: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return {
        "total_uploads":   db.query(Upload).filter(Upload.user_id == u.id).count(),
        "total_generated": db.query(GeneratedImage).filter(GeneratedImage.user_id == u.id).count(),
        "total_favorites": db.query(Favorite).filter(Favorite.user_id == u.id).count(),
    }


@router.get("/me/favorites")
def get_favorites(u: User = Depends(get_current_user), db: Session = Depends(get_db)):
    imgs = (db.query(GeneratedImage)
            .join(Favorite, Favorite.generated_image_id == GeneratedImage.id)
            .filter(Favorite.user_id == u.id).all())
    return [{"id": i.id, "hairstyle_name": i.hairstyle_name, "image_url": i.image_url} for i in imgs]


@router.post("/me/favorites/{image_id}")
def add_favorite(image_id: int, u: User = Depends(get_current_user), db: Session = Depends(get_db)):
    img = db.query(GeneratedImage).filter(GeneratedImage.id == image_id, GeneratedImage.user_id == u.id).first()
    if not img:
        raise HTTPException(404, "Image not found")
    if not db.query(Favorite).filter(Favorite.user_id == u.id, Favorite.generated_image_id == image_id).first():
        db.add(Favorite(user_id=u.id, generated_image_id=image_id)); db.commit()
    return {"message": "Added to favorites"}


@router.delete("/me/favorites/{image_id}")
def remove_favorite(image_id: int, u: User = Depends(get_current_user), db: Session = Depends(get_db)):
    fav = db.query(Favorite).filter(Favorite.user_id == u.id, Favorite.generated_image_id == image_id).first()
    if fav:
        db.delete(fav); db.commit()
    return {"message": "Removed"}
