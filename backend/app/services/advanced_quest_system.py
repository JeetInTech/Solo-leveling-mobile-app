"""
Advanced Quest Generation System
AI-powered quest generation with ML-based personalization and scheduling
"""

import random
import pytz
from datetime import datetime, timedelta, time
from typing import Dict, List, Any, Optional
from dataclasses import dataclass

from app.core.supabase import supabase_admin
from app.core.config import settings


@dataclass
class QuestGenerationContext:
    """Context for personalized quest generation"""
    user_id: str
    user_level: int
    user_phase: str
    preferred_difficulty: float
    optimal_times: List[int]
    motivation_triggers: List[str]
    recent_performance: bool
    stress_level: float
    energy_level: float
    current_stats: Dict[str, int]
    timezone: str


class AdaptiveDifficultyEngine:
    """ML-powered adaptive difficulty adjustment"""
    
    def __init__(self):
        self.difficulty_ranges = {
            "infant": (1, 2),
            "youth": (1, 3),
            "adult": (2, 4),
            "elite": (3, 5),
            "monarch": (4, 5)
        }
    
    async def calculate_optimal_difficulty(self, user_id: str, quest_type: str) -> float:
        """Calculate optimal difficulty for user"""
        
        # Get user's recent performance data
        user_state = await self._assess_user_state(user_id)
        
        # Get phase-based difficulty range
        phase = user_state.get("phase", "infant")
        min_diff, max_diff = self.difficulty_ranges.get(phase, (1, 3))
        
        # Calculate base difficulty from performance
        performance_trend = user_state.get("performance_trend", "stable")
        base_difficulty = (min_diff + max_diff) / 2
        
        if performance_trend == "improving":
            base_difficulty += 0.5
        elif performance_trend == "declining":
            base_difficulty -= 0.5
        
        # Adjust for stress and energy levels
        stress_level = user_state.get("stress_level", 0.5)
        energy_level = user_state.get("energy_level", 0.5)
        
        if stress_level > 0.7:
            base_difficulty *= 0.8
        if energy_level < 0.3:
            base_difficulty *= 0.9
        elif energy_level > 0.7:
            base_difficulty *= 1.1
        
        # Clamp to valid range
        return max(min_diff, min(max_diff, base_difficulty))
    
    async def _assess_user_state(self, user_id: str) -> Dict[str, Any]:
        """Assess current user state for difficulty adaptation"""
        
        # Get user stats
        stats_result = supabase_admin.table("stats").select("*").eq("user_id", user_id).execute()
        stats = stats_result.data[0] if stats_result.data else {"phase": "infant", "level": 1}
        
        # Get recent task completions
        recent_tasks = supabase_admin.table("task_logs") \
            .select("*") \
            .eq("user_id", user_id) \
            .gte("complete_time", (datetime.utcnow() - timedelta(days=7)).isoformat()) \
            .execute()
        
        # Analyze performance trend
        if recent_tasks.data:
            on_time_count = sum(1 for t in recent_tasks.data if t.get("completion_timing") == "on_time")
            total_count = len(recent_tasks.data)
            success_rate = on_time_count / total_count if total_count > 0 else 0.5
            
            if success_rate > 0.7:
                performance_trend = "improving"
            elif success_rate < 0.4:
                performance_trend = "declining"
            else:
                performance_trend = "stable"
        else:
            performance_trend = "stable"
            success_rate = 0.5
        
        # Estimate stress and energy levels
        stress_level = 0.5
        energy_level = 0.5
        
        if recent_tasks.data:
            late_count = sum(1 for t in recent_tasks.data if t.get("completion_timing") == "late")
            if late_count > len(recent_tasks.data) * 0.3:
                stress_level = 0.7
            
            completion_times = [t.get("complete_time") for t in recent_tasks.data if t.get("complete_time")]
            if completion_times:
                recent_completions = len([t for t in completion_times if t > (datetime.utcnow() - timedelta(hours=24)).isoformat()])
                if recent_completions > 3:
                    energy_level = 0.8
                elif recent_completions == 0:
                    energy_level = 0.3
        
        return {
            "phase": stats.get("phase", "infant"),
            "level": stats.get("level", 1),
            "performance_trend": performance_trend,
            "success_rate": success_rate,
            "stress_level": stress_level,
            "energy_level": energy_level
        }


class AdvancedQuestGenerator:
    """AI-powered quest generation with personalization"""
    
    def __init__(self):
        self.difficulty_engine = AdaptiveDifficultyEngine()
        self.quest_templates = self._load_quest_templates()
    
    def _load_quest_templates(self) -> Dict[str, Any]:
        """Load quest templates for generation"""
        return {
            "daily": {
                "strength": [
                    {"title": "Morning Workout", "base_description": "Complete a {duration}-minute exercise session", "stat_target": "strength", "difficulty_scaling": {"easy": 15, "medium": 30, "hard": 45, "extreme": 60}},
                    {"title": "Push-up Challenge", "base_description": "Complete {reps} push-ups throughout the day", "stat_target": "strength", "difficulty_scaling": {"easy": 20, "medium": 50, "hard": 100, "extreme": 150}},
                ],
                "discipline": [
                    {"title": "Early Riser", "base_description": "Wake up before {time} AM", "stat_target": "discipline", "difficulty_scaling": {"easy": "7:00", "medium": "6:00", "hard": "5:00", "extreme": "4:30"}},
                    {"title": "No Distractions", "base_description": "Complete {hours} hours of focused work without social media", "stat_target": "discipline", "difficulty_scaling": {"easy": 2, "medium": 4, "hard": 6, "extreme": 8}},
                ],
                "intelligence": [
                    {"title": "Knowledge Seeker", "base_description": "Read for {duration} minutes", "stat_target": "intelligence", "difficulty_scaling": {"easy": 15, "medium": 30, "hard": 60, "extreme": 90}},
                    {"title": "Skill Builder", "base_description": "Practice a new skill for {duration} minutes", "stat_target": "intelligence", "difficulty_scaling": {"easy": 20, "medium": 40, "hard": 60, "extreme": 90}},
                ],
                "vitality": [
                    {"title": "Hydration Master", "base_description": "Drink at least {amount} glasses of water", "stat_target": "vitality", "difficulty_scaling": {"easy": 6, "medium": 8, "hard": 10, "extreme": 12}},
                    {"title": "Sleep Champion", "base_description": "Get at least {hours} hours of quality sleep", "stat_target": "vitality", "difficulty_scaling": {"easy": 6, "medium": 7, "hard": 8, "extreme": 9}},
                ],
                "focus": [
                    {"title": "Deep Work Session", "base_description": "Complete {sessions} focused work sessions of 25 minutes each", "stat_target": "focus", "difficulty_scaling": {"easy": 2, "medium": 4, "hard": 6, "extreme": 8}},
                    {"title": "Meditation Practice", "base_description": "Meditate for {duration} minutes", "stat_target": "focus", "difficulty_scaling": {"easy": 5, "medium": 10, "hard": 20, "extreme": 30}},
                ],
                "skill": [
                    {"title": "Project Progress", "base_description": "Make {count} meaningful contributions to your main project", "stat_target": "skill", "difficulty_scaling": {"easy": 1, "medium": 3, "hard": 5, "extreme": 8}},
                    {"title": "Creative Output", "base_description": "Create something new for {duration} minutes", "stat_target": "skill", "difficulty_scaling": {"easy": 20, "medium": 40, "hard": 60, "extreme": 90}},
                ]
            },
            "weekly": {
                "consistency": [
                    {"title": "Weekly Streak", "base_description": "Complete daily quests for {days} days straight", "stat_target": None, "difficulty_scaling": {"easy": 3, "medium": 5, "hard": 6, "extreme": 7}},
                ],
                "growth": [
                    {"title": "Stat Milestone", "base_description": "Gain at least {points} stat points this week", "stat_target": None, "difficulty_scaling": {"easy": 10, "medium": 25, "hard": 50, "extreme": 75}},
                ]
            },
            "monthly": [
                {"title": "Monthly Mastery", "base_description": "Reach level {level} by month end", "stat_target": None, "difficulty_scaling": {"easy": 2, "medium": 3, "hard": 5, "extreme": 7}},
                {"title": "Consistency Champion", "base_description": "Complete at least {count}% of all daily quests this month", "stat_target": None, "difficulty_scaling": {"easy": 50, "medium": 70, "hard": 85, "extreme": 95}},
            ],
            "yearly": [
                {"title": "Annual Transformation", "base_description": "Reach the {phase} phase", "stat_target": None, "difficulty_scaling": {"easy": "youth", "medium": "adult", "hard": "elite", "extreme": "monarch"}},
            ]
        }
    
    async def generate_personalized_quests(
        self,
        user_id: str,
        quest_type: str = "daily",
        count: int = 3,
        force_regenerate: bool = False
    ) -> List[Dict[str, Any]]:
        """Generate personalized quests based on AI analysis"""
        
        # Get user context for generation
        context = await self._build_generation_context(user_id)
        
        # Check if we should regenerate or use existing
        if not force_regenerate:
            existing_quests = await self._get_existing_quests(user_id, quest_type)
            if existing_quests:
                return existing_quests
        
        # Generate new quests
        generated_quests = []
        
        for i in range(count):
            quest = await self._generate_single_quest(context, quest_type, i)
            if quest:
                generated_quests.append(quest)
        
        # Store generated quests
        stored_quests = await self._store_generated_quests(user_id, generated_quests)
        
        return stored_quests
    
    async def _build_generation_context(self, user_id: str) -> QuestGenerationContext:
        """Build comprehensive context for quest generation"""
        
        # Get user stats
        stats_result = supabase_admin.table("stats").select("*").eq("user_id", user_id).execute()
        stats = stats_result.data[0] if stats_result.data else {
            "level": 1, "phase": "infant", "strength": 0, "discipline": 0,
            "intelligence": 0, "vitality": 0, "focus": 0, "skill": 0
        }
        
        # Get user behavior profile
        behavior_result = supabase_admin.table("user_behavior_profiles") \
            .select("*").eq("user_id", user_id).execute()
        
        if behavior_result.data:
            behavior = behavior_result.data[0]
            preferred_difficulty = behavior["preferred_difficulty"]
            optimal_times = behavior["optimal_quest_times"]
            motivation_triggers = behavior["motivation_triggers"]
        else:
            preferred_difficulty = 1.0
            optimal_times = [9, 14, 19]  # Default times
            motivation_triggers = ["level_progress"]
        
        # Get user timezone
        user_result = supabase_admin.table("users").select("timezone").eq("id", user_id).execute()
        timezone = user_result.data[0]["timezone"] if user_result.data else "UTC"
        
        # Assess current user state for AI adaptation
        user_state = await self.difficulty_engine._assess_user_state(user_id)
        
        return QuestGenerationContext(
            user_id=user_id,
            user_level=stats["level"],
            user_phase=stats["phase"],
            preferred_difficulty=preferred_difficulty,
            optimal_times=optimal_times,
            motivation_triggers=motivation_triggers,
            recent_performance=user_state["performance_trend"] == "improving",
            stress_level=user_state["stress_level"],
            energy_level=user_state["energy_level"],
            current_stats={
                "strength": stats["strength"],
                "discipline": stats["discipline"],
                "intelligence": stats["intelligence"],
                "vitality": stats["vitality"],
                "focus": stats["focus"],
                "skill": stats["skill"]
            },
            timezone=timezone
        )
    
    async def _generate_single_quest(self, context: QuestGenerationContext, quest_type: str, index: int) -> Optional[Dict[str, Any]]:
        """Generate a single quest based on context"""
        
        # Determine stat focus based on user's weakest stats or preferences
        stat_focus = await self._determine_stat_focus(context, index)
        
        # Select appropriate template
        template = await self._select_quest_template(quest_type, stat_focus, context)
        
        if not template:
            return None
        
        # Apply difficulty scaling
        quest = await self._apply_difficulty_scaling(template, context)
        
        # Add AI-generated details if available
        if settings.OPENAI_API_KEY or settings.GEMINI_API_KEY:
            quest = await self._enhance_with_ai(quest, context)
        
        # Set timing and duration
        quest = await self._set_quest_timing(quest, context, quest_type)
        
        return quest
    
    async def _determine_stat_focus(self, context: QuestGenerationContext, index: int) -> str:
        """Determine which stat to focus on for this quest"""
        
        # Find weakest stats
        stats = context.current_stats
        sorted_stats = sorted(stats.items(), key=lambda x: x[1])
        
        # Weighted selection favoring weaker stats
        if index == 0:
            # First quest focuses on weakest stat
            return sorted_stats[0][0]
        elif index == 1:
            # Second quest focuses on second weakest or user preference
            if "stat_focus_" in str(context.motivation_triggers):
                preferred = next((t.split("_")[-1] for t in context.motivation_triggers if t.startswith("stat_focus_")), None)
                if preferred and preferred in stats:
                    return preferred
            return sorted_stats[1][0] if len(sorted_stats) > 1 else sorted_stats[0][0]
        else:
            # Additional quests use variety
            available_stats = list(stats.keys())
            return random.choice(available_stats)
    
    async def _select_quest_template(self, quest_type: str, stat_focus: str, context: QuestGenerationContext) -> Optional[Dict[str, Any]]:
        """Select appropriate quest template"""
        
        templates = self.quest_templates.get(quest_type, {})
        
        if quest_type == "daily":
            stat_templates = templates.get(stat_focus, [])
            if stat_templates:
                return random.choice(stat_templates)
        elif quest_type in ["weekly", "monthly", "yearly"]:
            if isinstance(templates, dict):
                # Weekly has subcategories
                if stat_focus in templates:
                    return random.choice(templates[stat_focus])
                elif "general" in templates:
                    return random.choice(templates["general"])
            else:
                # Monthly/Yearly are lists
                return random.choice(templates)
        
        return None
    
    async def _apply_difficulty_scaling(self, template: Dict[str, Any], context: QuestGenerationContext) -> Dict[str, Any]:
        """Apply difficulty scaling based on user context"""
        
        # Determine difficulty level
        base_difficulty = context.preferred_difficulty
        
        # Adjust based on stress and energy
        if context.stress_level > 0.7:
            base_difficulty *= 0.8
        elif context.energy_level > 0.8:
            base_difficulty *= 1.2
        
        # Map to difficulty categories
        if base_difficulty <= 1.5:
            difficulty_level = "easy"
            points = 10
        elif base_difficulty <= 2.5:
            difficulty_level = "medium"
            points = 15
        elif base_difficulty <= 4.0:
            difficulty_level = "hard"
            points = 25
        else:
            difficulty_level = "extreme"
            points = 40
        
        # Get scaled values
        scaling = template.get("difficulty_scaling", {})
        
        if isinstance(scaling, dict) and difficulty_level in scaling:
            scaled_value = scaling[difficulty_level]
        else:
            scaled_value = scaling.get("medium", 1) if isinstance(scaling, dict) else 1
        
        # Build quest
        quest = {
            "title": template["title"],
            "description": self._format_description(template["base_description"], scaled_value),
            "difficulty": min(5, max(1, int(base_difficulty))),
            "reward_points": points,
            "stat_target": template.get("stat_target"),
            "source": "ai",
            "metadata": {
                "template": template,
                "difficulty_level": difficulty_level,
                "scaled_value": scaled_value,
                "generation_context": {
                    "stress_level": context.stress_level,
                    "energy_level": context.energy_level,
                    "preferred_difficulty": context.preferred_difficulty
                }
            }
        }
        
        return quest
    
    def _format_description(self, description_template: str, scaled_value: Any) -> str:
        """Format description with scaled values"""
        
        try:
            if isinstance(scaled_value, dict):
                return description_template.format(**scaled_value)
            else:
                # Handle multiple placeholders
                if "{duration}" in description_template:
                    return description_template.format(duration=scaled_value)
                elif "{count}" in description_template:
                    return description_template.format(count=scaled_value)
                elif "{hours}" in description_template:
                    return description_template.format(hours=scaled_value)
                elif "{amount}" in description_template:
                    return description_template.format(amount=scaled_value)
                elif "{sessions}" in description_template:
                    return description_template.format(sessions=scaled_value)
                elif "{days}" in description_template:
                    return description_template.format(days=scaled_value)
                elif "{points}" in description_template:
                    return description_template.format(points=scaled_value)
                elif "{level}" in description_template:
                    return description_template.format(level=scaled_value)
                elif "{reps}" in description_template:
                    return description_template.format(reps=scaled_value, reps2=scaled_value + 5)
                elif "{time}" in description_template:
                    return description_template.format(time=scaled_value)
                elif "{phase}" in description_template:
                    return description_template.format(phase=scaled_value)
                else:
                    return description_template
        except:
            return description_template
    
    async def _enhance_with_ai(self, quest: Dict[str, Any], context: QuestGenerationContext) -> Dict[str, Any]:
        """Enhance quest with AI-generated content"""
        
        # Add motivational context based on user phase
        phase_motivations = {
            "infant": "Every great hunter starts somewhere. This challenge will build your foundation.",
            "youth": "Your growth is accelerating. This quest will push your developing abilities.",
            "adult": "As a capable hunter, this challenge is worthy of your skills.",
            "elite": "Only the elite attempt such challenges. Prove your superiority.",
            "monarch": "A task befitting a true monarch. Show your absolute dominance."
        }
        
        motivation = phase_motivations.get(context.user_phase, "Challenge accepted. Grow stronger.")
        
        quest["metadata"]["ai_motivation"] = motivation
        quest["metadata"]["personalization"] = {
            "user_level": context.user_level,
            "user_phase": context.user_phase,
            "optimal_time": context.optimal_times[0] if context.optimal_times else 9
        }
        
        return quest
    
    async def _set_quest_timing(self, quest: Dict[str, Any], context: QuestGenerationContext, quest_type: str) -> Dict[str, Any]:
        """Set appropriate timing for quest"""
        
        user_tz = pytz.timezone(context.timezone)
        now = datetime.now(user_tz)
        
        if quest_type == "daily":
            # Due by end of day
            due_time = now.replace(hour=23, minute=59, second=59)
        elif quest_type == "weekly":
            # Due by end of week (Sunday)
            days_until_sunday = (6 - now.weekday()) % 7
            if days_until_sunday == 0:  # Today is Sunday
                days_until_sunday = 7
            due_time = now + timedelta(days=days_until_sunday)
            due_time = due_time.replace(hour=23, minute=59, second=59)
        elif quest_type == "monthly":
            # Due by end of month
            if now.month == 12:
                due_time = now.replace(year=now.year + 1, month=1, day=1, hour=23, minute=59, second=59) - timedelta(days=1)
            else:
                due_time = now.replace(month=now.month + 1, day=1, hour=23, minute=59, second=59) - timedelta(days=1)
        else:  # yearly
            # Due by end of year
            due_time = now.replace(year=now.year + 1, month=1, day=1, hour=23, minute=59, second=59) - timedelta(days=1)
        
        quest["due_at"] = due_time.isoformat()
        
        # Add suggested optimal time
        if context.optimal_times and quest_type == "daily":
            optimal_hour = context.optimal_times[0]
            suggested_time = now.replace(hour=optimal_hour, minute=0, second=0)
            if suggested_time < now:
                suggested_time += timedelta(days=1)
            
            quest["metadata"]["suggested_time"] = suggested_time.isoformat()
        
        return quest
    
    async def _get_existing_quests(self, user_id: str, quest_type: str) -> List[Dict[str, Any]]:
        """Get existing quests for the period"""
        
        # Get user timezone
        user_result = supabase_admin.table("users").select("timezone").eq("id", user_id).execute()
        timezone = user_result.data[0]["timezone"] if user_result.data else "UTC"
        user_tz = pytz.timezone(timezone)
        now = datetime.now(user_tz)
        
        # Calculate period start
        if quest_type == "daily":
            period_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        elif quest_type == "weekly":
            # Start of week (Monday)
            days_since_monday = now.weekday()
            period_start = (now - timedelta(days=days_since_monday)).replace(hour=0, minute=0, second=0, microsecond=0)
        elif quest_type == "monthly":
            period_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        else:  # yearly
            period_start = now.replace(month=1, day=1, hour=0, minute=0, second=0, microsecond=0)
        
        # Query for quests in this period
        result = supabase_admin.table("quests") \
            .select("*") \
            .eq("user_id", user_id) \
            .gte("created_at", period_start.isoformat()) \
            .eq("source", "ai") \
            .execute()
        
        # Filter by quest type in metadata if available
        filtered_quests = []
        for quest in result.data:
            metadata = quest.get("metadata", {})
            if metadata.get("quest_type") == quest_type or (quest_type == "daily" and not metadata.get("quest_type")):
                filtered_quests.append(quest)
        
        return filtered_quests
    
    async def _store_generated_quests(self, user_id: str, quests: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Store generated quests in database"""
        
        stored_quests = []
        
        for quest in quests:
            quest_data = {
                "user_id": user_id,
                "title": quest["title"],
                "description": quest["description"],
                "difficulty": quest["difficulty"],
                "reward_points": quest["reward_points"],
                "stat_target": quest.get("stat_target"),
                "due_at": quest.get("due_at"),
                "source": quest["source"],
                "metadata": quest["metadata"],
                "status": "pending"
            }
            
            result = supabase_admin.table("quests").insert(quest_data).execute()
            
            if result.data:
                stored_quests.append(result.data[0])
        
        return stored_quests


class QuestScheduleManager:
    """Manages quest reset schedules and automatic generation"""
    
    def __init__(self):
        self.quest_generator = AdvancedQuestGenerator()
    
    async def setup_user_schedules(self, user_id: str, preferences: Dict[str, Any]) -> None:
        """Set up quest reset schedules for a user"""
        
        timezone = preferences.get("timezone", "UTC")
        daily_time = preferences.get("daily_reset_time", "00:00:00")
        
        schedules = [
            {
                "user_id": user_id,
                "reset_type": "daily",
                "reset_time": daily_time,
                "timezone": timezone,
                "auto_generate_quests": True,
                "quest_generation_rules": {"count": 3, "include_stat_variety": True}
            },
            {
                "user_id": user_id,
                "reset_type": "weekly",
                "reset_time": "06:00:00",
                "timezone": timezone,
                "auto_generate_quests": True,
                "quest_generation_rules": {"count": 2, "focus_consistency": True}
            },
            {
                "user_id": user_id,
                "reset_type": "monthly",
                "reset_time": "08:00:00",
                "timezone": timezone,
                "auto_generate_quests": True,
                "quest_generation_rules": {"count": 1, "long_term_focus": True}
            }
        ]
        
        for schedule in schedules:
            # Calculate next reset
            next_reset = await self._calculate_next_reset(schedule)
            schedule["next_reset"] = next_reset.isoformat()
            
            # Upsert schedule
            supabase_admin.table("quest_reset_schedules").upsert(schedule).execute()
    
    async def check_and_process_resets(self) -> Dict[str, int]:
        """Check for pending resets and process them"""
        
        now = datetime.utcnow()
        
        # Get schedules that need processing
        pending_resets = supabase_admin.table("quest_reset_schedules") \
            .select("*") \
            .lte("next_reset", now.isoformat()) \
            .eq("is_active", True) \
            .execute()
        
        results = {"processed": 0, "generated_quests": 0}
        
        for schedule in pending_resets.data:
            await self._process_reset(schedule)
            results["processed"] += 1
            
            if schedule["auto_generate_quests"]:
                quest_count = await self._auto_generate_quests(schedule)
                results["generated_quests"] += quest_count
        
        return results
    
    async def _calculate_next_reset(self, schedule: Dict[str, Any]) -> datetime:
        """Calculate next reset time for a schedule"""
        
        user_tz = pytz.timezone(schedule["timezone"])
        now = datetime.now(user_tz)
        reset_time = time.fromisoformat(schedule["reset_time"])
        
        if schedule["reset_type"] == "daily":
            next_reset = now.replace(hour=reset_time.hour, minute=reset_time.minute, second=reset_time.second, microsecond=0)
            if next_reset <= now:
                next_reset += timedelta(days=1)
        
        elif schedule["reset_type"] == "weekly":
            # Reset on Monday
            days_until_monday = (7 - now.weekday()) % 7
            if days_until_monday == 0:
                days_until_monday = 7
            next_reset = now + timedelta(days=days_until_monday)
            next_reset = next_reset.replace(hour=reset_time.hour, minute=reset_time.minute, second=reset_time.second, microsecond=0)
        
        elif schedule["reset_type"] == "monthly":
            # Reset on first day of next month
            if now.month == 12:
                next_reset = now.replace(year=now.year + 1, month=1, day=1)
            else:
                next_reset = now.replace(month=now.month + 1, day=1)
            next_reset = next_reset.replace(hour=reset_time.hour, minute=reset_time.minute, second=reset_time.second, microsecond=0)
        
        else:  # yearly
            next_reset = now.replace(year=now.year + 1, month=1, day=1, hour=reset_time.hour, minute=reset_time.minute, second=reset_time.second, microsecond=0)
        
        return next_reset.astimezone(pytz.UTC)
    
    async def _process_reset(self, schedule: Dict[str, Any]) -> None:
        """Process a single reset"""
        
        # Calculate next reset time
        next_reset = await self._calculate_next_reset(schedule)
        
        # Update schedule
        supabase_admin.table("quest_reset_schedules") \
            .update({
                "last_reset": datetime.utcnow().isoformat(),
                "next_reset": next_reset.isoformat()
            }) \
            .eq("id", schedule["id"]) \
            .execute()
        
        # Log reset event
        supabase_admin.table("shadow_log") \
            .insert({
                "user_id": schedule["user_id"],
                "event_type": "quest_reset",
                "payload": {
                    "reset_type": schedule["reset_type"],
                    "reset_time": datetime.utcnow().isoformat()
                }
            }) \
            .execute()
    
    async def _auto_generate_quests(self, schedule: Dict[str, Any]) -> int:
        """Auto-generate quests for a reset"""
        
        user_id = schedule["user_id"]
        reset_type = schedule["reset_type"]
        rules = schedule.get("quest_generation_rules", {})
        
        quest_count = rules.get("count", 1)
        
        # Generate quests
        generated_quests = await self.quest_generator.generate_personalized_quests(
            user_id=user_id,
            quest_type=reset_type,
            count=quest_count,
            force_regenerate=True
        )
        
        return len(generated_quests)


# Export main classes
__all__ = ["AdvancedQuestGenerator", "QuestScheduleManager", "QuestGenerationContext"]
