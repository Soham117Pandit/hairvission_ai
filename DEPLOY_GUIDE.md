# HairVision AI — Render + Vercel Deployment Guide

## APIs You Need (All Free)

| Service | Purpose | Free? |
|---|---|---|
| Render | Hosts FastAPI backend + PostgreSQL DB | ✅ Free tier |
| Vercel | Hosts Next.js frontend | ✅ Free forever |
| Cloudinary | Stores uploaded images permanently | ✅ 25GB free |
| Google OAuth | "Login with Google" (optional) | ✅ Free forever |

---

## STEP 1 — Get Cloudinary Keys (5 minutes)

1. Go to **https://cloudinary.com** → Sign Up Free (no credit card)
2. After login → Dashboard shows:
   - **Cloud Name** → copy it
   - **API Key** → copy it
   - **API Secret** → copy it (click "Reveal")
3. Save these 3 values

---

## STEP 2 — Push Project to GitHub (5 minutes)

Extract the ZIP, then:

```bash
cd hairvision-render
git init
git add .
git commit -m "Initial HairVision AI"
```

Go to **https://github.com/new** → Create new repo (name: `hairvision-ai`) → Copy the repo URL, then:

```bash
git remote add origin https://github.com/YOUR_USERNAME/hairvision-ai.git
git branch -M main
git push -u origin main
```

---

## STEP 3 — Deploy Backend on Render (10 minutes)

### 3a. Create Render Account
→ Go to **https://render.com** → Sign Up with GitHub (free)

### 3b. Create New Web Service
1. Dashboard → **New +** → **Web Service**
2. Connect GitHub → select **hairvision-ai** repo
3. Configure:
   - **Name**: `hairvision-backend`
   - **Root Directory**: `backend`  ← IMPORTANT
   - **Runtime**: Python 3
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Plan**: Free
4. Click **Create Web Service**

### 3c. Add PostgreSQL Database
1. Render Dashboard → **New +** → **PostgreSQL**
2. Name: `hairvision-db`
3. Plan: **Free**
4. Click **Create Database**
5. Wait ~2 minutes for it to be ready
6. Click the DB → copy the **Internal Database URL**

### 3d. Set Environment Variables
Go to your **hairvision-backend** service → **Environment** tab → Add these:

```
SECRET_KEY          = (click Generate — Render auto-creates it)
JWT_SECRET          = (click Generate — Render auto-creates it)
DATABASE_URL        = (paste Internal Database URL from step 3c)
ALLOWED_ORIGINS     = https://hairvision-ai.vercel.app,http://localhost:3000
USE_CLOUDINARY      = true
CLOUDINARY_CLOUD_NAME = (from Step 1)
CLOUDINARY_API_KEY    = (from Step 1)
CLOUDINARY_API_SECRET = (from Step 1)
ENVIRONMENT         = production
DEBUG               = false
MAX_UPLOAD_SIZE_MB  = 10
```

> **DATABASE_URL fix**: If Render gives `postgres://...` change it to `postgresql://...`

### 3e. Get Your Backend URL
- After deploy (~3 min): `https://hairvision-backend.onrender.com`
- Test it: open `https://hairvision-backend.onrender.com/api/health`
- Should show: `{"status":"ok","app":"HairVision AI"}`

---

## STEP 4 — Deploy Frontend on Vercel (5 minutes)

### 4a. Create Vercel Account
→ Go to **https://vercel.com** → Sign Up with GitHub (free)

### 4b. Import Project
1. Vercel Dashboard → **Add New...** → **Project**
2. Select your **hairvision-ai** GitHub repo
3. **Framework Preset**: Next.js (auto-detected)
4. **Root Directory**: click Edit → type `frontend` → Continue  ← IMPORTANT

### 4c. Add Environment Variables
In the Vercel import screen, scroll to **Environment Variables**:

| Name | Value |
|---|---|
| `NEXT_PUBLIC_API_URL` | `https://hairvision-backend.onrender.com` |
| `NEXT_PUBLIC_APP_NAME` | `HairVision AI` |

### 4d. Deploy
Click **Deploy** → Vercel builds in ~2 minutes

Your site: **https://hairvision-ai.vercel.app**

---

## STEP 5 — Connect Frontend ↔ Backend (2 minutes)

Go back to Render → **hairvision-backend** → **Environment** tab:

Update `ALLOWED_ORIGINS`:
```
ALLOWED_ORIGINS = https://hairvision-ai.vercel.app,http://localhost:3000
```

Click **Save Changes** → Render redeploys automatically (~1 min)

---

## STEP 6 — Create Admin Account

### Option A — Register normally
Go to `https://hairvision-ai.vercel.app/auth/register` and create your account.

Then in Render → **hairvision-backend** → **Shell** tab, run:
```bash
python3 -c "
from config.database import SessionLocal
from models.models import User
db = SessionLocal()
user = db.query(User).filter(User.email == 'YOUR_EMAIL').first()
user.role = 'admin'
db.commit()
print('Done - you are now admin')
"
```

### Option B — Use Render PostgreSQL console
Render → PostgreSQL DB → **PSQL Console** tab:
```sql
UPDATE users SET role = 'admin' WHERE email = 'your@email.com';
```

---

## STEP 7 — Optional: Google OAuth

1. Go to **https://console.cloud.google.com**
2. New Project → name it "HairVision"
3. APIs & Services → Credentials → Create OAuth 2.0 Client ID
4. Application type: **Web application**
5. Authorized redirect URIs:
   ```
   https://hairvision-backend.onrender.com/api/auth/google/callback
   ```
6. Copy Client ID and Client Secret

Add to Render environment variables:
```
GOOGLE_CLIENT_ID     = your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET = your_client_secret
GOOGLE_REDIRECT_URI  = https://hairvision-backend.onrender.com/api/auth/google/callback
```

---

## Final URLs

| What | URL |
|---|---|
| Website | https://hairvision-ai.vercel.app |
| Backend API | https://hairvision-backend.onrender.com |
| API Docs | https://hairvision-backend.onrender.com/api/docs |
| Admin Panel | https://hairvision-ai.vercel.app/admin |

---

## Auto-Redeploy on Code Changes

Both Vercel and Render watch your GitHub repo.
Just push code and both redeploy automatically:

```bash
git add .
git commit -m "my change"
git push
```

---

## Troubleshooting

| Problem | Fix |
|---|---|
| CORS error in browser | Update `ALLOWED_ORIGINS` in Render with exact Vercel URL |
| Database connection error | Check `DATABASE_URL` starts with `postgresql://` not `postgres://` |
| Images not uploading | Check Cloudinary 3 keys in Render environment vars |
| Render build fails | Check root directory is set to `backend` |
| Vercel build fails | Check root directory is set to `frontend` |
| Backend sleeping (free tier) | Render free tier sleeps after 15 min. First request takes ~30s to wake up |

---

## Free Tier Limits

| Service | Limit |
|---|---|
| Render Web Service | 750 hours/month (enough for 1 service) |
| Render PostgreSQL | 1GB storage, 90 days (then needs upgrade or re-create) |
| Vercel | Unlimited bandwidth, 100GB/month |
| Cloudinary | 25GB storage, 25GB bandwidth/month |
