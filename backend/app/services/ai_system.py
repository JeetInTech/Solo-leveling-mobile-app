"""
Advanced AI System for Solo Leveling App
Implements behavioral pattern recognition, success prediction, and adaptive difficulty
"""

import json
import asyncio
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional, Tuple
from dataclasses import dataclass
from sklearn.ensemble import RandomForestClassifier, GradientBoostingRegressor
from sklearn.preprocessing import StandardScaler
import joblib
import openai
import google.generativeai as genai
from app.core.config import settings
from app.core.supabase import supabase_admin

@dataclass
class UserBehaviorProfile:
    user_id: str
    preferred_difficulty: float
    optimal_quest_times: List[int]  # Hours of day
    motivation_triggers: List[str]
    completion_patterns: Dict[str, float]
    stress_indicators: Dict[str, Any]
    energy_levels: Dict[str, float]
    personality_traits: Dict[str, float]
    last_updated: datetime

class AIPersonalityEngine:
    """Creates a unique AI personality for each user based on Solo Leveling lore"""
    
    def __init__(self):
        self.personality_templates = {
            "shadow_monarch": {
                "tone": "authoritative_but_caring",
                "speech_patterns": ["Rise, Shadow.", "Your power grows.", "The system acknowledges your effort."],
                "motivation_style": "challenging_but_supportive"
            },
            "system_voice": {
                "tone": "mysterious_helpful",
                "speech_patterns": ["[QUEST AVAILABLE]", "[LEVEL UP DETECTED]", "[ANALYZING PLAYER DATA...]"],
                "motivation_style": "systematic_encouraging"
            },
            "mentor_igris": {
                "tone": "loyal_companion",
                "speech_patterns": ["My lord grows stronger", "Together we advance", "Your dedication honors us"],
                "motivation_style": "loyal_supportive"
            }
        }
    
    async def create_user_personality(self, user_id: str, user_preferences: Dict[str, Any]) -> Dict[str, Any]:
        """Create a unique AI personality based on user preferences and behavior"""
        
        # Analyze user's quest completion patterns to determine personality fit
        user_stats = await self._get_user_behavior_data(user_id)
        
        # Determine best personality match
        personality_type = await self._determine_personality_type(user_preferences, user_stats)
        base_personality = self.personality_templates[personality_type]
        
        # Customize the personality
        customized_personality = {
            **base_personality,
            "user_specific_phrases": await self._generate_custom_phrases(user_id, personality_type),
            "adaptation_level": 0.0,
            "relationship_depth": "new_acquaintance"
        }
        
        # Store in database
        await self._store_personality_profile(user_id, customized_personality)
        
        return customized_personality
    
    async def _get_user_behavior_data(self, user_id: str) -> Dict[str, Any]:
        """Gather user behavior data for personality matching"""
        
        # Get quest completion patterns
        quests_result = supabase_admin.table("task_logs") \
            .select("*") \
            .eq("user_id", user_id) \
            .order("complete_time", desc=True) \
            .limit(100) \
            .execute()
        
        # Get user preferences
        user_result = supabase_admin.table("users") \
            .select("*") \
            .eq("id", user_id) \
            .execute()
        
        return {
            "quest_history": quests_result.data,
            "user_profile": user_result.data[0] if user_result.data else {}
        }
    
    async def _determine_personality_type(self, preferences: Dict[str, Any], behavior_data: Dict[str, Any]) -> str:
        """AI-driven personality type selection"""
        
        # Simple logic for now, can be enhanced with ML
        motivation_style = preferences.get("preferred_motivation", "balanced")
        
        if motivation_style == "challenging":
            return "shadow_monarch"
        elif motivation_style == "systematic":
            return "system_voice"
        else:
            return "mentor_igris"
    
    async def _generate_custom_phrases(self, user_id: str, personality_type: str) -> List[str]:
        """Generate personalized phrases using AI"""
        
        if not settings.OPENAI_API_KEY:
            return ["Your journey continues, hunter."]
        
        try:
            openai.api_key = settings.OPENAI_API_KEY
            
            prompt = f"""
            Create 10 unique motivational phrases for a {personality_type} AI companion in a Solo Leveling themed app.
            
            The phrases should be:
            - Motivating and encouraging
            - True to the {personality_type} character
            - Suitable for celebrating achievements or encouraging during challenges
            - Include Solo Leveling terminology when appropriate
            
            Return as a JSON array of strings.
            """
            
            response = await openai.ChatCompletion.acreate(
                model="gpt-3.5-turbo",
                messages=[{"role": "user", "content": prompt}],
                max_tokens=500
            )
            
            phrases = json.loads(response.choices[0].message.content)
            return phrases
            
        except Exception as e:
            print(f"Error generating custom phrases: {e}")
            return ["Your journey continues, hunter.", "Every step makes you stronger.", "The shadows grow with your power."]
    
    async def _store_personality_profile(self, user_id: str, personality: Dict[str, Any]) -> None:
        """Store personality profile in database"""
        
        supabase_admin.table("ai_personality_profiles").upsert({
            "user_id": user_id,
            "personality_type": personality.get("tone"),
            "personality_data": personality,
            "created_at": datetime.utcnow().isoformat(),
            "last_updated": datetime.utcnow().isoformat()
        }).execute()

class BehavioralPatternRecognition:
    """Advanced ML system for understanding user behavior patterns"""
    
    def __init__(self):
        self.completion_predictor = None
        self.timing_predictor = None
        self.difficulty_predictor = None
        self.scaler = StandardScaler()
    
    async def analyze_user_patterns(self, user_id: str) -> UserBehaviorProfile:
        """Analyze user behavior patterns using ML"""
        
        # Gather comprehensive user data
        behavior_data = await self._collect_behavior_data(user_id)
        
        # Train predictive models
        await self._train_prediction_models(user_id, behavior_data)
        
        # Generate insights
        profile = await self._generate_behavior_profile(user_id, behavior_data)
        
        return profile
    
    async def _collect_behavior_data(self, user_id: str) -> Dict[str, Any]:
        """Collect comprehensive behavioral data"""
        
        # Task completion history
        tasks_result = supabase_admin.table("task_logs") \
            .select("*") \
            .eq("user_id", user_id) \
            .order("complete_time", desc=True) \
            .execute()
        
        # Quest interaction patterns
        quests_result = supabase_admin.table("quests") \
            .select("*") \
            .eq("user_id", user_id) \
            .order("created_at", desc=True) \
            .execute()
        
        # User activity patterns
        activity_result = supabase_admin.table("shadow_log") \
            .select("*") \
            .eq("user_id", user_id) \
            .order("timestamp", desc=True) \
            .limit(1000) \
            .execute()
        
        return {
            "task_completions": tasks_result.data,
            "quest_interactions": quests_result.data,
            "activity_log": activity_result.data
        }
    
    async def _train_prediction_models(self, user_id: str, data: Dict[str, Any]) -> None:
        """Train ML models for behavior prediction"""
        
        if len(data["task_completions"]) < 10:
            return  # Need more data
        
        # Prepare training data
        features, labels = await self._prepare_training_data(data)
        
        if len(features) < 5:
            return
        
        # Train completion predictor
        self.completion_predictor = RandomForestClassifier(n_estimators=50)
        self.completion_predictor.fit(features, labels["completion"])
        
        # Train timing predictor
        self.timing_predictor = GradientBoostingRegressor(n_estimators=50)
        self.timing_predictor.fit(features, labels["optimal_time"])
        
        # Save models
        await self._save_models(user_id)
    
    async def _prepare_training_data(self, data: Dict[str, Any]) -> Tuple[List[List[float]], Dict[str, List]]:
        """Prepare data for ML training"""
        
        features = []
        labels = {"completion": [], "optimal_time": []}
        
        for task in data["task_completions"]:
            # Extract features
            completion_time = datetime.fromisoformat(task["complete_time"])
            hour_of_day = completion_time.hour
            day_of_week = completion_time.weekday()
            points_awarded = task["points_awarded"]
            
            # Simple feature vector
            feature_vector = [
                hour_of_day,
                day_of_week,
                points_awarded,
                len(data["task_completions"])  # Total experience
            ]
            
            features.append(feature_vector)
            labels["completion"].append(1)  # Completed (1) or not (0)
            labels["optimal_time"].append(hour_of_day)
        
        return features, labels
    
    async def _generate_behavior_profile(self, user_id: str, data: Dict[str, Any]) -> UserBehaviorProfile:
        """Generate comprehensive behavior profile"""
        
        # Analyze completion times
        completion_times = [
            datetime.fromisoformat(task["complete_time"]).hour 
            for task in data["task_completions"]
        ]
        
        # Find optimal times (most frequent completion hours)
        time_counts = {}
        for hour in completion_times:
            time_counts[hour] = time_counts.get(hour, 0) + 1
        
        optimal_times = sorted(time_counts.keys(), key=lambda x: time_counts[x], reverse=True)[:3]
        
        # Analyze difficulty preferences
        difficulties = [task.get("difficulty", 1) for task in data["quest_interactions"]]
        preferred_difficulty = np.mean(difficulties) if difficulties else 1.0
        
        # Generate motivation triggers
        motivation_triggers = await self._identify_motivation_triggers(data)
        
        profile = UserBehaviorProfile(
            user_id=user_id,
            preferred_difficulty=preferred_difficulty,
            optimal_quest_times=optimal_times,
            motivation_triggers=motivation_triggers,
            completion_patterns={
                "average_completion_time": np.mean([task["points_awarded"] for task in data["task_completions"]]) if data["task_completions"] else 0,
                "consistency_score": self._calculate_consistency(data["task_completions"])
            },
            stress_indicators={},
            energy_levels={},
            personality_traits={},
            last_updated=datetime.utcnow()
        )
        
        # Store profile
        await self._store_behavior_profile(profile)
        
        return profile
    
    async def _identify_motivation_triggers(self, data: Dict[str, Any]) -> List[str]:
        """Identify what motivates the user most"""
        
        triggers = []
        
        # Analyze quest types that get completed most
        completed_quests = [q for q in data["quest_interactions"] if q["status"] == "completed"]
        
        if completed_quests:
            # Group by stat target
            stat_counts = {}
            for quest in completed_quests:
                stat = quest.get("stat_target", "general")
                stat_counts[stat] = stat_counts.get(stat, 0) + 1
            
            # Most preferred stat becomes a trigger
            if stat_counts:
                top_stat = max(stat_counts.keys(), key=lambda x: stat_counts[x])
                triggers.append(f"stat_focus_{top_stat}")
        
        # Add default triggers
        triggers.extend(["achievement_unlocked", "level_progress", "streak_bonus"])
        
        return triggers
    
    def _calculate_consistency(self, completions: List[Dict[str, Any]]) -> float:
        """Calculate user's consistency score"""
        
        if len(completions) < 2:
            return 0.0
        
        # Calculate days between completions
        dates = [datetime.fromisoformat(c["complete_time"]).date() for c in completions]
        dates.sort()
        
        gaps = []
        for i in range(1, len(dates)):
            gap = (dates[i] - dates[i-1]).days
            gaps.append(gap)
        
        if not gaps:
            return 0.0
        
        # Lower variance = higher consistency
        variance = np.var(gaps)
        consistency = max(0, 1 - (variance / 10))  # Normalize
        
        return min(1.0, consistency)
    
    async def _save_models(self, user_id: str) -> None:
        """Save trained ML models"""
        
        # In production, save to cloud storage
        # For now, store in database as serialized data
        pass
    
    async def _store_behavior_profile(self, profile: UserBehaviorProfile) -> None:
        """Store behavior profile in database"""
        
        supabase_admin.table("user_behavior_profiles").upsert({
            "user_id": profile.user_id,
            "preferred_difficulty": profile.preferred_difficulty,
            "optimal_quest_times": profile.optimal_quest_times,
            "motivation_triggers": profile.motivation_triggers,
            "completion_patterns": profile.completion_patterns,
            "stress_indicators": profile.stress_indicators,
            "energy_levels": profile.energy_levels,
            "personality_traits": profile.personality_traits,
            "last_updated": profile.last_updated.isoformat()
        }).execute()

class SuccessPredictionEngine:
    """Predicts user success likelihood for quests"""
    
    async def predict_quest_success(self, user_id: str, quest_data: Dict[str, Any]) -> Dict[str, Any]:
        """Predict likelihood of quest completion"""
        
        # Get user behavior profile
        profile_result = supabase_admin.table("user_behavior_profiles") \
            .select("*") \
            .eq("user_id", user_id) \
            .execute()
        
        if not profile_result.data:
            return {"success_probability": 0.5, "confidence": "low", "recommendations": []}
        
        profile = profile_result.data[0]
        
        # Calculate success probability
        success_factors = await self._analyze_success_factors(user_id, quest_data, profile)
        probability = self._calculate_success_probability(success_factors)
        
        # Generate recommendations
        recommendations = await self._generate_recommendations(success_factors, quest_data)
        
        return {
            "success_probability": probability,
            "confidence": "high" if len(success_factors) > 5 else "medium",
            "recommendations": recommendations,
            "optimal_timing": await self._suggest_optimal_timing(profile, quest_data),
            "difficulty_adjustment": await self._suggest_difficulty_adjustment(probability, quest_data)
        }
    
    async def _analyze_success_factors(self, user_id: str, quest_data: Dict[str, Any], profile: Dict[str, Any]) -> Dict[str, float]:
        """Analyze factors that influence success"""
        
        factors = {}
        
        # Time factor
        current_hour = datetime.now().hour
        optimal_times = profile.get("optimal_quest_times", [])
        if current_hour in optimal_times:
            factors["timing"] = 0.8
        else:
            # Calculate distance from optimal times
            distances = [abs(current_hour - t) for t in optimal_times]
            min_distance = min(distances) if distances else 12
            factors["timing"] = max(0.2, 1 - (min_distance / 12))
        
        # Difficulty factor
        quest_difficulty = quest_data.get("difficulty", 1)
        preferred_difficulty = profile.get("preferred_difficulty", 1)
        difficulty_match = 1 - abs(quest_difficulty - preferred_difficulty) / 5
        factors["difficulty_match"] = max(0.1, difficulty_match)
        
        # Motivation factor
        stat_target = quest_data.get("stat_target")
        motivation_triggers = profile.get("motivation_triggers", [])
        if f"stat_focus_{stat_target}" in motivation_triggers:
            factors["motivation"] = 0.9
        else:
            factors["motivation"] = 0.6
        
        # Consistency factor
        consistency_score = profile.get("completion_patterns", {}).get("consistency_score", 0.5)
        factors["consistency"] = consistency_score
        
        # Recent performance factor
        recent_performance = await self._get_recent_performance(user_id)
        factors["recent_performance"] = recent_performance
        
        return factors
    
    async def _get_recent_performance(self, user_id: str) -> float:
        """Get user's recent performance score"""
        
        # Get last 10 completed tasks
        recent_tasks = supabase_admin.table("task_logs") \
            .select("*") \
            .eq("user_id", user_id) \
            .order("complete_time", desc=True) \
            .limit(10) \
            .execute()
        
        if not recent_tasks.data:
            return 0.5
        
        # Calculate average completion timing
        on_time_count = sum(1 for task in recent_tasks.data if task.get("completion_timing") == "on_time")
        performance_score = on_time_count / len(recent_tasks.data)
        
        return performance_score
    
    def _calculate_success_probability(self, factors: Dict[str, float]) -> float:
        """Calculate overall success probability"""
        
        weights = {
            "timing": 0.25,
            "difficulty_match": 0.20,
            "motivation": 0.20,
            "consistency": 0.20,
            "recent_performance": 0.15
        }
        
        probability = sum(factors.get(factor, 0.5) * weight for factor, weight in weights.items())
        return min(1.0, max(0.1, probability))
    
    async def _generate_recommendations(self, factors: Dict[str, float], quest_data: Dict[str, Any]) -> List[str]:
        """Generate actionable recommendations"""
        
        recommendations = []
        
        if factors.get("timing", 0.5) < 0.6:
            recommendations.append("Consider completing this quest during your optimal hours for better focus")
        
        if factors.get("difficulty_match", 0.5) < 0.5:
            if quest_data.get("difficulty", 1) > 3:
                recommendations.append("This quest might be challenging - break it into smaller steps")
            else:
                recommendations.append("You might find this quest easy - consider increasing the challenge")
        
        if factors.get("motivation", 0.5) < 0.7:
            recommendations.append("Try connecting this quest to your personal goals for better motivation")
        
        if factors.get("recent_performance", 0.5) < 0.6:
            recommendations.append("Take a moment to recharge - your recent performance suggests you might need rest")
        
        return recommendations
    
    async def _suggest_optimal_timing(self, profile: Dict[str, Any], quest_data: Dict[str, Any]) -> Dict[str, Any]:
        """Suggest optimal timing for quest completion"""
        
        optimal_times = profile.get("optimal_quest_times", [9, 14, 19])
        current_hour = datetime.now().hour
        
        # Find next optimal time
        future_times = [t for t in optimal_times if t > current_hour]
        if not future_times:
            next_optimal = optimal_times[0] + 24  # Next day
        else:
            next_optimal = future_times[0]
        
        return {
            "suggested_hour": next_optimal % 24,
            "confidence": "high" if len(optimal_times) > 1 else "medium",
            "reasoning": f"Based on your completion patterns, you're most successful around {optimal_times[0]:02d}:00"
        }
    
    async def _suggest_difficulty_adjustment(self, success_probability: float, quest_data: Dict[str, Any]) -> Dict[str, Any]:
        """Suggest difficulty adjustments"""
        
        current_difficulty = quest_data.get("difficulty", 1)
        
        if success_probability < 0.4:
            suggested_difficulty = max(1, current_difficulty - 1)
            reasoning = "Reducing difficulty to maintain motivation"
        elif success_probability > 0.8:
            suggested_difficulty = min(5, current_difficulty + 1)
            reasoning = "Increasing difficulty to maximize growth"
        else:
            suggested_difficulty = current_difficulty
            reasoning = "Current difficulty is optimal"
        
        return {
            "suggested_difficulty": suggested_difficulty,
            "current_difficulty": current_difficulty,
            "reasoning": reasoning,
            "adjustment_needed": suggested_difficulty != current_difficulty
        }

class AdaptiveDifficultyEngine:
    """Dynamically adjusts quest difficulty based on user state"""
    
    async def adjust_quest_difficulty(self, user_id: str, base_quest: Dict[str, Any]) -> Dict[str, Any]:
        """Adjust quest difficulty based on current user state"""
        
        # Get current user state
        user_state = await self._assess_user_state(user_id)
        
        # Calculate difficulty adjustment
        adjustment = await self._calculate_difficulty_adjustment(user_state)
        
        # Apply adjustment to quest
        adjusted_quest = await self._apply_adjustment(base_quest, adjustment)
        
        return {
            "original_quest": base_quest,
            "adjusted_quest": adjusted_quest,
            "adjustment_reasoning": adjustment["reasoning"],
            "user_state_summary": user_state
        }
    
    async def _assess_user_state(self, user_id: str) -> Dict[str, Any]:
        """Assess current user state for difficulty adjustment"""
        
        # Get recent activity
        recent_activity = supabase_admin.table("shadow_log") \
            .select("*") \
            .eq("user_id", user_id) \
            .gte("timestamp", (datetime.utcnow() - timedelta(days=3)).isoformat()) \
            .order("timestamp", desc=True) \
            .execute()
        
        # Get recent task completions
        recent_tasks = supabase_admin.table("task_logs") \
            .select("*") \
            .eq("user_id", user_id) \
            .gte("complete_time", (datetime.utcnow() - timedelta(days=7)).isoformat()) \
            .order("complete_time", desc=True) \
            .execute()
        
        # Analyze state
        state = {
            "stress_level": await self._estimate_stress_level(recent_activity.data, recent_tasks.data),
            "energy_level": await self._estimate_energy_level(recent_tasks.data),
            "motivation_level": await self._estimate_motivation_level(recent_activity.data),
            "performance_trend": await self._analyze_performance_trend(recent_tasks.data),
            "last_activity": recent_activity.data[0]["timestamp"] if recent_activity.data else None
        }
        
        return state
    
    async def _estimate_stress_level(self, activity_data: List[Dict], task_data: List[Dict]) -> float:
        """Estimate user stress level (0.0 = relaxed, 1.0 = high stress)"""
        
        stress_indicators = 0
        
        # Check for failed quests
        failed_count = sum(1 for task in task_data if task.get("completion_timing") == "late")
        stress_indicators += min(0.3, failed_count / len(task_data)) if task_data else 0
        
        # Check for irregular activity patterns
        if len(activity_data) < 3:  # Low activity might indicate stress
            stress_indicators += 0.2
        
        # Check for rapid successive activities (might indicate rushed behavior)
        if len(activity_data) > 1:
            timestamps = [datetime.fromisoformat(a["timestamp"]) for a in activity_data[:5]]
            timestamps.sort()
            
            rapid_activities = 0
            for i in range(1, len(timestamps)):
                if (timestamps[i] - timestamps[i-1]).total_seconds() < 300:  # 5 minutes
                    rapid_activities += 1
            
            if rapid_activities > 2:
                stress_indicators += 0.2
        
        return min(1.0, stress_indicators)
    
    async def _estimate_energy_level(self, task_data: List[Dict]) -> float:
        """Estimate user energy level (0.0 = exhausted, 1.0 = high energy)"""
        
        if not task_data:
            return 0.5  # Neutral
        
        # Recent completion rate
        recent_completions = len(task_data)
        days_span = 7
        completion_rate = recent_completions / days_span
        
        # Normalize to energy scale
        energy = min(1.0, completion_rate / 2)  # Assuming 2 tasks/day = high energy
        
        # Check for declining pattern
        if len(task_data) > 3:
            recent_half = task_data[:len(task_data)//2]
            older_half = task_data[len(task_data)//2:]
            
            if len(recent_half) < len(older_half):
                energy *= 0.8  # Declining activity suggests lower energy
        
        return max(0.1, energy)
    
    async def _estimate_motivation_level(self, activity_data: List[Dict]) -> float:
        """Estimate user motivation level"""
        
        if not activity_data:
            return 0.5
        
        # Check for positive events
        positive_events = ["level_up", "achievement_earned", "streak_milestone"]
        negative_events = ["quest_failed", "streak_broken"]
        
        positive_count = sum(1 for event in activity_data if event["event_type"] in positive_events)
        negative_count = sum(1 for event in activity_data if event["event_type"] in negative_events)
        
        if positive_count + negative_count == 0:
            return 0.5
        
        motivation = positive_count / (positive_count + negative_count)
        return max(0.1, min(1.0, motivation))
    
    async def _analyze_performance_trend(self, task_data: List[Dict]) -> str:
        """Analyze if performance is improving, stable, or declining"""
        
        if len(task_data) < 3:
            return "insufficient_data"
        
        # Calculate performance scores for recent vs older tasks
        half_point = len(task_data) // 2
        recent_tasks = task_data[:half_point]
        older_tasks = task_data[half_point:]
        
        recent_score = sum(1 for task in recent_tasks if task.get("completion_timing") == "on_time") / len(recent_tasks)
        older_score = sum(1 for task in older_tasks if task.get("completion_timing") == "on_time") / len(older_tasks)
        
        if recent_score > older_score + 0.1:
            return "improving"
        elif recent_score < older_score - 0.1:
            return "declining"
        else:
            return "stable"
    
    async def _calculate_difficulty_adjustment(self, user_state: Dict[str, Any]) -> Dict[str, Any]:
        """Calculate how to adjust difficulty based on user state"""
        
        base_adjustment = 0
        reasoning_parts = []
        
        # Stress level adjustment
        stress_level = user_state["stress_level"]
        if stress_level > 0.7:
            base_adjustment -= 1
            reasoning_parts.append("high stress detected")
        elif stress_level < 0.3:
            base_adjustment += 0.5
            reasoning_parts.append("low stress allows for challenge")
        
        # Energy level adjustment
        energy_level = user_state["energy_level"]
        if energy_level < 0.4:
            base_adjustment -= 0.5
            reasoning_parts.append("low energy suggests easier tasks")
        elif energy_level > 0.8:
            base_adjustment += 0.5
            reasoning_parts.append("high energy enables harder challenges")
        
        # Performance trend adjustment
        trend = user_state["performance_trend"]
        if trend == "declining":
            base_adjustment -= 0.5
            reasoning_parts.append("declining performance needs support")
        elif trend == "improving":
            base_adjustment += 0.5
            reasoning_parts.append("improving performance can handle more challenge")
        
        # Motivation adjustment
        motivation = user_state["motivation_level"]
        if motivation < 0.4:
            base_adjustment -= 0.5
            reasoning_parts.append("low motivation needs encouragement")
        
        return {
            "difficulty_change": max(-2, min(2, base_adjustment)),
            "reasoning": ", ".join(reasoning_parts) if reasoning_parts else "maintaining current difficulty"
        }
    
    async def _apply_adjustment(self, base_quest: Dict[str, Any], adjustment: Dict[str, Any]) -> Dict[str, Any]:
        """Apply difficulty adjustment to quest"""
        
        adjusted_quest = base_quest.copy()
        difficulty_change = adjustment["difficulty_change"]
        
        # Adjust difficulty
        current_difficulty = base_quest.get("difficulty", 1)
        new_difficulty = max(1, min(5, current_difficulty + difficulty_change))
        adjusted_quest["difficulty"] = new_difficulty
        
        # Adjust reward points based on difficulty
        base_points = base_quest.get("reward_points", 10)
        difficulty_multiplier = new_difficulty / current_difficulty if current_difficulty > 0 else 1
        adjusted_quest["reward_points"] = int(base_points * difficulty_multiplier)
        
        # Adjust target duration if applicable
        if "target_duration_sec" in base_quest and difficulty_change != 0:
            base_duration = base_quest["target_duration_sec"]
            if difficulty_change > 0:  # Harder
                adjusted_quest["target_duration_sec"] = int(base_duration * 1.2)
            else:  # Easier
                adjusted_quest["target_duration_sec"] = int(base_duration * 0.8)
        
        # Add explanation to metadata
        if "metadata" not in adjusted_quest:
            adjusted_quest["metadata"] = {}
        
        adjusted_quest["metadata"]["ai_adjustment"] = {
            "original_difficulty": current_difficulty,
            "adjusted_difficulty": new_difficulty,
            "reasoning": adjustment["reasoning"],
            "adjustment_timestamp": datetime.utcnow().isoformat()
        }
        
        return adjusted_quest

# Main AI System Coordinator
class AISystemCoordinator:
    """Coordinates all AI systems for seamless integration"""
    
    def __init__(self):
        self.personality_engine = AIPersonalityEngine()
        self.pattern_recognition = BehavioralPatternRecognition()
        self.success_predictor = SuccessPredictionEngine()
        self.difficulty_engine = AdaptiveDifficultyEngine()
    
    async def initialize_user_ai(self, user_id: str, user_preferences: Dict[str, Any]) -> Dict[str, Any]:
        """Initialize complete AI system for a new user"""
        
        # Create AI personality
        personality = await self.personality_engine.create_user_personality(user_id, user_preferences)
        
        # Initialize behavior tracking
        if await self._has_sufficient_data(user_id):
            behavior_profile = await self.pattern_recognition.analyze_user_patterns(user_id)
        else:
            behavior_profile = None
        
        return {
            "personality_created": True,
            "personality_type": personality.get("tone"),
            "behavior_analysis_ready": behavior_profile is not None,
            "ai_status": "initialized",
            "next_analysis_date": (datetime.utcnow() + timedelta(days=7)).isoformat()
        }
    
    async def get_ai_quest_recommendation(self, user_id: str, potential_quests: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Get AI recommendation for which quest to complete next"""
        
        recommendations = []
        
        for quest in potential_quests:
            # Get success prediction
            prediction = await self.success_predictor.predict_quest_success(user_id, quest)
            
            # Apply adaptive difficulty
            adjustment = await self.difficulty_engine.adjust_quest_difficulty(user_id, quest)
            
            recommendations.append({
                "quest": adjustment["adjusted_quest"],
                "success_probability": prediction["success_probability"],
                "ai_recommendations": prediction["recommendations"],
                "difficulty_reasoning": adjustment["adjustment_reasoning"]
            })
        
        # Sort by success probability
        recommendations.sort(key=lambda x: x["success_probability"], reverse=True)
        
        return {
            "recommended_quest": recommendations[0] if recommendations else None,
            "all_recommendations": recommendations,
            "ai_confidence": "high" if len(potential_quests) >= 3 else "medium"
        }
    
    async def _has_sufficient_data(self, user_id: str) -> bool:
        """Check if user has sufficient data for ML analysis"""
        
        task_count = supabase_admin.table("task_logs") \
            .select("id", count="exact") \
            .eq("user_id", user_id) \
            .execute()
        
        return task_count.count and task_count.count >= 5

    async def get_behavior_insights(self, user_id: str) -> Dict[str, Any]:
        """Get comprehensive behavior insights for a user"""

        # Get behavior profile
        profile_result = supabase_admin.table("user_behavior_profiles") \
            .select("*") \
            .eq("user_id", user_id) \
            .execute()

        if not profile_result.data:
            # Return default insights if no profile exists
            return {
                "weak_stats": [],
                "optimal_difficulty": 2.0,
                "optimal_times": [9, 14, 19],
                "completion_rate": 0.5,
                "motivation_triggers": ["level_progress"],
                "recommendations": []
            }

        profile = profile_result.data[0]

        # Analyze weak stats from user's current stats
        stats_result = supabase_admin.table("stats").select("*").eq("user_id", user_id).execute()

        weak_stats = []
        if stats_result.data:
            stats = stats_result.data[0]
            stat_values = {
                "strength": stats.get("strength", 0),
                "discipline": stats.get("discipline", 0),
                "intelligence": stats.get("intelligence", 0),
                "vitality": stats.get("vitality", 0),
                "focus": stats.get("focus", 0),
                "skill": stats.get("skill", 0)
            }
            avg_stat = sum(stat_values.values()) / len(stat_values)
            weak_stats = [stat for stat, value in stat_values.items() if value < avg_stat * 0.8]

        # Generate recommendations
        recommendations = []
        if weak_stats:
            recommendations.append(f"Focus on improving {', '.join(weak_stats[:2])}")

        completion_rate = profile.get("completion_patterns", {}).get("consistency_score", 0.5)
        if completion_rate < 0.6:
            recommendations.append("Try shorter quests to build consistency")

        return {
            "weak_stats": weak_stats,
            "optimal_difficulty": profile.get("preferred_difficulty", 2.0),
            "optimal_times": profile.get("optimal_quest_times", [9, 14, 19]),
            "completion_rate": completion_rate,
            "motivation_triggers": profile.get("motivation_triggers", ["level_progress"]),
            "recommendations": recommendations
        }
