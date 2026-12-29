from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database.database import Base, engine
from app.models.user import User
from app.models.business import Business
from app.models.donation import Donation
from app.models.ngo import NGO
from app.models.individual import Individual
from app.models.volunteer import Volunteer
from app.models.delivery import DeliveryTask
from app.models.inventory import Inventory

from app.api.auth import router as auth_router
from app.api.donation import router as donation_router
from app.api.inventory import router as inventory_router
from app.api.dashboard import router as dashboard_router
from app.api.barcode import router as barcode_router
from app.api.ngo import router as ngo_router
from app.api.business import router as business_router
from app.api.individual import router as individual_router
from app.api.volunteer import router as volunteer_router
from app.api.admin import router as admin_router
from app.api.ml_routes import router as ml_router

# Create database tables if missing
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="FoodBridge AI API",
    description="AI-Based Food Redistribution System",
    version="1.0.0"
)

from fastapi import Depends, HTTPException, Request
from collections import OrderedDict, deque
from time import monotonic
from fastapi.responses import FileResponse, JSONResponse
from fastapi.exceptions import RequestValidationError
from pathlib import Path
from app.auth.security import get_current_user
from sqlalchemy.exc import IntegrityError
from sqlalchemy import text
import os

if not os.getenv("FOODBRIDGE_PRODUCTION"):
    app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173","http://127.0.0.1:5173"],
                       allow_methods=["*"], allow_headers=["*"])

# Burst limits for the single-process web service. Render supplies the forwarded client IP.
buckets = OrderedDict()

@app.middleware("http")
async def guard_requests(request: Request, call_next):
    path = request.url.path
    if request.method == "POST" and (path.startswith("/api/auth/") or path.endswith("-otp")):
        now = monotonic()
        client = request.client.host if request.client else "unknown"
        if os.getenv("RENDER"):
            client = request.headers.get("x-forwarded-for",client).split(",")[-1].strip()
        key = (client, path.rsplit("/",1)[-1])
        recent = buckets.setdefault(key, deque())
        buckets.move_to_end(key)
        if len(buckets)>10000:
            buckets.popitem(last=False)
        while recent and recent[0]<now-60:
            recent.popleft()
        if len(recent)>=(8 if path.endswith("-otp") else 20):
            return JSONResponse({"detail":"Too many attempts. Retry in one minute."},status_code=429)
        recent.append(now)
    response = await call_next(request)
    if path.startswith("/api/"):
        response.headers["Cache-Control"]="no-store"
    response.headers["X-Content-Type-Options"]="nosniff"
    return response

@app.exception_handler(RequestValidationError)
async def validation_error(request, exc):
    err=exc.errors()[0]
    return JSONResponse({"detail":f"{err['loc'][-1]} - {err['msg']}"},status_code=422)

@app.exception_handler(IntegrityError)
async def duplicate(request, exc):
    return JSONResponse({"detail":"Record already exists or conflicts with another change."},status_code=409)

def require_role(*roles):
    def guard(user=Depends(get_current_user)):
        if user.role not in roles:
            raise HTTPException(403,"Account type not permitted")
    return [Depends(guard)]

# Application Routers
app.include_router(auth_router)
app.include_router(donation_router, dependencies=require_role("business"))
app.include_router(inventory_router, dependencies=require_role("business"))
app.include_router(barcode_router, dependencies=require_role("business"))
app.include_router(
    dashboard_router,
    prefix="/dashboard",
    tags=["Dashboard"], dependencies=require_role("admin")
)
app.include_router(ngo_router,dependencies=[Depends(get_current_user)])
app.include_router(business_router, dependencies=require_role("business"))
app.include_router(individual_router, dependencies=require_role("individual"))
app.include_router(volunteer_router, dependencies=require_role("volunteer"))
app.include_router(admin_router, dependencies=require_role("admin"))
app.include_router(ml_router, dependencies=require_role("business"))



@app.get("/healthz")
def health():
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    return {"status":"ok"}

@app.get("/api/community")
def community():
    with engine.connect() as conn:
        return dict(conn.execute(text("""
            SELECT (SELECT count(*) FROM donations) AS offers,
                   (SELECT count(*) FROM ngos) AS organizations,
                   (SELECT count(*) FROM donations WHERE status = 'Completed') AS completed
        """)).mappings().one())

web=(Path(__file__).resolve().parents[2]/"frontend"/"dist").resolve()
@app.get("/{path:path}",include_in_schema=False)
def frontend(path:str):
    if path.startswith("api/") or not web.is_dir():
        raise HTTPException(404)
    asset=(web/path).resolve()
    if not asset.is_relative_to(web):
        raise HTTPException(404)
    return FileResponse(asset if asset.is_file() else web/"index.html")
