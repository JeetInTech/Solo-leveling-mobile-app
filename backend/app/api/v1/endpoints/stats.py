from fastapi import APIRouter, Depends, HTTPException
from typing import List
from datetime import datetime, timedelta
from app.core.auth import get_current_user_id
from app.schemas.schemas import Stats, TaskLog, ShadowLogEntry
from app.core.supabase import supabase_admin

router = APIRouter()

@router.get("/me", response_model=Stats)
async def get_my_stats(user_id: str = Depends(get_current_user_id)):
    result = supabase_admin.table("stats").select("*").eq("user_id", user_id).execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="Stats not found")
    
    return result.data[0]

@router.post("/recalculate")
async def recalculate_stats(user_id: str = Depends(get_current_user_id)):
    logs = supabase_admin.table("task_logs") \
        .select("points_awarded") \
        .eq("user_id", user_id) \
        .execute()
    
    total_points = sum(log["points_awarded"] for log in logs.data)
    
    from app.services.leveling import LevelingService
    level, progress = await LevelingService.calculate_level_from_points(total_points)
    phase = await LevelingService.get_phase_for_level(level)
    
    result = supabase_admin.table("stats") \
        .update({
            "total_points": total_points,
            "level": level,
            "phase": phase,
            "level_progress": progress,
            "last_updated": datetime.utcnow().isoformat()
        }) \
        .eq("user_id", user_id) \
        .execute()
    
    return result.data[0]

@router.get("/history", response_model=List[TaskLog])
async def get_task_history(
    limit: int = 50,
    offset: int = 0,
    user_id: str = Depends(get_current_user_id)
):
    result = supabase_admin.table("task_logs") \
        .select("*") \
        .eq("user_id", user_id) \
        .order("complete_time", desc=True) \
        .range(offset, offset + limit - 1) \
        .execute()
    
    return result.data

@router.get("/shadow-log", response_model=List[ShadowLogEntry])
async def get_shadow_log(
    limit: int = 100,
    offset: int = 0,
    event_type: str = None,
    user_id: str = Depends(get_current_user_id)
):
    query = supabase_admin.table("shadow_log") \
        .select("*") \
        .eq("user_id", user_id)
    
    if event_type:
        query = query.eq("event_type", event_type)
    
    result = query.order("timestamp", desc=True) \
        .range(offset, offset + limit - 1) \
        .execute()
    
    return result.data

@router.get("/power-graph")
async def get_power_graph(days: int = 30, user_id: str = Depends(get_current_user_id)):
    start_date = datetime.utcnow() - timedelta(days=days)
    
    logs = supabase_admin.table("shadow_log") \
        .select("*") \
        .eq("user_id", user_id) \
        .gte("timestamp", start_date.isoformat()) \
        .order("timestamp") \
        .execute()
    
    stats_snapshots = []
    for log in logs.data:
        if log["event_type"] in ["points_earned", "level_up"]:
            stats_snapshots.append({
                "timestamp": log["timestamp"],
                "payload": log["payload"]
            })
    
    return {"data": stats_snapshots, "period_days": days}
