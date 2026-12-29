from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.schemas.business import RegisterRequest
from app.schemas.login import LoginRequest
from app.services.auth_service import (
    register_user,
    login_user,
)
router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


@router.post("/register")
def register(
    data: RegisterRequest,
    db: Session = Depends(get_db)
):
    try:
        register_user(db, data)

        return {
            "message": "User registered successfully"
        }

    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

@router.post("/login")
def login(
    data: LoginRequest,
    db: Session = Depends(get_db)
):
    try:
        result = login_user(
            db,
            data.email,
            data.password
        )
        

        user_role = (result["user"].role or "").lower()

        if user_role == "business":
            profile = result.get("profile")
            return {
                "message": "Login successful",
                "access_token": result["access_token"],
                "token_type": "bearer",
                "user": {
                    "id": result["user"].id,
                    "name": result["user"].name,
                    "email": result["user"].email,
                    "role": result["user"].role,
                },
                "business": {
                    "id": profile.id if profile else None,
                    "business_name": profile.business_name if profile else result["user"].name,
                    "owner_name": profile.owner_name if profile else result["user"].name,
                    "phone": profile.phone if profile else "",
                    "city": profile.city if profile else "",
                    "state": profile.state if profile else "",
                }
            }

        elif user_role == "ngo":
            profile = result.get("profile")
            return {
                "message": "Login successful",
                "access_token": result["access_token"],
                "token_type": "bearer",
                "user": {
                    "id": result["user"].id,
                    "name": result["user"].name,
                    "email": result["user"].email,
                    "role": result["user"].role,
                },
                "ngo": {
                    "id": profile.id if profile else None,
                    "ngo_name": profile.ngo_name if profile else result["user"].name,
                    "contact_person": profile.contact_person if profile else result["user"].name,
                    "phone": profile.phone if profile else "",
                    "city": profile.city if profile else "",
                    "state": profile.state if profile else "",
                }
            }

        elif user_role == "individual":
            profile = result.get("profile")
            return {
                "message": "Login successful",
                "access_token": result["access_token"],
                "token_type": "bearer",
                "user": {
                    "id": result["user"].id,
                    "name": result["user"].name,
                    "email": result["user"].email,
                    "role": result["user"].role,
                },
                "individual": {
                    "id": profile.id if profile else None,
                    "full_name": profile.full_name if profile else result["user"].name,
                    "phone": profile.phone if profile else "",
                    "city": profile.city if profile else "",
                    "state": profile.state if profile else "",
                }
            }

        elif user_role == "volunteer":
            profile = result.get("profile")
            return {
                "message": "Login successful",
                "access_token": result["access_token"],
                "token_type": "bearer",
                "user": {
                    "id": result["user"].id,
                    "name": result["user"].name,
                    "email": result["user"].email,
                    "role": result["user"].role,
                },
                "volunteer": {
                    "id": profile.id if profile else None,
                    "full_name": profile.full_name if profile else result["user"].name,
                    "vehicle_type": profile.vehicle_type if profile else "Bike",
                    "phone": profile.phone if profile else "",
                    "city": profile.city if profile else "",
                    "is_online": profile.is_online if profile else True,
                }
            }

        elif user_role == "admin":
            return {
                "message": "Login successful",
                "access_token": result["access_token"],
                "token_type": "bearer",
                "user": {
                    "id": result["user"].id,
                    "name": result["user"].name,
                    "email": result["user"].email,
                    "role": result["user"].role,
                },
                "admin": {
                    "id": result["user"].id,
                    "name": result["user"].name,
                    "email": result["user"].email,
                }
            }

        else:
            return {
                "message": "Login successful",
                "access_token": result["access_token"],
                "token_type": "bearer",
                "user": {
                    "id": result["user"].id,
                    "name": result["user"].name,
                    "email": result["user"].email,
                    "role": result["user"].role,
                }
            }

    except ValueError as e:
        raise HTTPException(
            status_code=401,
            detail=str(e)
        )
