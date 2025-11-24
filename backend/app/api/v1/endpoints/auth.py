from fastapi import APIRouter, HTTPException, status
from app.schemas.schemas import UserCreate
from app.core.supabase import supabase, supabase_admin
from datetime import datetime

router = APIRouter()

@router.post("/signup")
async def signup(user_data: UserCreate):
    try:
        # Sign up with Supabase Auth
        auth_response = supabase.auth.sign_up({
            "email": user_data.email,
            "password": user_data.password,
            "options": {
                "data": {
                    "username": user_data.username
                }
            }
        })
        
        if not auth_response.user:
            raise HTTPException(status_code=400, detail="Signup failed")
        
        user_id = str(auth_response.user.id)
        
        # Create user profile
        supabase_admin.table("users").insert({
            "id": user_id,
            "email": user_data.email,
            "username": user_data.username,
            "created_at": datetime.utcnow().isoformat()
        }).execute()
        
        # Create user stats
        supabase_admin.table("stats").insert({
            "user_id": user_id,
            "strength": 0,
            "discipline": 0,
            "intelligence": 0,
            "vitality": 0,
            "focus": 0,
            "skill": 0,
            "total_points": 0,
            "level": 1,
            "phase": "infant",
            "level_progress": 0.0,
            "last_updated": datetime.utcnow().isoformat()
        }).execute()
        
        # Create user streaks
        supabase_admin.table("streaks").insert({
            "user_id": user_id,
            "current_streak": 0,
            "best_streak": 0,
            "last_active": datetime.utcnow().date().isoformat()
        }).execute()
        
        return {
            "user": auth_response.user,
            "session": auth_response.session
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/login")
async def login(email: str, password: str):
    try:
        auth_response = supabase.auth.sign_in_with_password({
            "email": email,
            "password": password
        })
        
        if not auth_response.user:
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        return {
            "user": auth_response.user,
            "session": auth_response.session
        }
    except Exception as e:
        raise HTTPException(status_code=401, detail="Invalid credentials")
