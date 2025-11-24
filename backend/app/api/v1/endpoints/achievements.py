from fastapi import APIRouter, Depends
from typing import List
from app.core.auth import get_current_user_id
from app.schemas.schemas import Achievement
from app.core.supabase import supabase_admin

router = APIRouter()

@router.get("/me", response_model=List[Achievement])
async def get_my_achievements(user_id: str = Depends(get_current_user_id)):
    result = supabase_admin.table("achievements") \
        .select("*") \
        .eq("user_id", user_id) \
        .order("earned_at", desc=True) \
        .execute()
    
    return result.data

@router.get("/badges")
async def get_all_badges():
    result = supabase_admin.table("badge_definitions") \
        .select("*") \
        .order("rarity") \
        .execute()
    
    return result.data
