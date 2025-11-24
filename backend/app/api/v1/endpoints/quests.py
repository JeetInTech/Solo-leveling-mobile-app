from fastapi import APIRouter, Depends, HTTPException
from typing import List, Optional
from datetime import datetime, timedelta
from app.core.auth import get_current_user_id
from app.schemas.schemas import Quest, QuestCreate, QuestComplete
from app.core.supabase import supabase_admin
from app.services.leveling import LevelingService, ComboService, StreakService
from app.services.quest_generator import QuestGeneratorService
from app.core.config import settings

router = APIRouter()

@router.get("/today", response_model=List[Quest])
async def get_today_quests(user_id: str = Depends(get_current_user_id)):
    today = datetime.utcnow().date()
    tomorrow = today + timedelta(days=1)
    
    result = supabase_admin.table("quests") \
        .select("*") \
        .eq("user_id", user_id) \
        .gte("created_at", today.isoformat()) \
        .lt("created_at", tomorrow.isoformat()) \
        .order("created_at") \
        .execute()
    
    return result.data

@router.post("/assign")
async def assign_quests(behavior_answers: Optional[dict] = None, user_id: str = Depends(get_current_user_id)):
    generator = QuestGeneratorService(
        openai_key=settings.OPENAI_API_KEY,
        gemini_key=settings.GEMINI_API_KEY
    )
    
    quests = await generator.generate_daily_quests(user_id, behavior_answers)
    
    inserted_quests = []
    for quest_data in quests:
        quest = {
            "user_id": user_id,
            "title": quest_data["title"],
            "description": quest_data.get("description"),
            "target_duration_sec": quest_data.get("target_duration_sec", 0),
            "reward_points": quest_data.get("reward_points", 10),
            "difficulty": quest_data.get("difficulty", 1),
            "stat_target": quest_data.get("stat_target"),
            "source": "ai",
            "status": "pending",
            "due_at": (datetime.utcnow() + timedelta(days=1)).isoformat()
        }
        
        result = supabase_admin.table("quests").insert(quest).execute()
        inserted_quests.append(result.data[0])
    
    return {"quests": inserted_quests, "count": len(inserted_quests)}

@router.post("/create", response_model=Quest)
async def create_quest(quest: QuestCreate, user_id: str = Depends(get_current_user_id)):
    quest_data = {
        "user_id": user_id,
        **quest.model_dump(),
        "source": "user",
        "status": "pending"
    }
    
    result = supabase_admin.table("quests").insert(quest_data).execute()
    
    if not result.data:
        raise HTTPException(status_code=400, detail="Failed to create quest")
    
    return result.data[0]

@router.post("/{quest_id}/start")
async def start_quest(quest_id: str, user_id: str = Depends(get_current_user_id)):
    quest = supabase_admin.table("quests") \
        .select("*") \
        .eq("id", quest_id) \
        .eq("user_id", user_id) \
        .execute()
    
    if not quest.data:
        raise HTTPException(status_code=404, detail="Quest not found")
    
    result = supabase_admin.table("quests") \
        .update({"status": "in_progress"}) \
        .eq("id", quest_id) \
        .execute()
    
    return {"status": "started", "quest": result.data[0]}

@router.post("/{quest_id}/complete")
async def complete_quest(quest_id: str, completion: QuestComplete, user_id: str = Depends(get_current_user_id)):
    quest = supabase_admin.table("quests") \
        .select("*") \
        .eq("id", quest_id) \
        .eq("user_id", user_id) \
        .execute()
    
    if not quest.data:
        raise HTTPException(status_code=404, detail="Quest not found")
    
    quest_data = quest.data[0]
    
    elapsed_sec = 0
    if completion.start_time and completion.complete_time:
        elapsed_sec = int((completion.complete_time - completion.start_time).total_seconds())
    
    target_sec = quest_data.get("target_duration_sec", 0)
    base_points = quest_data["reward_points"]
    
    completion_timing = "on_time"
    if target_sec > 0:
        if elapsed_sec <= target_sec:
            points_awarded = base_points
            completion_timing = "on_time"
        else:
            ratio = target_sec / elapsed_sec
            points_awarded = max(1, int(base_points * ratio))
            completion_timing = "late"
    else:
        points_awarded = base_points
    
    points_with_combo, combo_index = await ComboService.calculate_combo_bonus(user_id, points_awarded)
    
    streak_days = await StreakService.update_streak(user_id)
    streak_multiplier = await StreakService.get_streak_multiplier(streak_days)
    
    final_points = int(points_with_combo * streak_multiplier)
    
    phase_result = supabase_admin.table("stats").select("phase").eq("user_id", user_id).execute()
    phase_bonuses = {}
    if phase_result.data:
        phase_name = phase_result.data[0]["phase"]
        phase_def = supabase_admin.table("phase_definitions").select("*").eq("phase_name", phase_name).execute()
        if phase_def.data:
            phase_bonuses = phase_def.data[0].get("passive_bonuses", {})
    
    if "flat_points_bonus" in phase_bonuses:
        final_points += phase_bonuses["flat_points_bonus"]
    
    if "xp_multiplier" in phase_bonuses:
        final_points = int(final_points * phase_bonuses["xp_multiplier"])
    
    supabase_admin.table("quests") \
        .update({"status": "completed"}) \
        .eq("id", quest_id) \
        .execute()
    
    task_log = supabase_admin.table("task_logs").insert({
        "user_id": user_id,
        "quest_id": quest_id,
        "start_time": completion.start_time.isoformat() if completion.start_time else None,
        "complete_time": completion.complete_time.isoformat(),
        "points_awarded": final_points,
        "completion_timing": completion_timing,
        "behavior_answers": completion.behavior_answers,
        "sensors_snapshot": completion.sensors_snapshot,
        "combo_index": combo_index,
        "streak_day": streak_days
    }).execute()
    
    level_result = await LevelingService.update_user_stats(
        user_id,
        final_points,
        quest_data.get("stat_target")
    )
    
    today_quests = supabase_admin.table("quests") \
        .select("*") \
        .eq("user_id", user_id) \
        .gte("created_at", datetime.utcnow().date().isoformat()) \
        .execute()
    
    all_completed = all(q["status"] == "completed" for q in today_quests.data)
    
    if all_completed and len(today_quests.data) > 0:
        config = supabase_admin.table("config").select("*").eq("key", "perfect_day").execute()
        perfect_bonus = 5
        if config.data:
            perfect_bonus = config.data[0]["value"].get("stat_bonus", 5)
        
        await LevelingService.update_user_stats(user_id, perfect_bonus)
        
        supabase_admin.table("achievements").insert({
            "user_id": user_id,
            "name": "Perfect Day",
            "badge_id": "perfect_day",
            "meta": {"date": datetime.utcnow().date().isoformat()}
        }).execute()
    
    return {
        "points_awarded": final_points,
        "combo_index": combo_index,
        "streak_days": streak_days,
        "level_changed": level_result["level_changed"],
        "phase_changed": level_result["phase_changed"],
        "new_level": level_result["new_level"],
        "new_phase": level_result["new_phase"],
        "perfect_day": all_completed
    }
