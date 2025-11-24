from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
import random
from app.core.supabase import supabase_admin

try:
    from openai import OpenAI
    OPENAI_AVAILABLE = True
except ImportError:
    OPENAI_AVAILABLE = False

try:
    import google.generativeai as genai
    GEMINI_AVAILABLE = True
except ImportError:
    GEMINI_AVAILABLE = False

class QuestGeneratorService:
    def __init__(self, openai_key: Optional[str] = None, gemini_key: Optional[str] = None):
        self.openai_client = None
        self.gemini_model = None
        
        if OPENAI_AVAILABLE and openai_key:
            self.openai_client = OpenAI(api_key=openai_key)
        
        if GEMINI_AVAILABLE and gemini_key:
            genai.configure(api_key=gemini_key)
            self.gemini_model = genai.GenerativeModel('gemini-pro')
    
    async def get_user_performance(self, user_id: str) -> Dict[str, Any]:
        window_start = datetime.utcnow() - timedelta(days=7)
        
        logs = supabase_admin.table("task_logs") \
            .select("*") \
            .eq("user_id", user_id) \
            .gte("complete_time", window_start.isoformat()) \
            .execute()
        
        if not logs.data:
            return {"success_rate": 0.5, "avg_difficulty": 1, "total_completed": 0}
        
        completed = len([log for log in logs.data if log.get("completion_timing") == "on_time"])
        total = len(logs.data)
        success_rate = completed / total if total > 0 else 0.5
        
        return {
            "success_rate": success_rate,
            "total_completed": total,
            "avg_difficulty": 2
        }
    
    async def get_difficulty_adjustment(self, user_id: str) -> int:
        performance = await self.get_user_performance(user_id)
        config = await self._get_config()
        
        success_rate = performance["success_rate"]
        low_threshold = config.get("success_rate_low", 0.5)
        high_threshold = config.get("success_rate_high", 0.85)
        
        if success_rate < low_threshold:
            return -1
        elif success_rate > high_threshold:
            return 1
        return 0
    
    async def generate_daily_quests(self, user_id: str, behavior_answers: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        difficulty_adj = await self.get_difficulty_adjustment(user_id)
        base_difficulty = max(1, min(5, 2 + difficulty_adj))
        
        config = await self._get_config()
        daily_limit = config.get("daily_limit", 8)
        
        if self.openai_client or self.gemini_model:
            return await self._generate_ai_quests(user_id, base_difficulty, daily_limit, behavior_answers)
        else:
            return await self._generate_template_quests(user_id, base_difficulty, daily_limit)
    
    async def _generate_ai_quests(self, user_id: str, difficulty: int, count: int, behavior_answers: Optional[Dict[str, Any]]) -> List[Dict[str, Any]]:
        stats = supabase_admin.table("stats").select("*").eq("user_id", user_id).execute()
        user_stats = stats.data[0] if stats.data else {}
        
        prompt = f"""Generate {count} personalized daily quests for a user with the following profile:
- Level: {user_stats.get('level', 1)}
- Phase: {user_stats.get('phase', 'infant')}
- Stats: Strength={user_stats.get('strength', 0)}, Discipline={user_stats.get('discipline', 0)}, Intelligence={user_stats.get('intelligence', 0)}
- Target difficulty: {difficulty}/5

"""
        
        if behavior_answers:
            prompt += f"Recent behavior: {behavior_answers}\n"
        
        prompt += """
Generate quests in JSON format with fields: title, description, target_duration_sec, reward_points, difficulty, stat_target.
Focus on realistic, achievable tasks that build habits. Mix different stat targets."""
        
        try:
            if self.openai_client:
                response = self.openai_client.chat.completions.create(
                    model="gpt-3.5-turbo",
                    messages=[{"role": "user", "content": prompt}],
                    temperature=0.8
                )
                return self._parse_ai_response(response.choices[0].message.content)
            elif self.gemini_model:
                response = self.gemini_model.generate_content(prompt)
                return self._parse_ai_response(response.text)
        except Exception as e:
            print(f"AI generation failed: {e}")
            return await self._generate_template_quests(user_id, difficulty, count)
    
    def _parse_ai_response(self, response_text: str) -> List[Dict[str, Any]]:
        import json
        try:
            start = response_text.find('[')
            end = response_text.rfind(']') + 1
            if start != -1 and end > start:
                quests = json.loads(response_text[start:end])
                return quests
        except:
            pass
        return []
    
    async def _generate_template_quests(self, user_id: str, difficulty: int, count: int) -> List[Dict[str, Any]]:
        templates = supabase_admin.table("quest_templates") \
            .select("*") \
            .eq("active", True) \
            .execute()
        
        if not templates.data:
            return self._get_fallback_quests(count)
        
        filtered = [t for t in templates.data if abs(t["difficulty"] - difficulty) <= 1]
        if not filtered:
            filtered = templates.data
        
        selected = random.sample(filtered, min(count, len(filtered)))
        
        quests = []
        for template in selected:
            quests.append({
                "title": template["title"],
                "description": template["description"],
                "target_duration_sec": template["target_duration_sec"],
                "reward_points": template["reward_points"],
                "difficulty": template["difficulty"],
                "stat_target": template["stat_target"]
            })
        
        return quests
    
    def _get_fallback_quests(self, count: int) -> List[Dict[str, Any]]:
        fallback = [
            {"title": "Morning Exercise", "description": "Complete 20 minutes of exercise", "target_duration_sec": 1200, "reward_points": 15, "difficulty": 2, "stat_target": "strength"},
            {"title": "Study Session", "description": "Focus study for 45 minutes", "target_duration_sec": 2700, "reward_points": 18, "difficulty": 3, "stat_target": "intelligence"},
            {"title": "Meditation", "description": "Meditate for 10 minutes", "target_duration_sec": 600, "reward_points": 10, "difficulty": 1, "stat_target": "focus"},
            {"title": "Skill Practice", "description": "Practice a skill for 30 minutes", "target_duration_sec": 1800, "reward_points": 15, "difficulty": 2, "stat_target": "skill"},
        ]
        return random.sample(fallback, min(count, len(fallback)))
    
    async def _get_config(self) -> Dict[str, Any]:
        result = supabase_admin.table("config").select("*").eq("key", "quest_generation").execute()
        if result.data:
            return result.data[0]["value"]
        return {"daily_limit": 8, "adaptive_window": 7, "success_rate_low": 0.5, "success_rate_high": 0.85}
