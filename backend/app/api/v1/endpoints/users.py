from fastapi import APIRouter, Depends, HTTPException
from app.core.auth import get_current_user_id
from app.schemas.schemas import UserProfile, UserUpdate
from app.core.supabase import supabase_admin

router = APIRouter()

@router.get("/me", response_model=UserProfile)
async def get_current_user(user_id: str = Depends(get_current_user_id)):
    result = supabase_admin.table("users").select("*").eq("id", user_id).execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="User not found")
    
    return result.data[0]

@router.patch("/me")
async def update_current_user(update: UserUpdate, user_id: str = Depends(get_current_user_id)):
    update_data = update.model_dump(exclude_unset=True)
    
    if not update_data:
        raise HTTPException(status_code=400, detail="No data to update")
    
    result = supabase_admin.table("users").update(update_data).eq("id", user_id).execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="User not found")
    
    return result.data[0]

@router.put("/me")
async def update_current_user_full(update: UserUpdate, user_id: str = Depends(get_current_user_id)):
    """Full profile update endpoint"""
    update_data = update.model_dump(exclude_unset=True)
    
    if not update_data:
        raise HTTPException(status_code=400, detail="No data to update")
    
    result = supabase_admin.table("users").update(update_data).eq("id", user_id).execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="User not found")
    
    return result.data[0]
