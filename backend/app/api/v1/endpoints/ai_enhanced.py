from fastapi import APIRouter, Depends, HTTPException
from typing import Dict, List, Optional, Any
from datetime import datetime, timedelta
from app.core.auth import get_current_user_id
from app.schemas.schemas import UserOnboardingProfile, AIPersonalitySetup, VoiceInteractionRequest
from app.core.supabase import supabase_admin
from app.services.ai_system import AISystemCoordinator

router = APIRouter()
ai_coordinator = AISystemCoordinator()

@router.post("/onboarding/start")
async def start_onboarding(user_id: str = Depends(get_current_user_id)):
    """Initialize the advanced onboarding process"""
    
    # Check if already completed
    existing = supabase_admin.table("user_onboarding_profiles") \
        .select("*") \
        .eq("user_id", user_id) \
        .execute()
    
    if existing.data and existing.data[0].get("onboarding_completed_at"):
        return {"status": "already_completed", "profile": existing.data[0]}
    
    # Create or update onboarding profile
    profile_data = {
        "user_id": user_id,
        "created_at": datetime.utcnow().isoformat()
    }
    
    if existing.data:
        result = supabase_admin.table("user_onboarding_profiles") \
            .update(profile_data) \
            .eq("user_id", user_id) \
            .execute()
    else:
        result = supabase_admin.table("user_onboarding_profiles") \
            .insert(profile_data) \
            .execute()
    
    return {
        "status": "started",
        "next_step": "personal_info",
        "progress": 0,
        "profile": result.data[0]
    }

@router.post("/onboarding/personal-info")
async def submit_personal_info(
    full_name: str,
    age_range: str,
    fitness_level: str,
    solo_leveling_knowledge: str,
    user_id: str = Depends(get_current_user_id)
):
    """Submit personal information"""
    
    update_data = {
        "full_name": full_name,
        "age_range": age_range,
        "fitness_level": fitness_level,
        "solo_leveling_knowledge": solo_leveling_knowledge
    }
    
    result = supabase_admin.table("user_onboarding_profiles") \
        .update(update_data) \
        .eq("user_id", user_id) \
        .execute()
    
    return {
        "status": "success",
        "next_step": "goals_and_motivation",
        "progress": 25
    }

@router.post("/onboarding/goals-motivation")
async def submit_goals_motivation(
    primary_goals: List[str],
    motivation_style: str,
    preferred_communication: str,
    stress_management_preferences: Dict[str, Any],
    user_id: str = Depends(get_current_user_id)
):
    """Submit goals and motivation preferences"""
    
    update_data = {
        "primary_goals": primary_goals,
        "motivation_style": motivation_style,
        "preferred_communication": preferred_communication,
        "stress_management_preferences": stress_management_preferences
    }
    
    result = supabase_admin.table("user_onboarding_profiles") \
        .update(update_data) \
        .eq("user_id", user_id) \
        .execute()
    
    return {
        "status": "success",
        "next_step": "schedule_setup",
        "progress": 50
    }

@router.post("/onboarding/schedule-setup")
async def submit_schedule_setup(
    daily_schedule: Dict[str, Any],
    timezone: str,
    preferred_quest_times: List[int],
    user_id: str = Depends(get_current_user_id)
):
    """Submit schedule and timing preferences"""
    
    update_data = {
        "daily_schedule": daily_schedule,
    }
    
    # Update onboarding profile
    supabase_admin.table("user_onboarding_profiles") \
        .update(update_data) \
        .eq("user_id", user_id) \
        .execute()
    
    # Update main user profile with timezone
    supabase_admin.table("users") \
        .update({"timezone": timezone}) \
        .eq("id", user_id) \
        .execute()
    
    # Set up quest reset schedules
    schedule_data = [
        {"user_id": user_id, "reset_type": "daily", "reset_time": "00:00:00", "timezone": timezone},
        {"user_id": user_id, "reset_type": "weekly", "reset_time": "00:00:00", "timezone": timezone},
        {"user_id": user_id, "reset_type": "monthly", "reset_time": "00:00:00", "timezone": timezone}
    ]
    
    for schedule in schedule_data:
        supabase_admin.table("quest_reset_schedules").upsert(schedule).execute()
    
    return {
        "status": "success",
        "next_step": "ai_personality",
        "progress": 75
    }

@router.post("/onboarding/ai-personality")
async def setup_ai_personality(
    personality_preferences: Dict[str, Any],
    voice_assistant_enabled: bool,
    smart_notifications: bool,
    adaptive_difficulty: bool,
    user_id: str = Depends(get_current_user_id)
):
    """Set up AI personality and preferences"""
    
    # Update onboarding profile
    update_data = {
        "ai_interaction_preferences": personality_preferences,
        "onboarding_completed_at": datetime.utcnow().isoformat()
    }
    
    supabase_admin.table("user_onboarding_profiles") \
        .update(update_data) \
        .eq("user_id", user_id) \
        .execute()
    
    # Update main user profile
    user_updates = {
        "onboarding_completed": True,
        "voice_assistant_enabled": voice_assistant_enabled,
        "smart_notifications": smart_notifications,
        "adaptive_difficulty": adaptive_difficulty,
        "ai_personality_set": True
    }
    
    supabase_admin.table("users") \
        .update(user_updates) \
        .eq("id", user_id) \
        .execute()
    
    # Initialize AI system
    ai_result = await ai_coordinator.initialize_user_ai(user_id, personality_preferences)
    
    return {
        "status": "completed",
        "progress": 100,
        "ai_initialization": ai_result,
        "welcome_message": await _generate_welcome_message(user_id, personality_preferences)
    }

@router.get("/onboarding/status")
async def get_onboarding_status(user_id: str = Depends(get_current_user_id)):
    """Get current onboarding status and progress"""
    
    profile_result = supabase_admin.table("user_onboarding_profiles") \
        .select("*") \
        .eq("user_id", user_id) \
        .execute()
    
    if not profile_result.data:
        return {"status": "not_started", "progress": 0}
    
    profile = profile_result.data[0]
    
    # Calculate progress
    progress = 0
    if profile.get("full_name"):
        progress = 25
    if profile.get("primary_goals"):
        progress = 50
    if profile.get("daily_schedule"):
        progress = 75
    if profile.get("onboarding_completed_at"):
        progress = 100
    
    return {
        "status": "completed" if progress == 100 else "in_progress",
        "progress": progress,
        "profile": profile,
        "current_step": _determine_current_step(profile)
    }

@router.post("/ai/voice-interaction")
async def voice_interaction(
    request: VoiceInteractionRequest,
    user_id: str = Depends(get_current_user_id)
):
    """Handle voice interactions with AI assistant"""
    
    start_time = datetime.utcnow()
    
    try:
        # Get user's AI personality
        personality_result = supabase_admin.table("ai_personality_profiles") \
            .select("*") \
            .eq("user_id", user_id) \
            .execute()
        
        if not personality_result.data:
            raise HTTPException(status_code=404, detail="AI personality not initialized")
        
        personality = personality_result.data[0]
        
        # Process the voice command
        response = await _process_voice_command(user_id, request.input_text, personality)
        
        response_time = int((datetime.utcnow() - start_time).total_seconds() * 1000)
        
        # Log the interaction
        interaction_log = {
            "user_id": user_id,
            "interaction_type": request.interaction_type,
            "user_input": request.input_text,
            "ai_response": response["text"],
            "intent_detected": response.get("intent"),
            "confidence_score": response.get("confidence", 0.8),
            "context_data": request.context or {},
            "response_time_ms": response_time,
            "follow_up_action": response.get("action")
        }
        
        supabase_admin.table("voice_interactions") \
            .insert(interaction_log) \
            .execute()
        
        return {
            "response": response,
            "interaction_id": interaction_log.get("id"),
            "response_time_ms": response_time
        }
        
    except Exception as e:
        return {
            "response": {
                "text": "I apologize, but I encountered an issue processing your request. Please try again.",
                "intent": "error",
                "confidence": 0.0
            },
            "error": str(e)
        }

@router.post("/ai/chat")
async def ai_chat(
    message: str,
    context: Optional[Dict[str, Any]] = None,
    user_id: str = Depends(get_current_user_id)
):
    """Text-based chat with AI assistant"""
    
    # Get AI personality and behavior profile
    personality_result = supabase_admin.table("ai_personality_profiles") \
        .select("*") \
        .eq("user_id", user_id) \
        .execute()
    
    behavior_result = supabase_admin.table("user_behavior_profiles") \
        .select("*") \
        .eq("user_id", user_id) \
        .execute()
    
    if not personality_result.data:
        return {
            "response": "Hello! I'm your AI companion. Let me help you on your journey to becoming stronger.",
            "personality_ready": False
        }
    
    personality = personality_result.data[0]
    behavior_profile = behavior_result.data[0] if behavior_result.data else None
    
    # Generate contextual response
    response = await _generate_ai_response(user_id, message, personality, behavior_profile, context)
    
    return {
        "response": response,
        "personality_ready": True,
        "adaptation_level": personality.get("adaptation_level", 0.0)
    }

@router.get("/ai/daily-insight")
async def get_daily_ai_insight(user_id: str = Depends(get_current_user_id)):
    """Get personalized daily insight from AI"""
    
    # Get user stats and recent activity
    stats_result = supabase_admin.table("stats").select("*").eq("user_id", user_id).execute()
    recent_activity = supabase_admin.table("shadow_log") \
        .select("*") \
        .eq("user_id", user_id) \
        .gte("timestamp", (datetime.utcnow() - timedelta(days=7)).isoformat()) \
        .order("timestamp", desc=True) \
        .execute()
    
    if not stats_result.data:
        return {"insight": "Begin your journey today - every great hunter started with a single quest."}
    
    stats = stats_result.data[0]
    
    # Generate personalized insight
    insight = await _generate_daily_insight(user_id, stats, recent_activity.data)
    
    return {
        "insight": insight,
        "stats_summary": {
            "level": stats["level"],
            "phase": stats["phase"],
            "progress": stats["level_progress"]
        },
        "generated_at": datetime.utcnow().isoformat()
    }

@router.post("/logout/check")
async def check_logout_restrictions(user_id: str = Depends(get_current_user_id)):
    """Check if logout is allowed or restricted"""
    
    restrictions = []
    
    # Check for active quests
    active_quests = supabase_admin.table("quests") \
        .select("*") \
        .eq("user_id", user_id) \
        .eq("status", "in_progress") \
        .execute()
    
    if active_quests.data:
        restrictions.append({
            "type": "active_quest",
            "reason": f"You have {len(active_quests.data)} active quest(s). Complete them first to maintain your progress.",
            "can_override": True,
            "override_penalty": "You may lose progress on active quests."
        })
    
    # Check streak risk
    streak_result = supabase_admin.table("streaks") \
        .select("*") \
        .eq("user_id", user_id) \
        .execute()
    
    if streak_result.data:
        streak = streak_result.data[0]
        if streak["current_streak"] > 0:
            last_active = datetime.fromisoformat(streak["last_active"]).date()
            today = datetime.utcnow().date()
            
            if last_active < today:
                restrictions.append({
                    "type": "streak_risk",
                    "reason": f"Logging out now might break your {streak['current_streak']}-day streak. Complete at least one quest today.",
                    "can_override": True,
                    "override_penalty": "Your current streak may be lost."
                })
    
    # AI recommendation check
    if len(restrictions) == 0:
        # Get AI recommendation
        ai_recommendation = await _get_ai_logout_recommendation(user_id)
        if ai_recommendation.get("suggest_stay"):
            restrictions.append({
                "type": "ai_recommendation",
                "reason": ai_recommendation["reason"],
                "can_override": True,
                "override_penalty": None
            })
    
    can_logout = len(restrictions) == 0 or all(r["can_override"] for r in restrictions)
    
    return {
        "can_logout": can_logout,
        "restrictions": restrictions,
        "force_logout_available": len(restrictions) > 0
    }

@router.post("/logout/force")
async def force_logout(
    acknowledge_penalties: bool,
    user_id: str = Depends(get_current_user_id)
):
    """Force logout despite restrictions"""
    
    if not acknowledge_penalties:
        raise HTTPException(status_code=400, detail="Must acknowledge potential penalties")
    
    # Apply penalties
    penalties_applied = []
    
    # Cancel active quests
    active_quests = supabase_admin.table("quests") \
        .update({"status": "failed"}) \
        .eq("user_id", user_id) \
        .eq("status", "in_progress") \
        .execute()
    
    if active_quests.data:
        penalties_applied.append(f"Cancelled {len(active_quests.data)} active quest(s)")
    
    # Log the forced logout
    supabase_admin.table("shadow_log") \
        .insert({
            "user_id": user_id,
            "event_type": "forced_logout",
            "payload": {"penalties": penalties_applied}
        }) \
        .execute()
    
    return {
        "logout_successful": True,
        "penalties_applied": penalties_applied,
        "message": "Logout completed. Your progress has been affected as warned."
    }

# Helper Functions

async def _generate_welcome_message(user_id: str, preferences: Dict[str, Any]) -> str:
    """Generate personalized welcome message"""
    
    # Get user's onboarding info
    profile_result = supabase_admin.table("user_onboarding_profiles") \
        .select("*") \
        .eq("user_id", user_id) \
        .execute()
    
    if not profile_result.data:
        return "Welcome, Hunter. Your journey to power begins now."
    
    profile = profile_result.data[0]
    name = profile.get("full_name", "Hunter")
    knowledge_level = profile.get("solo_leveling_knowledge", "basic")
    
    if knowledge_level == "expert":
        return f"Arise, {name}. The System recognizes your dedication to the path of power. Your true journey begins now."
    elif knowledge_level == "fan":
        return f"Welcome, {name}. Like Sung Jin-Woo, you shall rise from weakness to unimaginable strength."
    else:
        return f"Greetings, {name}. You have been chosen by the System. Complete quests, grow stronger, and unlock your true potential."

def _determine_current_step(profile: Dict[str, Any]) -> str:
    """Determine current onboarding step"""
    
    if not profile.get("full_name"):
        return "personal_info"
    elif not profile.get("primary_goals"):
        return "goals_motivation"
    elif not profile.get("daily_schedule"):
        return "schedule_setup"
    elif not profile.get("onboarding_completed_at"):
        return "ai_personality"
    else:
        return "completed"

async def _process_voice_command(user_id: str, input_text: str, personality: Dict[str, Any]) -> Dict[str, Any]:
    """Process voice command and return response"""
    
    input_lower = input_text.lower()
    
    # Command patterns
    if any(word in input_lower for word in ["status", "progress", "level", "stats"]):
        stats = await _get_user_stats_summary(user_id)
        return {
            "text": f"You are currently level {stats['level']}, {stats['phase']} phase. Your progress is {stats['progress']:.1%} to the next level.",
            "intent": "status_check",
            "confidence": 0.9,
            "data": stats
        }
    
    elif any(word in input_lower for word in ["quest", "task", "mission"]):
        quests = await _get_pending_quests_summary(user_id)
        return {
            "text": f"You have {quests['count']} pending quests. Your next recommended quest: {quests['next_quest']['title']}",
            "intent": "quest_check",
            "confidence": 0.9,
            "data": quests
        }
    
    elif any(word in input_lower for word in ["motivate", "encourage", "inspire"]):
        motivation = await _get_motivational_message(user_id, personality)
        return {
            "text": motivation,
            "intent": "motivation",
            "confidence": 0.8
        }
    
    else:
        # General conversation
        response = await _generate_conversational_response(user_id, input_text, personality)
        return {
            "text": response,
            "intent": "conversation",
            "confidence": 0.7
        }

async def _generate_ai_response(
    user_id: str, 
    message: str, 
    personality: Dict[str, Any], 
    behavior_profile: Optional[Dict[str, Any]], 
    context: Optional[Dict[str, Any]]
) -> str:
    """Generate contextual AI response"""
    
    # Get recent user activity for context
    recent_activity = supabase_admin.table("shadow_log") \
        .select("*") \
        .eq("user_id", user_id) \
        .order("timestamp", desc=True) \
        .limit(5) \
        .execute()
    
    # Simple response logic (can be enhanced with LLM)
    message_lower = message.lower()
    
    if "help" in message_lower:
        return "I'm here to guide you on your path to power. Ask me about your quests, progress, or anything else you need assistance with."
    
    elif any(word in message_lower for word in ["tired", "exhausted", "stress"]):
        return "Every hunter faces challenges. Rest when needed, but remember - true strength comes from perseverance. Your current progress shows you're capable of great things."
    
    elif any(word in message_lower for word in ["goal", "objective", "aim"]):
        return "Your goals shape your destiny. Focus on consistent progress rather than perfection. Each completed quest brings you closer to your ultimate potential."
    
    else:
        # Get personality-specific response
        personality_type = personality.get("personality_type", "system_voice")
        custom_phrases = personality.get("personality_data", {}).get("user_specific_phrases", [])
        
        if custom_phrases and len(custom_phrases) > 0:
            import random
            return random.choice(custom_phrases)
        
        return "Your journey continues, Hunter. Every step forward is a victory worth celebrating."

async def _generate_daily_insight(user_id: str, stats: Dict[str, Any], recent_activity: List[Dict[str, Any]]) -> str:
    """Generate personalized daily insight"""
    
    level = stats["level"]
    phase = stats["phase"]
    progress = stats["level_progress"]
    
    # Analyze recent activity
    recent_events = [event["event_type"] for event in recent_activity[:5]]
    
    insights = []
    
    # Progress-based insights
    if progress > 0.8:
        insights.append(f"You're {progress:.0%} to your next level! One more strong push and you'll reach level {level + 1}.")
    elif progress < 0.2:
        insights.append(f"A fresh start at level {level}. Every great achievement begins with the first step.")
    
    # Activity-based insights
    if "level_up" in recent_events:
        insights.append("Your recent level up shows your dedication is paying off. Maintain this momentum!")
    elif "quest_failed" in recent_events:
        insights.append("Recent setbacks are opportunities to grow stronger. Analyze what you learned and apply it.")
    
    # Phase-specific insights
    if phase == "infant":
        insights.append("Every monarch started as you are now. Focus on building consistent habits.")
    elif phase == "monarch":
        insights.append("You've reached the pinnacle. Now your journey becomes about perfecting your mastery.")
    
    # Default insight
    if not insights:
        insights.append(f"As a {phase}-phase hunter at level {level}, your potential continues to grow. What will you accomplish today?")
    
    return " ".join(insights[:2])  # Combine up to 2 insights

async def _get_user_stats_summary(user_id: str) -> Dict[str, Any]:
    """Get user stats summary for voice responses"""
    
    stats_result = supabase_admin.table("stats").select("*").eq("user_id", user_id).execute()
    
    if not stats_result.data:
        return {"level": 1, "phase": "infant", "progress": 0.0, "total_points": 0}
    
    stats = stats_result.data[0]
    return {
        "level": stats["level"],
        "phase": stats["phase"],
        "progress": stats["level_progress"],
        "total_points": stats["total_points"]
    }

async def _get_pending_quests_summary(user_id: str) -> Dict[str, Any]:
    """Get pending quests summary"""
    
    quests_result = supabase_admin.table("quests") \
        .select("*") \
        .eq("user_id", user_id) \
        .eq("status", "pending") \
        .order("created_at") \
        .execute()
    
    if not quests_result.data:
        return {"count": 0, "next_quest": None}
    
    return {
        "count": len(quests_result.data),
        "next_quest": quests_result.data[0]
    }

async def _get_motivational_message(user_id: str, personality: Dict[str, Any]) -> str:
    """Get personalized motivational message"""
    
    personality_type = personality.get("personality_type", "system_voice")
    
    messages = {
        "shadow_monarch": [
            "Arise, and face your challenges with the power you've cultivated.",
            "Your strength grows with each battle fought and each obstacle overcome.",
            "The shadows respond to your will because you've earned their respect."
        ],
        "system_voice": [
            "[THE SYSTEM RECOGNIZES YOUR DEDICATION]",
            "[ANALYZING PLAYER GROWTH... EXCEPTIONAL PROGRESS DETECTED]",
            "[QUEST COMPLETION RATE OPTIMAL. CONTINUE CURRENT TRAJECTORY.]"
        ],
        "mentor_igris": [
            "My lord shows great wisdom in seeking guidance.",
            "Together, we shall overcome any challenge that stands before us.",
            "Your growth brings honor to all who serve under you."
        ]
    }
    
    import random
    selected_messages = messages.get(personality_type, messages["system_voice"])
    return random.choice(selected_messages)

async def _generate_conversational_response(user_id: str, input_text: str, personality: Dict[str, Any]) -> str:
    """Generate conversational response"""
    
    # Simple conversational AI (can be enhanced with proper LLM integration)
    responses = [
        "I understand your perspective. How can I support your growth today?",
        "Your journey is unique. What aspects of your development are you focusing on?",
        "Every hunter's path is different. What challenges are you ready to face?",
        "Your dedication to improvement is admirable. What's your next goal?"
    ]
    
    import random
    return random.choice(responses)

async def _get_ai_logout_recommendation(user_id: str) -> Dict[str, Any]:
    """Get AI recommendation for logout"""
    
    # Check if user has been active today
    today = datetime.utcnow().date()
    today_activity = supabase_admin.table("task_logs") \
        .select("*") \
        .eq("user_id", user_id) \
        .gte("complete_time", today.isoformat()) \
        .execute()
    
    if not today_activity.data:
        return {
            "suggest_stay": True,
            "reason": "You haven't completed any quests today. Even small progress maintains momentum."
        }
    
    # Check for recent level up opportunity
    stats_result = supabase_admin.table("stats").select("*").eq("user_id", user_id).execute()
    if stats_result.data:
        progress = stats_result.data[0]["level_progress"]
        if progress > 0.85:
            return {
                "suggest_stay": True,
                "reason": "You're very close to leveling up! A bit more effort could unlock your next phase."
            }
    
    return {"suggest_stay": False}


# ============================================================
# MISSING ENDPOINTS - Required by Frontend
# ============================================================

# Voice Assistant Endpoints
@router.post("/voice/process")
async def process_voice_input(
    request: VoiceInteractionRequest,
    user_id: str = Depends(get_current_user_id)
):
    """Process voice input and return AI response"""
    from app.services.voice_and_mascot import VoiceAssistant
    assistant = VoiceAssistant()
    response = await assistant.process_voice_input(
        user_id,
        request.input_text,
        request.context
    )
    return response

@router.get("/voice/greeting")
async def get_voice_greeting(user_id: str = Depends(get_current_user_id)):
    """Get personalized voice greeting"""
    from app.services.voice_and_mascot import VoiceAssistant
    assistant = VoiceAssistant()
    personality = await assistant._get_user_personality(user_id)
    personality_type = personality.get("personality_type", "system_voice")
    responses = assistant.personality_responses.get(personality_type, {})
    greeting = responses.get("greeting", ["Hello, Hunter. Ready for your next challenge?"])[0]
    return {"text": greeting}

@router.get("/voice/motivation")
async def get_daily_motivation(user_id: str = Depends(get_current_user_id)):
    """Get daily motivational message"""
    from app.services.voice_and_mascot import VoiceAssistant
    assistant = VoiceAssistant()
    personality = await assistant._get_user_personality(user_id)
    motivation = await assistant._get_personalized_motivation(user_id, personality)
    return {"text": motivation}


# AI Personality Endpoints
@router.get("/personality")
async def get_personality_profile(user_id: str = Depends(get_current_user_id)):
    """Get user's AI personality profile"""
    result = supabase_admin.table("ai_personality_profiles") \
        .select("*") \
        .eq("user_id", user_id) \
        .execute()

    if not result.data:
        raise HTTPException(status_code=404, detail="Personality profile not found")

    return result.data[0]

@router.put("/personality")
async def update_personality(
    personality_data: Dict[str, Any],
    user_id: str = Depends(get_current_user_id)
):
    """Update AI personality settings"""
    update_data = {
        **personality_data,
        "last_updated": datetime.utcnow().isoformat()
    }

    result = supabase_admin.table("ai_personality_profiles") \
        .update(update_data) \
        .eq("user_id", user_id) \
        .execute()

    if not result.data:
        raise HTTPException(status_code=404, detail="Personality profile not found")

    return result.data[0]

@router.get("/personality/available")
async def get_available_personalities():
    """Get list of available AI personalities"""
    return ["shadow_monarch", "system_voice", "mentor_igris"]


# Shadow Mascot Endpoints
@router.get("/mascot/active")
async def get_active_mascot(user_id: str = Depends(get_current_user_id)):
    """Get currently active mascot"""
    result = supabase_admin.table("shadow_mascots") \
        .select("*") \
        .eq("user_id", user_id) \
        .eq("is_active", True) \
        .execute()

    return result.data[0] if result.data else None

@router.get("/mascots")
async def get_all_mascots(user_id: str = Depends(get_current_user_id)):
    """Get all user's mascots"""
    result = supabase_admin.table("shadow_mascots") \
        .select("*") \
        .eq("user_id", user_id) \
        .execute()

    return result.data

@router.get("/mascots/unlockable")
async def get_unlockable_mascots(user_id: str = Depends(get_current_user_id)):
    """Get mascots available for unlocking"""
    from app.services.voice_and_mascot import ShadowMascotSystem
    mascot_system = ShadowMascotSystem()
    unlockable = await mascot_system.check_mascot_unlocks(user_id)
    return unlockable

@router.post("/mascots/unlock")
async def unlock_mascot(
    data: Dict[str, Any],
    user_id: str = Depends(get_current_user_id)
):
    """Unlock a new mascot"""
    from app.services.voice_and_mascot import ShadowMascotSystem
    mascot_system = ShadowMascotSystem()
    try:
        mascot = await mascot_system.unlock_mascot(
            user_id,
            data.get("mascot_type"),
            data.get("custom_name")
        )
        return mascot
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/mascots/{mascot_id}/interact")
async def interact_with_mascot(
    mascot_id: str,
    data: Dict[str, Any],
    user_id: str = Depends(get_current_user_id)
):
    """Interact with a mascot"""
    from app.services.voice_and_mascot import ShadowMascotSystem
    mascot_system = ShadowMascotSystem()
    try:
        result = await mascot_system.interact_with_mascot(
            user_id,
            mascot_id,
            data.get("interaction_type")
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.put("/mascots/{mascot_id}/activate")
async def set_active_mascot(
    mascot_id: str,
    user_id: str = Depends(get_current_user_id)
):
    """Set mascot as active"""
    # Deactivate all mascots
    supabase_admin.table("shadow_mascots") \
        .update({"is_active": False}) \
        .eq("user_id", user_id) \
        .execute()

    # Activate selected mascot
    result = supabase_admin.table("shadow_mascots") \
        .update({"is_active": True}) \
        .eq("id", mascot_id) \
        .eq("user_id", user_id) \
        .execute()

    if not result.data:
        raise HTTPException(status_code=404, detail="Mascot not found")

    return result.data[0]

@router.get("/mascot/daily-message")
async def get_mascot_daily_message(user_id: str = Depends(get_current_user_id)):
    """Get daily message from active mascot"""
    from app.services.voice_and_mascot import ShadowMascotSystem
    mascot_system = ShadowMascotSystem()
    message = await mascot_system.get_mascot_daily_message(user_id)
    return {"message": message}


# Onboarding Endpoints
@router.get("/onboarding/profile")
async def get_onboarding_profile(user_id: str = Depends(get_current_user_id)):
    """Get onboarding profile"""
    result = supabase_admin.table("user_onboarding_profiles") \
        .select("*") \
        .eq("user_id", user_id) \
        .execute()

    return result.data[0] if result.data else None

@router.post("/onboarding/profile")
async def save_onboarding_profile(
    profile: Dict[str, Any],
    user_id: str = Depends(get_current_user_id)
):
    """Save or update onboarding profile"""
    profile["user_id"] = user_id

    # Check if exists
    existing = supabase_admin.table("user_onboarding_profiles") \
        .select("*") \
        .eq("user_id", user_id) \
        .execute()

    if existing.data:
        result = supabase_admin.table("user_onboarding_profiles") \
            .update(profile) \
            .eq("user_id", user_id) \
            .execute()
    else:
        result = supabase_admin.table("user_onboarding_profiles") \
            .insert(profile) \
            .execute()

    return result.data[0]

@router.post("/onboarding/complete")
async def complete_onboarding(user_id: str = Depends(get_current_user_id)):
    """Mark onboarding as completed"""
    result = supabase_admin.table("user_onboarding_profiles") \
        .update({"onboarding_completed_at": datetime.utcnow().isoformat()}) \
        .eq("user_id", user_id) \
        .execute()

    # Update user table
    supabase_admin.table("users") \
        .update({"onboarding_completed": True}) \
        .eq("id", user_id) \
        .execute()

    return {"status": "completed"}

@router.get("/onboarding/status")
async def get_onboarding_status(user_id: str = Depends(get_current_user_id)):
    """Get onboarding completion status"""
    result = supabase_admin.table("user_onboarding_profiles") \
        .select("onboarding_completed_at") \
        .eq("user_id", user_id) \
        .execute()

    completed = bool(result.data and result.data[0].get("onboarding_completed_at"))
    return {"completed": completed}


# AI Insights Endpoints
@router.get("/insights")
async def get_personalized_insights(user_id: str = Depends(get_current_user_id)):
    """Get personalized AI insights"""
    # Get behavior profile
    behavior_result = supabase_admin.table("user_behavior_profiles") \
        .select("*") \
        .eq("user_id", user_id) \
        .execute()

    # Get recent predictions
    predictions_result = supabase_admin.table("ai_predictions") \
        .select("*") \
        .eq("user_id", user_id) \
        .order("created_at", desc=True) \
        .limit(10) \
        .execute()

    insights = {
        "behavior_insights": behavior_result.data[0] if behavior_result.data else {},
        "recent_predictions": predictions_result.data,
        "generated_at": datetime.utcnow().isoformat()
    }

    return insights

@router.get("/performance-trends")
async def get_performance_trends(user_id: str = Depends(get_current_user_id)):
    """Get performance trend analysis"""
    # Get analytics data
    analytics_result = supabase_admin.table("quest_performance_analytics") \
        .select("*") \
        .eq("user_id", user_id) \
        .order("analysis_date", desc=True) \
        .limit(30) \
        .execute()

    return {
        "trends": analytics_result.data,
        "period": "last_30_days"
    }

@router.get("/recommendations")
async def get_ai_recommendations(user_id: str = Depends(get_current_user_id)):
    """Get AI-generated recommendations"""
    insights = await ai_coordinator.get_behavior_insights(user_id)

    return insights.get("recommendations", [])