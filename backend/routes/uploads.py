import uuid, os, logging, tempfile
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, BackgroundTasks
from sqlalchemy.orm import Session
from config.database import get_db
from config.settings import settings
from models.models import User, Upload, FaceAnalysis, HairAnalysis, Recommendation, GeneratedImage
from schemas.schemas import UploadResponse, FullAnalysisResponse
from middleware.auth import get_current_user
from ai.analyzer import FaceAnalyzer, HairAnalyzer, RecommendationEngine
from typing import List

router = APIRouter(prefix="/api/uploads", tags=["uploads"])
logger = logging.getLogger(__name__)

face_analyzer = FaceAnalyzer()
hair_analyzer = HairAnalyzer()
rec_engine    = RecommendationEngine()

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp", "image/jpg"}
MAX_SIZE = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024


def validate_file(file: UploadFile):
    ct = (file.content_type or "").lower()
    if ct not in ALLOWED_TYPES:
        raise HTTPException(400, f"Invalid type '{ct}'. Use JPG, PNG, or WEBP.")


async def read_upload(file: UploadFile) -> bytes:
    content = await file.read()
    if len(content) > MAX_SIZE:
        raise HTTPException(400, f"File too large. Max {settings.MAX_UPLOAD_SIZE_MB}MB.")
    return content


def save_temp(content: bytes, ext: str) -> str:
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=ext)
    tmp.write(content); tmp.close()
    return tmp.name


async def upload_to_cloudinary(content: bytes, filename: str) -> str:
    try:
        import cloudinary, cloudinary.uploader, io
        cloudinary.config(
            cloud_name=settings.CLOUDINARY_CLOUD_NAME,
            api_key=settings.CLOUDINARY_API_KEY,
            api_secret=settings.CLOUDINARY_API_SECRET,
        )
        r = cloudinary.uploader.upload(
            io.BytesIO(content),
            folder="hairvision/uploads",
            public_id=filename,
            overwrite=True,
            resource_type="image",
        )
        return r["secure_url"]
    except Exception as e:
        logger.error(f"Cloudinary upload failed: {e}")
        raise HTTPException(500, "Image upload to cloud failed. Check Cloudinary config.")


def save_local(content: bytes, filename: str, user_id: int) -> str:
    dest_dir = Path(settings.UPLOAD_DIR) / str(user_id)
    dest_dir.mkdir(parents=True, exist_ok=True)
    dest = dest_dir / filename
    with open(dest, "wb") as f:
        f.write(content)
    return str(dest)


async def store_file(content: bytes, original_name: str, user_id: int) -> str:
    ext = Path(original_name or "img.jpg").suffix.lower() or ".jpg"
    filename = f"{uuid.uuid4()}{ext}"
    if settings.USE_CLOUDINARY and settings.CLOUDINARY_CLOUD_NAME:
        return await upload_to_cloudinary(content, filename)
    return save_local(content, filename, user_id)


def run_analysis_bg(upload_id: int, db_url: str, front_tmp: str, back_tmp: str):
    from sqlalchemy import create_engine
    from sqlalchemy.orm import sessionmaker

    if db_url.startswith("postgres://"):
        db_url = db_url.replace("postgres://", "postgresql://", 1)

    engine = create_engine(db_url, pool_pre_ping=True,
                           connect_args={"sslmode":"require"} if db_url.startswith("postgresql") else {})
    db = sessionmaker(bind=engine)()
    try:
        upload = db.query(Upload).filter(Upload.id == upload_id).first()
        if not upload: return

        upload.status = "processing"; db.commit()

        face_data = face_analyzer.analyze(front_tmp)
        fa = FaceAnalysis(upload_id=upload.id, user_id=upload.user_id,
                          **{k:v for k,v in face_data.items() if k!="raw_landmarks"})
        db.add(fa)

        hair_data = hair_analyzer.analyze(back_tmp)
        ha = HairAnalysis(upload_id=upload.id, user_id=upload.user_id, **hair_data)
        db.add(ha)
        db.flush()

        recs = rec_engine.recommend(face_data, hair_data, top_n=10)
        for rec in recs:
            db.add(Recommendation(upload_id=upload.id, user_id=upload.user_id, **rec))

        upload.status = "completed"; db.commit()
        logger.info(f"Analysis complete: upload {upload_id}")
    except Exception as e:
        logger.error(f"Analysis failed upload {upload_id}: {e}")
        try:
            upload = db.query(Upload).filter(Upload.id == upload_id).first()
            if upload:
                upload.status = "failed"
                upload.error_message = str(e)[:500]
                db.commit()
        except: pass
    finally:
        db.close()
        for p in [front_tmp, back_tmp]:
            try:
                if p and os.path.exists(p): os.remove(p)
            except: pass


@router.post("/", response_model=UploadResponse, status_code=201)
async def create_upload(
    background_tasks: BackgroundTasks,
    session_name: str = None,
    front: UploadFile = File(...),
    left:  UploadFile = File(...),
    right: UploadFile = File(...),
    back:  UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    for f in [front, left, right, back]:
        validate_file(f)

    front_bytes = await read_upload(front)
    left_bytes  = await read_upload(left)
    right_bytes = await read_upload(right)
    back_bytes  = await read_upload(back)

    # Save local temp copies for AI processing
    front_tmp = save_temp(front_bytes, Path(front.filename or "f.jpg").suffix or ".jpg")
    back_tmp  = save_temp(back_bytes,  Path(back.filename  or "b.jpg").suffix or ".jpg")

    # Store to Cloudinary or local
    front_url = await store_file(front_bytes, front.filename or "front.jpg", current_user.id)
    left_url  = await store_file(left_bytes,  left.filename  or "left.jpg",  current_user.id)
    right_url = await store_file(right_bytes, right.filename or "right.jpg", current_user.id)
    back_url  = await store_file(back_bytes,  back.filename  or "back.jpg",  current_user.id)

    upload = Upload(
        uuid=str(uuid.uuid4()), user_id=current_user.id,
        session_name=session_name,
        front_image=front_url, left_image=left_url,
        right_image=right_url, back_image=back_url,
        status="pending",
    )
    db.add(upload); db.commit(); db.refresh(upload)

    background_tasks.add_task(
        run_analysis_bg, upload.id, settings.DATABASE_URL, front_tmp, back_tmp
    )
    return upload


@router.get("/", response_model=List[UploadResponse])
def list_uploads(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    skip: int = 0, limit: int = 20,
):
    return (db.query(Upload)
            .filter(Upload.user_id == current_user.id)
            .order_by(Upload.created_at.desc())
            .offset(skip).limit(limit).all())


@router.get("/{upload_id}", response_model=FullAnalysisResponse)
def get_upload(
    upload_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    upload = db.query(Upload).filter(
        Upload.id == upload_id, Upload.user_id == current_user.id
    ).first()
    if not upload:
        raise HTTPException(404, "Upload not found")

    recs = db.query(Recommendation).filter(
        Recommendation.upload_id == upload_id
    ).order_by(Recommendation.rank).all()

    imgs = db.query(GeneratedImage).filter(
        GeneratedImage.upload_id == upload_id
    ).all()

    return {"upload": upload, "face_analysis": upload.face_analysis,
            "hair_analysis": upload.hair_analysis,
            "recommendations": recs, "generated_images": imgs}


@router.delete("/{upload_id}", status_code=204)
def delete_upload(
    upload_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    upload = db.query(Upload).filter(
        Upload.id == upload_id, Upload.user_id == current_user.id
    ).first()
    if not upload:
        raise HTTPException(404, "Upload not found")
    db.delete(upload); db.commit()
