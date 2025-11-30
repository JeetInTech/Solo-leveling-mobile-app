"""
Advanced Quest System API Endpoints
Handles AI-powered quest generation, scheduling, and management
"""

from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, BackgroundTasks
from pydantic import BaseModel, Field
import pytz

from app.core.auth import get_current_user, get_current_user_id
from app.services.advanced_quest_system import AdvancedQuestGenerator, QuestScheduleManager
from app.services.ai_system import AISystemCoordinator
from app.core.supabase import supabase_admin

router = APIRouter()

# Pydantic models for request/response
class QuestGenerationRequest(BaseModel):
    quest_type: str = Field(..., pattern="^(daily|weekly|monthly|yearly)$")
    count: int = Field(default=3, ge=1, le=10)
    force_regenerate: bool = False
    difficulty_override: Optional[float] = Field(None, ge=1.0, le=5.0)
    stat_focus: Optional[str] = Field(None, pattern="^(strength|discipline|intelligence|vitality|focus|skill)$")

class CustomQuestTemplateRequest(BaseModel):
    template_name: str = Field(..., max_length=255)
    category: str = Field(..., max_length=50)
    difficulty_level: str = Field(..., pattern="^(easy|medium|hard|extreme)$")
    title_template: str = Field(..., max_length=500)
    description_template: str = Field(..., max_length=1000)
    stat_target: Optional[str] = Field(None, pattern="^(strength|discipline|intelligence|vitality|focus|skill)$")
    reward_points: int = Field(default=10, ge=1, le=100)
    duration_minutes: Optional[int] = Field(None, ge=5, le=480)
    is_public: bool = False
    metadata: Dict[str, Any] = {}

class QuestSchedulePreferences(BaseModel):
    timezone: str = "UTC"
    daily_reset_time: str = "00:00:00"
    weekly_reset_day: int = Field(default=1, ge=1, le=7)  # 1=Monday
    enable_daily_generation: bool = True
    enable_weekly_generation: bool = True
    enable_monthly_generation: bool = True
    daily_quest_count: int = Field(default=3, ge=1, le=5)
    weekly_quest_count: int = Field(default=2, ge=1, le=3)
    monthly_quest_count: int = Field(default=1, ge=1, le=2)

class QuestCompletionFeedback(BaseModel):
    quest_id: str
    completion_time_minutes: Optional[int] = None
    difficulty_rating: int = Field(..., ge=1, le=10)
    satisfaction_rating: int = Field(..., ge=1, le=10)
    notes: Optional[str] = None

# Initialize services
quest_generator = AdvancedQuestGenerator()
schedule_manager = QuestScheduleManager()
ai_coordinator = AISystemCoordinator()

@router.post("/generate", response_model=List[Dict[str, Any]])
async def generate_ai_quests(
    request: QuestGenerationRequest,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Generate AI-powered personalized quests"""
    try:
        user_id = current_user["id"]
        
        # Apply any overrides to user context
        if request.difficulty_override:
            await _apply_temporary_preference_override(user_id, "difficulty", request.difficulty_override)
        
        if request.stat_focus:
            await _apply_temporary_preference_override(user_id, "stat_focus", request.stat_focus)
        
        # Generate quests
        quests = await quest_generator.generate_personalized_quests(
            user_id=user_id,
            quest_type=request.quest_type,
            count=request.count,
            force_regenerate=request.force_regenerate
        )
        
        # Log generation event
        await _log_quest_generation_event(user_id, request.quest_type, len(quests))
        
        return quests
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate quests: {str(e)}")

@router.get("/daily", response_model=List[Dict[str, Any]])
async def get_daily_quests(
    auto_generate: bool = True,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Get today's quests, auto-generating if needed"""
    try:
        user_id = current_user["id"]
        
        if auto_generate:
            quests = await quest_generator.generate_personalized_quests(
                user_id=user_id,
                quest_type="daily",
                count=3,
                force_regenerate=False
            )
        else:
            # Get existing daily quests only
            quests = await quest_generator._get_existing_quests(user_id, "daily")
        
        return quests
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get daily quests: {str(e)}")

@router.get("/weekly", response_model=List[Dict[str, Any]])
async def get_weekly_quests(
    auto_generate: bool = True,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Get this week's quests"""
    try:
        user_id = current_user["id"]
        
        if auto_generate:
            quests = await quest_generator.generate_personalized_quests(
                user_id=user_id,
                quest_type="weekly",
                count=2,
                force_regenerate=False
            )
        else:
            quests = await quest_generator._get_existing_quests(user_id, "weekly")
        
        return quests
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get weekly quests: {str(e)}")

@router.get("/monthly", response_model=List[Dict[str, Any]])
async def get_monthly_quests(
    auto_generate: bool = True,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Get this month's quests"""
    try:
        user_id = current_user["id"]
        
        if auto_generate:
            quests = await quest_generator.generate_personalized_quests(
                user_id=user_id,
                quest_type="monthly",
                count=1,
                force_regenerate=False
            )
        else:
            quests = await quest_generator._get_existing_quests(user_id, "monthly")
        
        return quests
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get monthly quests: {str(e)}")

@router.post("/templates", response_model=Dict[str, Any])
async def create_custom_template(
    request: CustomQuestTemplateRequest,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Create a custom quest template"""
    try:
        user_id = current_user["id"]
        
        template_data = {
            "user_id": user_id,
            **request.dict()
        }
        
        result = supabase_admin.table("custom_quest_templates").insert(template_data).execute()
        
        if result.data:
            return result.data[0]
        else:
            raise HTTPException(status_code=400, detail="Failed to create template")
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create template: {str(e)}")

@router.get("/templates", response_model=List[Dict[str, Any]])
async def get_quest_templates(
    category: Optional[str] = None,
    include_public: bool = True,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Get available quest templates"""
    try:
        user_id = current_user["id"]
        
        query = supabase_admin.table("custom_quest_templates").select("*")
        
        if include_public:
            query = query.or_(f"user_id.eq.{user_id},is_public.eq.true")
        else:
            query = query.eq("user_id", user_id)
        
        if category:
            query = query.eq("category", category)
        
        result = query.order("created_at", desc=True).execute()
        
        return result.data or []
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get templates: {str(e)}")

@router.post("/schedule/setup", response_model=Dict[str, str])
async def setup_quest_schedules(
    preferences: QuestSchedulePreferences,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Set up automatic quest generation schedules"""
    try:
        user_id = current_user["id"]
        
        await schedule_manager.setup_user_schedules(user_id, preferences.dict())
        
        return {"message": "Quest schedules configured successfully", "user_id": user_id}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to setup schedules: {str(e)}")

@router.get("/schedule", response_model=List[Dict[str, Any]])
async def get_quest_schedules(
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Get user's quest generation schedules"""
    try:
        user_id = current_user["id"]
        
        result = supabase_admin.table("quest_reset_schedules") \
            .select("*") \
            .eq("user_id", user_id) \
            .order("reset_type") \
            .execute()
        
        return result.data or []
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get schedules: {str(e)}")

@router.post("/feedback", response_model=Dict[str, str])
async def submit_quest_feedback(
    feedback: QuestCompletionFeedback,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Submit feedback about completed quest"""
    try:
        user_id = current_user["id"]
        
        # Verify quest belongs to user
        quest_result = supabase_admin.table("quests") \
            .select("*") \
            .eq("id", feedback.quest_id) \
            .eq("user_id", user_id) \
            .execute()
        
        if not quest_result.data:
            raise HTTPException(status_code=404, detail="Quest not found")
        
        quest = quest_result.data[0]
        
        # Record completion history
        completion_data = {
            "user_id": user_id,
            "quest_id": feedback.quest_id,
            "completed_at": datetime.utcnow().isoformat(),
            "completion_time_minutes": feedback.completion_time_minutes,
            "difficulty_rating": feedback.difficulty_rating,
            "satisfaction_rating": feedback.satisfaction_rating,
            "notes": feedback.notes,
            "metadata": {
                "quest_metadata": quest.get("metadata", {}),
                "feedback_timestamp": datetime.utcnow().isoformat()
            }
        }
        
        supabase_admin.table("quest_completion_history").insert(completion_data).execute()
        
        # Update user behavior profile with feedback
        await _update_behavior_profile_from_feedback(user_id, feedback, quest)
        
        return {"message": "Feedback recorded successfully", "quest_id": feedback.quest_id}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to record feedback: {str(e)}")

@router.get("/analytics", response_model=Dict[str, Any])
async def get_quest_analytics(
    days: int = Query(30, ge=7, le=365),
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Get quest performance analytics"""
    try:
        user_id = current_user["id"]
        
        # Get completion analytics
        analytics_result = supabase_admin.table("quest_performance_analytics") \
            .select("*") \
            .eq("user_id", user_id) \
            .gte("analysis_date", (datetime.utcnow() - timedelta(days=days)).date().isoformat()) \
            .order("analysis_date", desc=True) \
            .execute()
        
        # Get recent completion history
        history_result = supabase_admin.table("quest_completion_history") \
            .select("*") \
            .eq("user_id", user_id) \
            .gte("completed_at", (datetime.utcnow() - timedelta(days=days)).isoformat()) \
            .order("completed_at", desc=True) \
            .limit(50) \
            .execute()
        
        # Calculate summary stats
        analytics_data = analytics_result.data or []
        history_data = history_result.data or []
        
        # Aggregate analytics
        total_quests = sum(item["total_quests"] for item in analytics_data)
        completed_quests = sum(item["completed_quests"] for item in analytics_data)
        completion_rate = (completed_quests / total_quests * 100) if total_quests > 0 else 0
        
        avg_satisfaction = sum(h["satisfaction_rating"] for h in history_data if h["satisfaction_rating"]) / len(history_data) if history_data else 0
        avg_difficulty = sum(h["difficulty_rating"] for h in history_data if h["difficulty_rating"]) / len(history_data) if history_data else 0
        
        # Calculate streaks
        current_streak = await _calculate_current_streak(user_id)
        longest_streak = await _calculate_longest_streak(user_id)
        
        return {
            "period_days": days,
            "summary": {
                "total_quests": total_quests,
                "completed_quests": completed_quests,
                "completion_rate": round(completion_rate, 2),
                "average_satisfaction": round(avg_satisfaction, 2),
                "average_difficulty": round(avg_difficulty, 2),
                "current_streak": current_streak,
                "longest_streak": longest_streak
            },
            "analytics": analytics_data,
            "recent_completions": history_data
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get analytics: {str(e)}")

@router.post("/admin/process-resets", response_model=Dict[str, Any])
async def admin_process_resets(
    background_tasks: BackgroundTasks,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Admin endpoint to process pending quest resets"""
    # This would typically be called by a scheduled job
    try:
        # Add to background tasks to avoid blocking
        background_tasks.add_task(_process_all_resets)
        
        return {"message": "Reset processing started in background"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to start reset processing: {str(e)}")

@router.get("/suggestions", response_model=List[Dict[str, Any]])
async def get_quest_suggestions(
    stat_focus: Optional[str] = None,
    difficulty: Optional[float] = None,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Get AI-powered quest suggestions based on user patterns"""
    try:
        user_id = current_user["id"]
        
        # Get user behavior insights
        behavior_insights = await ai_coordinator.get_behavior_insights(user_id)
        
        suggestions = []
        
        # Suggest based on weak stats
        if behavior_insights.get("weak_stats"):
            for stat in behavior_insights["weak_stats"]:
                suggestion = {
                    "type": "stat_improvement",
                    "stat": stat,
                    "reason": f"Your {stat} could use some attention",
                    "suggested_difficulty": behavior_insights.get("optimal_difficulty", 2.0),
                    "suggested_time": behavior_insights.get("optimal_times", [9])[0]
                }
                suggestions.append(suggestion)
        
        # Suggest based on completion patterns
        if behavior_insights.get("completion_rate", 0) < 0.7:
            suggestions.append({
                "type": "difficulty_adjustment",
                "reason": "Consider easier quests to build momentum",
                "suggested_difficulty": max(1.0, behavior_insights.get("optimal_difficulty", 2.0) - 0.5)
            })
        
        # Suggest based on motivation triggers
        motivators = behavior_insights.get("motivation_triggers", [])
        if "social_comparison" in motivators:
            suggestions.append({
                "type": "social_challenge",
                "reason": "You respond well to competitive challenges",
                "suggestion": "Try quest that compare to leaderboard performance"
            })
        
        return suggestions[:5]  # Limit to top 5 suggestions
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get suggestions: {str(e)}")

# Helper functions

async def _apply_temporary_preference_override(user_id: str, preference_type: str, value: Any):
    """Apply temporary preference override for quest generation"""
    # Store in user session or temporary preferences
    # This would be used during the generation context building
    pass

async def _log_quest_generation_event(user_id: str, quest_type: str, count: int):
    """Log quest generation for analytics"""
    try:
        supabase_admin.table("shadow_log").insert({
            "user_id": user_id,
            "event_type": "quest_generation",
            "payload": {
                "quest_type": quest_type,
                "count": count,
                "timestamp": datetime.utcnow().isoformat()
            }
        }).execute()
    except:
        pass  # Non-critical logging

async def _update_behavior_profile_from_feedback(user_id: str, feedback: QuestCompletionFeedback, quest: Dict[str, Any]):
    """Update user behavior profile based on quest feedback"""
    try:
        # Get existing behavior profile
        result = supabase_admin.table("user_behavior_profiles") \
            .select("*") \
            .eq("user_id", user_id) \
            .execute()
        
        if result.data:
            profile = result.data[0]
            
            # Update preferred difficulty based on satisfaction
            current_difficulty = profile.get("preferred_difficulty", 2.0)
            
            if feedback.satisfaction_rating >= 8 and feedback.difficulty_rating <= 7:
                # Satisfied and not too hard - can increase difficulty
                new_difficulty = min(5.0, current_difficulty + 0.1)
            elif feedback.satisfaction_rating <= 5 or feedback.difficulty_rating >= 9:
                # Not satisfied or too hard - decrease difficulty
                new_difficulty = max(1.0, current_difficulty - 0.2)
            else:
                new_difficulty = current_difficulty
            
            # Update profile
            supabase_admin.table("user_behavior_profiles") \
                .update({
                    "preferred_difficulty": new_difficulty,
                    "updated_at": datetime.utcnow().isoformat()
                }) \
                .eq("user_id", user_id) \
                .execute()
    except:
        pass  # Non-critical update

async def _calculate_current_streak(user_id: str) -> int:
    """Calculate user's current quest completion streak"""
    # Implementation would check consecutive days of completed quests
    return 0  # Placeholder

async def _calculate_longest_streak(user_id: str) -> int:
    """Calculate user's longest quest completion streak"""
    # Implementation would find longest consecutive completion period
    return 0  # Placeholder

async def _process_all_resets():
    """Background task to process all pending quest resets"""
    try:
        result = await schedule_manager.check_and_process_resets()
        print(f"Processed {result['processed']} resets, generated {result['generated_quests']} quests")
    except Exception as e:
        print(f"Error processing resets: {e}")

# Export router
__all__ = ["router"]