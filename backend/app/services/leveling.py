import math
from typing import Dict, Any, Optional
from datetime import datetime, timedelta, date
from uuid import UUID
from app.core.supabase import supabase_admin

class LevelingService:
    @staticmethod
    async def get_config() -> Dict[str, Any]:
        result = supabase_admin.table("config").select("*").eq("key", "leveling").execute()
        if result.data:
            return result.data[0]["value"]
        return {
            "base_points": 10,
            "growth_factor": 1.05,
            "tier_thresholds": {
                "tier1": {"max_level": 20, "base": 10},
                "tier2": {"max_level": 40, "base": 20},
                "tier3": {"max_level": 60, "base": 30},
                "tier4": {"base": 50}
            }
        }
    
    @staticmethod
    def calculate_points_for_level(level: int, config: Dict[str, Any]) -> int:
        """Calculate points required for a given level with proper scaling"""
        # Significantly increased point requirements for better progression
        if level <= 5:
            return 50 + (level * 10)  # 50-100 points for early levels
        elif level <= 10:
            return 100 + ((level - 5) * 20)  # 100-200 points
        elif level <= 20:
            return 200 + ((level - 10) * 30)  # 200-500 points
        elif level <= 30:
            return 500 + ((level - 20) * 50)  # 500-1000 points
        elif level <= 50:
            return 1000 + ((level - 30) * 75)  # 1000-2500 points
        elif level <= 75:
            return 2500 + ((level - 50) * 100)  # 2500-5000 points
        elif level <= 100:
            return 5000 + ((level - 75) * 150)  # 5000-8750 points
        else:
            # Exponential growth for high levels
            base = 8750
            growth_factor = 1.08
            return math.floor(base * (growth_factor ** (level - 100)))
    
    @staticmethod
    async def calculate_level_from_points(total_points: int) -> tuple[int, float]:
        config = await LevelingService.get_config()
        level = 1
        accumulated = 0
        
        while True:
            required = LevelingService.calculate_points_for_level(level, config)
            if accumulated + required > total_points:
                progress = (total_points - accumulated) / required
                return level, progress
            accumulated += required
            level += 1
            if level > 10000:
                return level, 0.0
    
    @staticmethod
    async def get_phase_for_level(level: int) -> str:
        result = supabase_admin.table("phase_definitions") \
            .select("*") \
            .lte("min_level", level) \
            .order("min_level", desc=True) \
            .limit(1) \
            .execute()
        
        if result.data:
            return result.data[0]["phase_name"]
        return "infant"
    
    @staticmethod
    async def update_user_stats(user_id: str, points_to_add: int, stat_target: Optional[str] = None):
        stats = supabase_admin.table("stats").select("*").eq("user_id", user_id).execute()
        
        if not stats.data:
            supabase_admin.table("stats").insert({
                "user_id": user_id,
                "total_points": 0,
                "level": 1,
                "phase": "infant"
            }).execute()
            stats = supabase_admin.table("stats").select("*").eq("user_id", user_id).execute()
        
        current_stats = stats.data[0]
        old_level = current_stats["level"]
        old_phase = current_stats["phase"]
        
        new_total = current_stats["total_points"] + points_to_add
        new_level, progress = await LevelingService.calculate_level_from_points(new_total)
        new_phase = await LevelingService.get_phase_for_level(new_level)
        
        update_data = {
            "total_points": new_total,
            "level": new_level,
            "phase": new_phase,
            "level_progress": progress,
            "last_updated": datetime.utcnow().isoformat()
        }
        
        if stat_target and stat_target in ["strength", "discipline", "intelligence", "vitality", "focus", "skill"]:
            update_data[stat_target] = current_stats[stat_target] + points_to_add
        
        supabase_admin.table("stats").update(update_data).eq("user_id", user_id).execute()
        
        supabase_admin.table("shadow_log").insert({
            "user_id": user_id,
            "event_type": "points_earned",
            "payload": {
                "points": points_to_add,
                "stat": stat_target,
                "new_total": new_total
            }
        }).execute()
        
        if new_level > old_level:
            supabase_admin.table("shadow_log").insert({
                "user_id": user_id,
                "event_type": "level_up",
                "payload": {
                    "old_level": old_level,
                    "new_level": new_level
                }
            }).execute()
        
        if new_phase != old_phase:
            supabase_admin.table("shadow_log").insert({
                "user_id": user_id,
                "event_type": "phase_evolution",
                "payload": {
                    "old_phase": old_phase,
                    "new_phase": new_phase,
                    "level": new_level
                }
            }).execute()
        
        return {
            "level_changed": new_level > old_level,
            "phase_changed": new_phase != old_phase,
            "old_level": old_level,
            "new_level": new_level,
            "old_phase": old_phase,
            "new_phase": new_phase
        }

class ComboService:
    @staticmethod
    async def get_config() -> Dict[str, Any]:
        result = supabase_admin.table("config").select("*").eq("key", "combo").execute()
        if result.data:
            return result.data[0]["value"]
        return {"threshold": 3, "multiplier": 0.05, "max_combo": 10}
    
    @staticmethod
    async def calculate_combo_bonus(user_id: str, base_points: int) -> tuple[int, int]:
        today = datetime.utcnow().date()
        recent_logs = supabase_admin.table("task_logs") \
            .select("*") \
            .eq("user_id", user_id) \
            .gte("complete_time", today.isoformat()) \
            .order("complete_time", desc=False) \
            .execute()
        
        combo_count = len(recent_logs.data) + 1
        config = await ComboService.get_config()
        
        threshold = config.get("threshold", 3)
        multiplier = config.get("multiplier", 0.05)
        max_combo = config.get("max_combo", 10)
        
        if combo_count >= threshold:
            effective_combo = min(combo_count, max_combo)
            bonus = math.floor(base_points * (1 + multiplier * (effective_combo - threshold)))
            return bonus, combo_count
        
        return base_points, combo_count

class StreakService:
    @staticmethod
    async def get_config() -> Dict[str, Any]:
        result = supabase_admin.table("config").select("*").eq("key", "streak").execute()
        if result.data:
            return result.data[0]["value"]
        return {"daily_boost": 0.01, "cap_days": 30, "milestone_titles": {}}
    
    @staticmethod
    async def update_streak(user_id: str):
        today = date.today()
        
        streak = supabase_admin.table("streaks").select("*").eq("user_id", user_id).execute()
        
        if not streak.data:
            supabase_admin.table("streaks").insert({
                "user_id": user_id,
                "current_streak": 1,
                "best_streak": 1,
                "streak_started": today.isoformat(),
                "last_active": today.isoformat()
            }).execute()
            return 1
        
        streak_data = streak.data[0]
        last_active = datetime.fromisoformat(streak_data["last_active"]).date()
        
        if last_active == today:
            return streak_data["current_streak"]
        
        if last_active == today - timedelta(days=1):
            new_streak = streak_data["current_streak"] + 1
            best_streak = max(new_streak, streak_data["best_streak"])
            
            supabase_admin.table("streaks").update({
                "current_streak": new_streak,
                "best_streak": best_streak,
                "last_active": today.isoformat()
            }).eq("user_id", user_id).execute()
            
            config = await StreakService.get_config()
            milestones = config.get("milestone_titles", {})
            if str(new_streak) in milestones:
                supabase_admin.table("achievements").insert({
                    "user_id": user_id,
                    "name": milestones[str(new_streak)],
                    "badge_id": f"streak_{new_streak}",
                    "meta": {"streak": new_streak}
                }).execute()
            
            return new_streak
        else:
            supabase_admin.table("streaks").update({
                "current_streak": 1,
                "streak_started": today.isoformat(),
                "last_active": today.isoformat()
            }).eq("user_id", user_id).execute()
            
            supabase_admin.table("shadow_log").insert({
                "user_id": user_id,
                "event_type": "streak_broken",
                "payload": {"lost_streak": streak_data["current_streak"]}
            }).execute()
            
            return 1
    
    @staticmethod
    async def get_streak_multiplier(streak_days: int) -> float:
        config = await StreakService.get_config()
        daily_boost = config.get("daily_boost", 0.01)
        cap_days = config.get("cap_days", 30)
        
        effective_days = min(streak_days, cap_days)
        return 1.0 + (effective_days * daily_boost)
