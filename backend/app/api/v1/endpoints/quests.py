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

@router.get("/{quest_id}", response_model=Quest)
async def get_quest(quest_id: str, user_id: str = Depends(get_current_user_id)):
    """Get a specific quest by ID"""
    result = supabase_admin.table("quests") \
        .select("*") \
        .eq("id", quest_id) \
        .eq("user_id", user_id) \
        .execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="Quest not found")
    
    return result.data[0]

@router.post("/assign")
async def assign_quests(behavior_answers: Optional[dict] = None, user_id: str = Depends(get_current_user_id)):
    generator = QuestGeneratorService(
        openai_key=settings.OPENAI_API_KEY,
        gemini_key=settings.GEMINI_API_KEY
    )
    
    quests = await generator.generate_daily_quests(user_id, behavior_answers)
    
    inserted_quests = []
    for quest_data in quests:
        # Normalize stat_target to lowercase to match database constraint
        stat_target = quest_data.get("stat_target")
        if stat_target:
            stat_target = stat_target.lower()
        
        quest = {
            "user_id": user_id,
            "title": quest_data["title"],
            "description": quest_data.get("description"),
            "target_duration_sec": quest_data.get("target_duration_sec", 0),
            "reward_points": quest_data.get("reward_points", 10),
            "difficulty": quest_data.get("difficulty", 1),
            "stat_target": stat_target,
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

@router.post("/{quest_id}/generate-details")
async def generate_quest_details(quest_id: str, user_id: str = Depends(get_current_user_id)):
    """Generate AI-powered quest details including motivational text, tips, and benefits"""
    quest = supabase_admin.table("quests") \
        .select("*") \
        .eq("id", quest_id) \
        .eq("user_id", user_id) \
        .execute()
    
    if not quest.data:
        raise HTTPException(status_code=404, detail="Quest not found")
    
    quest_data = quest.data[0]
    
    # Generate AI details using Gemini if available
    generator = QuestGeneratorService(
        openai_key=settings.OPENAI_API_KEY,
        gemini_key=settings.GEMINI_API_KEY
    )
    
    details = {
        "motivational_text": "Every step forward is a victory!",
        "detailed_description": quest_data.get("description", "Complete this quest to grow stronger."),
        "tips": ["Stay focused on your goal", "Take breaks when needed", "Celebrate small wins"],
        "benefits": ["Build discipline", "Improve your stats", "Unlock achievements"]
    }
    
    # Try to generate with AI
    if generator.gemini_model:
        try:
            prompt = f"""Generate motivational quest details for: "{quest_data['title']}"

Quest Description: {quest_data.get('description', 'Not provided')}
Difficulty: {quest_data['difficulty']}/5
Target Stat: {quest_data.get('stat_target', 'general')}

Provide a JSON response with:
1. motivational_text: A short inspiring message (1 sentence)
2. detailed_description: A detailed description of what to do and why (2-3 sentences)
3. tips: Array of 3-5 practical tips for success
4. benefits: Array of 3-5 specific benefits from completing this quest

Format as valid JSON."""
            
            response = generator.gemini_model.generate_content(prompt)
            import json
            import re
            
            # Extract JSON from response
            response_text = response.text
            json_match = re.search(r'\{[\s\S]*\}', response_text)
            if json_match:
                ai_details = json.loads(json_match.group())
                details = {
                    "motivational_text": ai_details.get("motivational_text", details["motivational_text"]),
                    "detailed_description": ai_details.get("detailed_description", details["detailed_description"]),
                    "tips": ai_details.get("tips", details["tips"]),
                    "benefits": ai_details.get("benefits", details["benefits"])
                }
        except Exception as e:
            print(f"AI generation failed: {e}")
            # Use fallback details
    
    # Update quest with generated details
    supabase_admin.table("quests") \
        .update({"metadata": {"ai_generated_details": details}}) \
        .eq("id", quest_id) \
        .execute()
    
    return {"details": details}
