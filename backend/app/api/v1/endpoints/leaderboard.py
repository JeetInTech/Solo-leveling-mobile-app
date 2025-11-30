from fastapi import APIRouter, Depends
from typing import List
from datetime import datetime, timedelta
from app.schemas.schemas import LeaderboardEntry
from app.core.supabase import supabase_admin
from app.core.auth import get_current_user_id

router = APIRouter()

@router.get("/global", response_model=List[LeaderboardEntry])
async def get_global_leaderboard(limit: int = 100):
    stats = supabase_admin.table("stats") \
        .select("user_id, level, total_points") \
        .order("total_points", desc=True) \
        .limit(limit) \
        .execute()
    
    entries = []
    for idx, stat in enumerate(stats.data, 1):
        user = supabase_admin.table("users") \
            .select("username") \
            .eq("id", stat["user_id"]) \
            .execute()
        
        username = user.data[0]["username"] if user.data else "Unknown"
        
        entries.append({
            "id": stat["user_id"],
            "user_id": stat["user_id"],
            "username": username,
            "level": stat["level"],
            "total_points": stat["total_points"],
            "rank": idx,
            "last_update": datetime.utcnow().isoformat()
        })
    
    return entries

@router.get("/weekly", response_model=List[LeaderboardEntry])
async def get_weekly_leaderboard(limit: int = 100):
    today = datetime.utcnow().date()
    week_start = today - timedelta(days=today.weekday())
    
    result = supabase_admin.table("leaderboard_entries") \
        .select("*") \
        .eq("week_start", week_start.isoformat()) \
        .order("total_points", desc=True) \
        .limit(limit) \
        .execute()
    
    if not result.data:
        return await get_global_leaderboard(limit)
    
    entries = []
    for idx, entry in enumerate(result.data, 1):
        user = supabase_admin.table("users") \
            .select("username") \
            .eq("id", entry["user_id"]) \
            .execute()
        
        username = user.data[0]["username"] if user.data else "Unknown"
        
        entries.append({
            **entry,
            "username": username,
            "rank": idx
        })
    
    return entries

@router.get("/monthly", response_model=List[LeaderboardEntry])
async def get_monthly_leaderboard(limit: int = 100):
    """Get leaderboard for current month (uses global leaderboard as fallback)"""
    # Since month_start column doesn't exist, just return global leaderboard
    # In the future, you can add proper monthly tracking
    return await get_global_leaderboard(limit)

@router.get("/all-time", response_model=List[LeaderboardEntry])
async def get_all_time_leaderboard(limit: int = 100):
    """Get all-time leaderboard (same as global)"""
    return await get_global_leaderboard(limit)

@router.get("/my-rank")
async def get_my_rank(user_id: str = Depends(get_current_user_id)):
    my_stats = supabase_admin.table("stats") \
        .select("total_points, level") \
        .eq("user_id", user_id) \
        .execute()
    
    if not my_stats.data:
        return {"rank": None, "total_users": 0}
    
    my_points = my_stats.data[0]["total_points"]
    
    higher_ranked = supabase_admin.table("stats") \
        .select("user_id", count="exact") \
        .gt("total_points", my_points) \
        .execute()
    
    rank = higher_ranked.count + 1 if higher_ranked.count is not None else 1
    
    total = supabase_admin.table("stats").select("user_id", count="exact").execute()
    
    return {
        "rank": rank,
        "total_users": total.count,
        "percentile": round((1 - rank / total.count) * 100, 2) if total.count > 0 else 0
    }
