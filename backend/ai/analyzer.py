"""
Face & Hair Analysis — MediaPipe + OpenCV
Works on Render free tier (CPU only, no GPU needed).
"""
import cv2
import numpy as np
from typing import Dict, Any, Tuple
import logging

logger = logging.getLogger(__name__)

FACE_SHAPE_RULES = {
    "oval":      {"fw_jw": (1.0, 1.3),  "fl_cb": (1.3, 1.6)},
    "round":     {"fw_jw": (0.9, 1.15), "fl_cb": (1.0, 1.3)},
    "square":    {"fw_jw": (0.9, 1.1),  "fl_cb": (1.0, 1.2)},
    "rectangle": {"fw_jw": (0.9, 1.1),  "fl_cb": (1.5, 2.1)},
    "diamond":   {"fw_jw": (1.2, 1.6),  "fl_cb": (1.3, 1.8)},
    "heart":     {"fw_jw": (1.2, 1.6),  "fl_cb": (1.0, 1.5)},
}

ALL_HAIRSTYLES = {
    "buzz_cut":    {"name": "Buzz Cut",    "maintenance": 9, "trend": 7},
    "crew_cut":    {"name": "Crew Cut",    "maintenance": 8, "trend": 8},
    "french_crop": {"name": "French Crop", "maintenance": 7, "trend": 9},
    "fade":        {"name": "Fade",        "maintenance": 6, "trend": 9},
    "taper_fade":  {"name": "Taper Fade",  "maintenance": 6, "trend": 9},
    "quiff":       {"name": "Quiff",       "maintenance": 5, "trend": 8},
    "pompadour":   {"name": "Pompadour",   "maintenance": 4, "trend": 7},
    "curtains":    {"name": "Curtains",    "maintenance": 6, "trend": 9},
    "wolf_cut":    {"name": "Wolf Cut",    "maintenance": 5, "trend": 10},
    "undercut":    {"name": "Undercut",    "maintenance": 5, "trend": 7},
    "slick_back":  {"name": "Slick Back",  "maintenance": 5, "trend": 7},
    "caesar_cut":  {"name": "Caesar Cut",  "maintenance": 8, "trend": 6},
}

FACE_BEST = {
    "oval":      ["crew_cut","quiff","pompadour","curtains","wolf_cut","french_crop","fade","taper_fade"],
    "round":     ["quiff","pompadour","undercut","taper_fade","slick_back","french_crop","fade"],
    "square":    ["curtains","wolf_cut","french_crop","crew_cut","quiff","taper_fade"],
    "rectangle": ["curtains","caesar_cut","crew_cut","french_crop","fade"],
    "diamond":   ["curtains","quiff","wolf_cut","french_crop","crew_cut"],
    "heart":     ["buzz_cut","crew_cut","taper_fade","curtains","french_crop"],
}

FACE_AVOID = {
    "oval": [],
    "round": ["buzz_cut","caesar_cut"],
    "square": ["buzz_cut"],
    "rectangle": ["pompadour","quiff"],
    "diamond": ["undercut"],
    "heart": ["pompadour","quiff"],
}

DESCRIPTIONS = {
    "buzz_cut":    "A short, uniform cut — easy to maintain and looks clean.",
    "crew_cut":    "Classic taper with slightly longer on top, versatile for all settings.",
    "french_crop": "Fringe-forward with tapered sides — very modern and trendy.",
    "fade":        "Gradual taper from skin to longer top — ultra-clean finish.",
    "taper_fade":  "Smooth transition from long to short, adds structure to any face.",
    "quiff":       "Volume on top styled upward and back — adds height and personality.",
    "pompadour":   "Swept-back volume on top — timeless and bold statement.",
    "curtains":    "Center-parted medium length — natural, versatile, effortless.",
    "wolf_cut":    "Layered shaggy style mixing mullet and shag — very on-trend.",
    "undercut":    "Short/shaved sides with longer top — high contrast and modern.",
    "slick_back":  "Hair combed straight back — sleek, polished, and sharp.",
    "caesar_cut":  "Short uniform length with forward fringe — low maintenance classic.",
}

FACE_NOTES = {
    "oval":      "Oval face suits almost every hairstyle.",
    "round":     "Add height on top to elongate the face.",
    "square":    "Softer styles reduce sharpness of the jawline.",
    "rectangle": "Keep sides full to shorten the appearance of face.",
    "diamond":   "Full sides add width to forehead and jaw.",
    "heart":     "Keep top shorter to balance wide forehead.",
}


class FaceAnalyzer:
    def __init__(self):
        self._mp_ready = False
        self._load_mediapipe()

    def _load_mediapipe(self):
        try:
            import mediapipe as mp
            self.mp_face_mesh = mp.solutions.face_mesh
            self.face_mesh = self.mp_face_mesh.FaceMesh(
                static_image_mode=True, max_num_faces=1,
                refine_landmarks=True, min_detection_confidence=0.5,
            )
            self._mp_ready = True
            logger.info("MediaPipe loaded OK")
        except Exception as e:
            logger.warning(f"MediaPipe not available: {e} — using fallback")

    def analyze(self, image_path: str) -> Dict[str, Any]:
        img = cv2.imread(image_path)
        if img is None:
            logger.warning(f"Cannot read image: {image_path}")
            return self._fallback()
        if self._mp_ready:
            return self._analyze_mp(img)
        return self._fallback()

    def _analyze_mp(self, img) -> Dict[str, Any]:
        try:
            rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
            result = self.face_mesh.process(rgb)
            if not result.multi_face_landmarks:
                return self._fallback()

            h, w = img.shape[:2]
            lm = result.multi_face_landmarks[0].landmark
            pt = lambda i: np.array([lm[i].x * w, lm[i].y * h])

            fw = float(np.linalg.norm(pt(338) - pt(10)))
            jw = float(np.linalg.norm(pt(454) - pt(234)))
            fl = float(np.linalg.norm(pt(152) - pt(10)))
            cb = float(np.linalg.norm(pt(352) - pt(123)))

            face_shape, conf = self._classify(fw, jw, fl, cb)
            has_beard, beard_density = self._detect_beard(img, lm, h, w)
            has_glasses = self._detect_glasses(img, lm, h, w)
            skin_tone = self._skin_tone(img, lm, h, w)

            return {
                "face_shape": face_shape,
                "face_shape_conf": round(conf, 4),
                "jaw_width": round(jw, 2),
                "forehead_width": round(fw, 2),
                "face_length": round(fl, 2),
                "cheekbone_width": round(cb, 2),
                "has_beard": has_beard,
                "beard_density": beard_density,
                "has_glasses": has_glasses,
                "skin_tone": skin_tone,
                "raw_landmarks": None,
            }
        except Exception as e:
            logger.error(f"MP analysis error: {e}")
            return self._fallback()

    def _classify(self, fw, jw, fl, cb) -> Tuple[str, float]:
        if cb == 0:
            return "oval", 0.5
        r1 = fw / jw if jw else 1.0
        r2 = fl / cb if cb else 1.3
        scores = {}
        for shape, rules in FACE_SHAPE_RULES.items():
            a, b = rules["fw_jw"]
            c, d = rules["fl_cb"]
            s1 = 1.0 if a <= r1 <= b else max(0, 1 - abs(r1 - (a+b)/2) / ((a+b)/2))
            s2 = 1.0 if c <= r2 <= d else max(0, 1 - abs(r2 - (c+d)/2) / ((c+d)/2))
            scores[shape] = (s1 + s2) / 2
        best = max(scores, key=scores.get)
        return best, scores[best]

    def _detect_beard(self, img, lm, h, w):
        try:
            cy = int(lm[152].y * h)
            lx, rx = int(lm[234].x * w), int(lm[454].x * w)
            roi = img[cy-60:cy, lx:rx]
            if roi.size == 0:
                return False, "none"
            v = float(np.var(cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY)))
            if v > 900: return True, "heavy"
            if v > 400: return True, "medium"
            if v > 150: return True, "light"
            return False, "none"
        except:
            return False, "none"

    def _detect_glasses(self, img, lm, h, w):
        try:
            lx = int(lm[33].x * w); rx = int(lm[263].x * w)
            ey = int(lm[159].y * h)
            roi = img[ey-20:ey+20, lx-10:rx+10]
            if roi.size == 0: return False
            edges = cv2.Canny(cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY), 50, 150)
            return float(np.mean(edges)) > 15
        except:
            return False

    def _skin_tone(self, img, lm, h, w):
        try:
            cx, cy = int(lm[1].x * w), int(lm[1].y * h)
            roi = img[cy-10:cy+10, cx-10:cx+10]
            if roi.size == 0: return "medium"
            b = float(roi.mean(axis=(0, 1)).mean())
            if b > 200: return "fair"
            if b > 150: return "light"
            if b > 100: return "medium"
            if b > 60:  return "tan"
            return "dark"
        except:
            return "medium"

    def _fallback(self) -> Dict[str, Any]:
        return {
            "face_shape": "oval", "face_shape_conf": 0.5,
            "jaw_width": None, "forehead_width": None,
            "face_length": None, "cheekbone_width": None,
            "has_beard": False, "beard_density": "none",
            "has_glasses": False, "skin_tone": "medium",
            "raw_landmarks": None,
        }


class HairAnalyzer:
    def analyze(self, image_path: str) -> Dict[str, Any]:
        img = cv2.imread(image_path)
        if img is None:
            return self._default()
        try:
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            lap  = cv2.Laplacian(gray, cv2.CV_64F)
            var  = float(np.var(gray))
            lvar = float(lap.var())
            mean = float(gray.mean())
            bgr  = img.mean(axis=(0,1))
            b_mean = float(bgr.mean())

            density  = "thick" if var > 1200 else "medium" if var > 500 else "thin"
            texture  = "curly" if lvar > 500 else "wavy" if lvar > 200 else "straight"
            thickness= "coarse" if mean < 80 else "medium" if mean < 150 else "fine"
            color    = "black" if b_mean<50 else "dark_brown" if b_mean<100 else "brown" if b_mean<150 else "blonde"
            length   = "long" if img.shape[0]>400 else "medium" if img.shape[0]>200 else "short"

            return {
                "density": density, "texture": texture, "thickness": thickness,
                "hairline_type": "straight", "hair_color": color,
                "hair_length": length, "scalp_visible": mean > 180,
                "confidence": 0.72,
            }
        except Exception as e:
            logger.warning(f"Hair analysis error: {e}")
            return self._default()

    def _default(self):
        return {
            "density": "medium", "texture": "straight", "thickness": "medium",
            "hairline_type": "straight", "hair_color": "brown",
            "hair_length": "short", "scalp_visible": False, "confidence": 0.5,
        }


class RecommendationEngine:
    def recommend(self, face_data: Dict, hair_data: Dict, top_n: int = 10) -> list:
        shape   = face_data.get("face_shape", "oval")
        best    = FACE_BEST.get(shape, FACE_BEST["oval"])
        avoid   = FACE_AVOID.get(shape, [])
        density = hair_data.get("density", "medium")
        note    = FACE_NOTES.get(shape, "")

        scored = []
        for slug, meta in ALL_HAIRSTYLES.items():
            if slug in avoid:
                suit = 3.0
            elif slug in best:
                suit = 9.0 - best.index(slug) * 0.3
            else:
                suit = 5.5

            if density == "thin"  and slug in ["pompadour","quiff"]:   suit -= 1.5
            if density == "thick" and slug in ["buzz_cut","crew_cut"]: suit += 0.5

            maint = meta["maintenance"]
            trend = meta["trend"]
            overall = round(suit*0.5 + maint*0.25 + trend*0.25, 2)

            scored.append({
                "hairstyle_name": meta["name"],
                "hairstyle_slug": slug,
                "suitability_score": round(min(suit, 10), 2),
                "maintenance_score": round(float(maint), 2),
                "trend_score":       round(float(trend), 2),
                "overall_score":     overall,
                "description":       DESCRIPTIONS.get(slug, ""),
                "reasons":           [f"Suits {shape} face shape", f"Hair density: {density}", note],
            })

        scored.sort(key=lambda x: x["overall_score"], reverse=True)
        for i, s in enumerate(scored[:top_n], 1):
            s["rank"] = i
        return scored[:top_n]
