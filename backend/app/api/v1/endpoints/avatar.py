from fastapi import APIRouter, Depends
from app.core.auth import get_current_user_id
from app.core.supabase import supabase_admin
from typing import Optional

router = APIRouter()

@router.post("/speak")
async def trigger_avatar_speak(
    event_type: str,
    context: Optional[dict] = None,
    user_id: str = Depends(get_current_user_id)
):
    messages = {
        "level_up": [
            "Excellent work! You've grown stronger!",
            "Level up! Your dedication is paying off!",
            "You're evolving beyond expectations!",
        ],
        "phase_evolution": [
            "A new phase of power awakens within you!",
            "You have transcended your limits!",
            "Welcome to a new realm of strength!",
        ],
        "streak_broken": [
            "Don't let this setback define you.",
            "Every master has faced defeat. Rise again!",
            "This is just a pause, not the end.",
        ],
        "perfect_day": [
            "Flawless execution! You are unstoppable today!",
            "Perfect! This is the path to greatness!",
            "Not a single misstep. Magnificent!",
        ],
        "combo": [
            "Combo! You're on fire!",
            "Chain attack! Keep it going!",
            "Multiple strikes! Impressive!",
        ],
        "greeting": [
            "Welcome back, hunter.",
            "Ready to level up today?",
            "Your journey continues.",
        ]
    }
    
    import random
    message = random.choice(messages.get(event_type, ["Keep going!"]))
    
    mood = "neutral"
    if event_type in ["level_up", "phase_evolution", "perfect_day"]:
        mood = "proud"
    elif event_type == "streak_broken":
        mood = "motivational"
    elif event_type == "combo":
        mood = "happy"
    
    supabase_admin.table("shadow_log").insert({
        "user_id": user_id,
        "event_type": "avatar_speak",
        "payload": {
            "message": message,
            "mood": mood,
            "context": context or {}
        }
    }).execute()
    
    return {
        "message": message,
        "mood": mood,
        "tts_enabled": True
    }

@router.get("/state")
async def get_avatar_state(user_id: str = Depends(get_current_user_id)):
    user = supabase_admin.table("users") \
        .select("avatar_config") \
        .eq("id", user_id) \
        .execute()
    
    if not user.data:
        return {"mood": "neutral", "skin": "default"}
    
    return user.data[0].get("avatar_config", {"mood": "neutral", "skin": "default"})

@router.patch("/state")
async def update_avatar_state(
    mood: Optional[str] = None,
    skin: Optional[str] = None,
    user_id: str = Depends(get_current_user_id)
):
    user = supabase_admin.table("users") \
        .select("avatar_config") \
        .eq("id", user_id) \
        .execute()
    
    current_config = user.data[0].get("avatar_config", {}) if user.data else {}
    
    if mood:
        current_config["mood"] = mood
    if skin:
        current_config["skin"] = skin
    
    supabase_admin.table("users") \
        .update({"avatar_config": current_config}) \
        .eq("id", user_id) \
        .execute()
    
    return current_config
