"""
Voice Assistant and Shadow Mascot System
Implements AI-powered voice interactions and companion management
"""

import json
import asyncio
import random
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional, Tuple
from dataclasses import dataclass
from app.core.supabase import supabase_admin
from app.core.config import settings

class VoiceAssistant:
    """AI-powered voice assistant with personality adaptation"""
    
    def __init__(self):
        # Voice command patterns for intent detection
        self.command_patterns = {
            "status": ["status", "stats", "level", "progress", "how am i", "where am i"],
            "quests": ["quest", "mission", "task", "challenge", "what should i do", "next"],
            "motivation": ["motivate", "encourage", "inspire", "pump me up", "need boost"],
            "help": ["help", "what can you do", "commands", "assist"],
            "mascot": ["shadow", "companion", "igris", "iron", "beru", "mascot"],
            "achievements": ["achievement", "badge", "unlock", "reward", "earned"]
        }
        
        # Personality-based response templates
        self.personality_responses = {
            "shadow_monarch": {
                "status": "Your current power level is {level}. Phase: {phase}. Progress: {progress}%. Continue your ascension to absolute authority.",
                "quest": "You have {count} pending challenges awaiting your attention. These trials will forge your supremacy.",
                "greeting": "I serve the Shadow Monarch. Your will shapes reality itself.",
                "motivation": "Power recognizes power. You possess the strength to dominate any obstacle."
            },
            "system_voice": {
                "status": "[STATUS CHECK] Level: {level} | Phase: {phase} | Progress: {progress}% | All systems optimal.",
                "quest": "[QUEST ANALYSIS] {count} active objectives detected. Recommend immediate action for optimal efficiency.",
                "greeting": "[SYSTEM INITIALIZED] AI Assistant online. Ready to optimize your development path.",
                "motivation": "[MOTIVATION PROTOCOL] Statistical analysis confirms your improvement trajectory. Persistence yields exponential growth."
            },
            "mentor_igris": {
                "status": "My lord, you stand at level {level} in the {phase} phase with {progress}% progress. Your growth honors all who serve you.",
                "quest": "Honorable challenges await your attention, my lord. {count} quests require your noble presence.",
                "greeting": "I am here to guide your journey with unwavering loyalty, my lord.",
                "motivation": "Your dedication to improvement inspires all shadows. Press forward with confidence."
            }
        }
    
    async def process_voice_input(self, user_id: str, voice_input: str, context: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Process voice input and generate appropriate response"""
        
        start_time = datetime.utcnow()
        
        # Get user's personality profile
        personality = await self._get_user_personality(user_id)
        
        # Detect intent from voice input
        intent = await self._detect_intent(voice_input)
        
        # Generate response based on intent and personality
        response = await self._generate_voice_response(user_id, intent, voice_input, personality)
        
        # Calculate response time
        response_time = int((datetime.utcnow() - start_time).total_seconds() * 1000)
        
        # Log interaction for learning
        await self._log_voice_interaction(user_id, voice_input, response, intent, response_time)
        
        return {
            "text": response["text"],
            "audio_cues": response.get("audio_cues", []),
            "actions": response.get("actions", []),
            "intent": intent,
            "confidence": response.get("confidence", 0.8),
            "response_time_ms": response_time,
            "mascot_reaction": await self._get_mascot_reaction(user_id, intent)
        }
    
    async def _get_user_personality(self, user_id: str) -> Dict[str, Any]:
        """Get user's AI personality profile"""
        
        result = supabase_admin.table("ai_personality_profiles") \
            .select("*") \
            .eq("user_id", user_id) \
            .execute()
        
        if result.data:
            return result.data[0]
        
        # Default personality
        return {
            "personality_type": "system_voice",
            "personality_data": {},
            "adaptation_level": 0.0
        }
    
    async def _detect_intent(self, voice_input: str) -> str:
        """Detect user intent from voice input"""
        
        input_lower = voice_input.lower()
        
        # Check each command pattern
        for intent, patterns in self.command_patterns.items():
            for pattern in patterns:
                if pattern in input_lower:
                    return intent
        
        # Check for specific keywords
        if any(word in input_lower for word in ["thank", "thanks", "good job", "well done"]):
            return "appreciation"
        
        if any(word in input_lower for word in ["stop", "quit", "exit", "goodbye"]):
            return "goodbye"
        
        if any(word in input_lower for word in ["joke", "funny", "laugh", "humor"]):
            return "entertainment"
        
        # Default to conversation
        return "conversation"
    
    async def _generate_voice_response(self, user_id: str, intent: str, input_text: str, personality: Dict[str, Any]) -> Dict[str, Any]:
        """Generate appropriate voice response"""
        
        personality_type = personality.get("personality_type", "system_voice")
        responses = self.personality_responses.get(personality_type, self.personality_responses["system_voice"])
        
        if intent == "status":
            stats = await self._get_user_stats(user_id)
            return {
                "text": responses["status"].format(**stats),
                "actions": ["show_stats"],
                "confidence": 0.95,
                "audio_cues": ["stat_display_sound"]
            }
        
        elif intent == "quests":
            quests = await self._get_pending_quests(user_id)
            if quests["count"] > 0:
                text = responses["quest"].format(count=quests["count"])
                if quests["next_quest"]:
                    text += f" I recommend: {quests['next_quest']['title']}"
            else:
                text = "No pending quests found. Shall I generate new challenges for you?"
            
            return {
                "text": text,
                "actions": ["show_quests"],
                "confidence": 0.9,
                "audio_cues": ["quest_alert_sound"]
            }
        
        elif intent == "motivation":
            motivation = await self._get_personalized_motivation(user_id, personality)
            return {
                "text": motivation,
                "actions": ["motivational_animation"],
                "confidence": 0.85,
                "audio_cues": ["inspiring_music"]
            }
        
        elif intent == "help":
            return {
                "text": "I can help you check your status, manage quests, provide motivation, and interact with your shadow companions. Just speak naturally - I understand many commands.",
                "actions": ["show_help_menu"],
                "confidence": 0.9
            }
        
        elif intent == "mascot":
            mascot_response = await self._handle_mascot_interaction(user_id, input_text)
            return mascot_response
        
        elif intent == "achievements":
            achievements = await self._get_recent_achievements(user_id)
            if achievements:
                text = f"Your recent achievements: {', '.join([a['name'] for a in achievements[:3]])}"
            else:
                text = "No recent achievements. Complete more quests to unlock badges!"
            
            return {
                "text": text,
                "actions": ["show_achievements"],
                "confidence": 0.85
            }
        
        elif intent == "appreciation":
            appreciation_responses = [
                "Your words honor me. Continue growing stronger.",
                "I am here to serve your growth. Your progress is my reward.",
                "Together, we shall reach greater heights."
            ]
            return {
                "text": random.choice(appreciation_responses),
                "confidence": 0.9,
                "audio_cues": ["positive_acknowledgment"]
            }
        
        elif intent == "goodbye":
            return {
                "text": "Until we meet again, may your strength continue to grow.",
                "actions": ["farewell_animation"],
                "confidence": 0.95
            }
        
        else:
            # Conversational response
            return await self._generate_conversational_response(user_id, input_text, personality)
    
    async def _get_user_stats(self, user_id: str) -> Dict[str, Any]:
        """Get user stats for voice response"""
        
        result = supabase_admin.table("stats").select("*").eq("user_id", user_id).execute()
        
        if result.data:
            stats = result.data[0]
            return {
                "level": stats["level"],
                "phase": stats["phase"],
                "progress": stats["level_progress"]
            }
        
        return {"level": 1, "phase": "infant", "progress": 0.0}
    
    async def _get_pending_quests(self, user_id: str) -> Dict[str, Any]:
        """Get pending quests summary"""
        
        result = supabase_admin.table("quests") \
            .select("*") \
            .eq("user_id", user_id) \
            .eq("status", "pending") \
            .order("created_at") \
            .execute()
        
        return {
            "count": len(result.data),
            "next_quest": result.data[0] if result.data else None,
            "quests": result.data
        }
    
    async def _get_personalized_motivation(self, user_id: str, personality: Dict[str, Any]) -> str:
        """Get personalized motivational message"""
        
        # Get recent performance
        recent_tasks = supabase_admin.table("task_logs") \
            .select("*") \
            .eq("user_id", user_id) \
            .gte("complete_time", (datetime.utcnow() - timedelta(days=3)).isoformat()) \
            .execute()
        
        personality_type = personality.get("personality_type", "system_voice")
        
        if recent_tasks.data:
            success_rate = sum(1 for task in recent_tasks.data if task.get("completion_timing") == "on_time") / len(recent_tasks.data)
            
            if success_rate > 0.8:
                high_performance_messages = {
                    "shadow_monarch": "Your dominance over your challenges is absolute. This is the power of a true ruler.",
                    "system_voice": "[PERFORMANCE ANALYSIS] Exceptional results detected. Current trajectory optimal for maximum growth.",
                    "mentor_igris": "Your recent victories bring great honor. The shadows celebrate your strength."
                }
                return high_performance_messages.get(personality_type, "Your recent performance has been exceptional!")
            
            elif success_rate < 0.4:
                encouragement_messages = {
                    "shadow_monarch": "Even the strongest face trials. Your power lies in rising after each fall.",
                    "system_voice": "[ENCOURAGEMENT PROTOCOL] Temporary setbacks detected. Recommending persistence for optimal outcomes.",
                    "mentor_igris": "Great warriors are forged in difficulty. Your current challenges will make you stronger."
                }
                return encouragement_messages.get(personality_type, "Every setback is a setup for a comeback!")
        
        # Default motivational messages
        default_messages = {
            "shadow_monarch": "Your journey to absolute power continues. Each step forward proves your worthiness.",
            "system_voice": "[MOTIVATION PROTOCOL] Player growth trajectory positive. Continue current development path.",
            "mentor_igris": "Your dedication to improvement inspires all who serve you. Press forward, my lord."
        }
        
        return default_messages.get(personality_type, "You have the power to achieve anything you set your mind to!")
    
    async def _handle_mascot_interaction(self, user_id: str, input_text: str) -> Dict[str, Any]:
        """Handle shadow mascot interactions"""
        
        # Get user's active mascot
        mascot_result = supabase_admin.table("shadow_mascots") \
            .select("*") \
            .eq("user_id", user_id) \
            .eq("is_active", True) \
            .execute()
        
        if not mascot_result.data:
            return {
                "text": "You haven't unlocked any shadow companions yet. Complete more quests to summon your first shadow!",
                "actions": ["show_mascot_unlock_conditions"],
                "confidence": 0.9
            }
        
        mascot = mascot_result.data[0]
        mascot_name = mascot["name"]
        mascot_type = mascot["mascot_type"]
        mood = mascot["mood_state"]
        
        # Update last interaction
        supabase_admin.table("shadow_mascots") \
            .update({"last_interaction": datetime.utcnow().isoformat()}) \
            .eq("id", mascot["id"]) \
            .execute()
        
        # Generate mascot response based on type and mood
        mascot_responses = {
            "igris": {
                "happy": f"{mascot_name} salutes respectfully. The shadow knight is pleased to serve.",
                "neutral": f"{mascot_name} stands at attention, ready for your command.",
                "proud": f"{mascot_name} radiates with pride in your recent achievements."
            },
            "iron": {
                "happy": f"{mascot_name} flexes enthusiastically, showing off his strength.",
                "neutral": f"{mascot_name} pounds his chest, eager for battle.",
                "excited": f"{mascot_name} is pumped up and ready for action!"
            },
            "beru": {
                "happy": f"{mascot_name} buzzes with excitement, ready to assist.",
                "neutral": f"{mascot_name} hovers nearby, analyzing your progress.",
                "proud": f"{mascot_name} acknowledges your growth with approval."
            }
        }
        
        response_text = mascot_responses.get(mascot_type, {}).get(mood, f"{mascot_name} responds to your call.")
        
        return {
            "text": response_text,
            "actions": ["show_mascot", "mascot_animation"],
            "confidence": 0.95,
            "audio_cues": [f"{mascot_type}_sound"],
            "mascot_data": mascot
        }
    
    async def _get_recent_achievements(self, user_id: str) -> List[Dict[str, Any]]:
        """Get recent achievements"""
        
        result = supabase_admin.table("achievements") \
            .select("*") \
            .eq("user_id", user_id) \
            .gte("earned_at", (datetime.utcnow() - timedelta(days=7)).isoformat()) \
            .order("earned_at", desc=True) \
            .execute()
        
        return result.data
    
    async def _generate_conversational_response(self, user_id: str, input_text: str, personality: Dict[str, Any]) -> Dict[str, Any]:
        """Generate conversational AI response"""
        
        # Simple conversational responses
        conversational_responses = [
            "I'm here to support your growth. What would you like to accomplish today?",
            "Your journey is unique and valuable. How can I assist you right now?",
            "Every conversation brings us closer to understanding your potential. What's on your mind?",
            "I sense determination in you. What challenges are you ready to face?"
        ]
        
        return {
            "text": random.choice(conversational_responses),
            "confidence": 0.7,
            "actions": ["listening_animation"]
        }
    
    async def _get_mascot_reaction(self, user_id: str, intent: str) -> Dict[str, Any]:
        """Get mascot reaction to voice interaction"""
        
        # Get active mascot
        mascot_result = supabase_admin.table("shadow_mascots") \
            .select("*") \
            .eq("user_id", user_id) \
            .eq("is_active", True) \
            .execute()
        
        if not mascot_result.data:
            return {"visible": False}
        
        mascot = mascot_result.data[0]
        
        # Define reactions based on intent
        reactions = {
            "status": "nod_approval",
            "quests": "point_forward",
            "motivation": "encouraging_gesture",
            "achievements": "celebrate",
            "appreciation": "bow_respectfully",
            "goodbye": "wave_farewell"
        }
        
        return {
            "visible": True,
            "mascot_id": mascot["id"],
            "animation": reactions.get(intent, "idle_animation"),
            "duration_ms": 3000
        }
    
    async def _log_voice_interaction(self, user_id: str, user_input: str, response: Dict[str, Any], intent: str, response_time: int) -> None:
        """Log voice interaction for learning"""
        
        interaction_data = {
            "user_id": user_id,
            "interaction_type": "voice",
            "user_input": user_input,
            "ai_response": response["text"],
            "intent_detected": intent,
            "confidence_score": response.get("confidence", 0.0),
            "context_data": {
                "actions": response.get("actions", []),
                "audio_cues": response.get("audio_cues", [])
            },
            "response_time_ms": response_time
        }
        
        supabase_admin.table("voice_interactions").insert(interaction_data).execute()


class ShadowMascotSystem:
    """Manages shadow mascots/companions"""
    
    def __init__(self):
        self.mascot_types = {
            "igris": {
                "name": "Shadow Knight",
                "description": "A loyal knight shadow with unwavering dedication",
                "unlock_level": 5,
                "base_abilities": ["motivation_boost", "quest_reminder", "loyalty_bonus"],
                "personality_traits": {"loyalty": 0.9, "formality": 0.8, "supportiveness": 0.9}
            },
            "iron": {
                "name": "Iron Body",
                "description": "A powerful shadow with incredible strength",
                "unlock_level": 15,
                "base_abilities": ["strength_focus", "endurance_boost", "challenge_push"],
                "personality_traits": {"enthusiasm": 0.9, "competitiveness": 0.8, "directness": 0.9}
            },
            "tank": {
                "name": "Shadow Tank",
                "description": "A defensive shadow that helps with protection",
                "unlock_level": 25,
                "base_abilities": ["stress_shield", "recovery_boost", "patience_training"],
                "personality_traits": {"protectiveness": 0.9, "calmness": 0.8, "reliability": 0.9}
            },
            "beru": {
                "name": "Ant King",
                "description": "An intelligent shadow with analytical capabilities",
                "unlock_level": 40,
                "base_abilities": ["smart_analysis", "efficiency_optimization", "strategic_planning"],
                "personality_traits": {"intelligence": 0.9, "analytical": 0.9, "helpfulness": 0.8}
            },
            "bellion": {
                "name": "Grand Marshal",
                "description": "The ultimate shadow companion with supreme power",
                "unlock_level": 75,
                "base_abilities": ["ultimate_motivation", "master_guidance", "power_amplification"],
                "personality_traits": {"wisdom": 0.9, "leadership": 0.9, "power": 0.9}
            }
        }
    
    async def check_mascot_unlocks(self, user_id: str) -> List[Dict[str, Any]]:
        """Check which mascots user can unlock"""
        
        # Get user level
        stats_result = supabase_admin.table("stats").select("level").eq("user_id", user_id).execute()
        user_level = stats_result.data[0]["level"] if stats_result.data else 1
        
        # Get existing mascots
        existing_mascots = supabase_admin.table("shadow_mascots") \
            .select("mascot_type") \
            .eq("user_id", user_id) \
            .execute()
        
        existing_types = [m["mascot_type"] for m in existing_mascots.data]
        
        # Check unlocks
        unlockable = []
        for mascot_type, data in self.mascot_types.items():
            if mascot_type not in existing_types and user_level >= data["unlock_level"]:
                unlockable.append({
                    "type": mascot_type,
                    "name": data["name"],
                    "description": data["description"],
                    "unlock_level": data["unlock_level"]
                })
        
        return unlockable
    
    async def unlock_mascot(self, user_id: str, mascot_type: str, custom_name: Optional[str] = None) -> Dict[str, Any]:
        """Unlock a new shadow mascot"""
        
        if mascot_type not in self.mascot_types:
            raise ValueError(f"Unknown mascot type: {mascot_type}")
        
        mascot_data = self.mascot_types[mascot_type]
        
        # Check if user meets requirements
        stats_result = supabase_admin.table("stats").select("level").eq("user_id", user_id).execute()
        user_level = stats_result.data[0]["level"] if stats_result.data else 1
        
        if user_level < mascot_data["unlock_level"]:
            raise ValueError(f"Level {mascot_data['unlock_level']} required to unlock {mascot_type}")
        
        # Check if already exists
        existing = supabase_admin.table("shadow_mascots") \
            .select("id") \
            .eq("user_id", user_id) \
            .eq("mascot_type", mascot_type) \
            .execute()
        
        if existing.data:
            raise ValueError(f"Mascot type {mascot_type} already unlocked")
        
        # Create mascot
        mascot_name = custom_name or mascot_data["name"]
        
        new_mascot = {
            "user_id": user_id,
            "mascot_type": mascot_type,
            "name": mascot_name,
            "level": 1,
            "experience_points": 0,
            "personality_traits": mascot_data["personality_traits"],
            "abilities": mascot_data["base_abilities"],
            "appearance_config": self._generate_default_appearance(mascot_type),
            "mood_state": "happy",
            "last_interaction": datetime.utcnow().isoformat(),
            "is_active": True,
            "unlock_conditions": {"level_required": mascot_data["unlock_level"]}
        }
        
        result = supabase_admin.table("shadow_mascots").insert(new_mascot).execute()
        
        # Log unlock event
        supabase_admin.table("shadow_log").insert({
            "user_id": user_id,
            "event_type": "mascot_unlocked",
            "payload": {
                "mascot_type": mascot_type,
                "mascot_name": mascot_name,
                "level_at_unlock": user_level
            }
        }).execute()
        
        return result.data[0]
    
    async def interact_with_mascot(self, user_id: str, mascot_id: str, interaction_type: str) -> Dict[str, Any]:
        """Interact with a shadow mascot"""
        
        # Get mascot
        mascot_result = supabase_admin.table("shadow_mascots") \
            .select("*") \
            .eq("id", mascot_id) \
            .eq("user_id", user_id) \
            .execute()
        
        if not mascot_result.data:
            raise ValueError("Mascot not found")
        
        mascot = mascot_result.data[0]
        
        # Process interaction
        interaction_result = await self._process_mascot_interaction(mascot, interaction_type)
        
        # Update mascot state
        updates = {
            "last_interaction": datetime.utcnow().isoformat(),
            "mood_state": interaction_result["new_mood"],
            "experience_points": mascot["experience_points"] + interaction_result["exp_gained"]
        }
        
        # Check for level up
        if interaction_result["exp_gained"] > 0:
            new_level = self._calculate_mascot_level(updates["experience_points"])
            if new_level > mascot["level"]:
                updates["level"] = new_level
                interaction_result["level_up"] = True
                interaction_result["new_level"] = new_level
        
        supabase_admin.table("shadow_mascots") \
            .update(updates) \
            .eq("id", mascot_id) \
            .execute()
        
        return interaction_result
    
    async def _process_mascot_interaction(self, mascot: Dict[str, Any], interaction_type: str) -> Dict[str, Any]:
        """Process different types of mascot interactions"""
        
        mascot_type = mascot["mascot_type"]
        current_mood = mascot["mood_state"]
        
        interaction_responses = {
            "pet": {
                "igris": "*Igris stands proudly, appreciating your recognition*",
                "iron": "*Iron flexes happily, enjoying the attention*",
                "beru": "*Beru buzzes contentedly, grateful for your care*"
            },
            "praise": {
                "igris": "*Igris salutes with deep respect and loyalty*",
                "iron": "*Iron pounds chest with pride and determination*",
                "beru": "*Beru glows with appreciation and renewed purpose*"
            },
            "train": {
                "igris": "*Igris practices combat forms with precision*",
                "iron": "*Iron lifts heavy objects, growing stronger*",
                "beru": "*Beru analyzes data patterns, improving efficiency*"
            }
        }
        
        # Determine mood change
        mood_changes = {
            "pet": "happy",
            "praise": "proud",
            "train": "focused",
            "neglect": "sad"
        }
        
        new_mood = mood_changes.get(interaction_type, current_mood)
        exp_gained = 5 if interaction_type in ["pet", "praise", "train"] else 0
        
        response_text = interaction_responses.get(interaction_type, {}).get(
            mascot_type, 
            f"*{mascot['name']} responds to your {interaction_type}*"
        )
        
        return {
            "response": response_text,
            "new_mood": new_mood,
            "exp_gained": exp_gained,
            "mood_changed": new_mood != current_mood,
            "level_up": False
        }
    
    def _generate_default_appearance(self, mascot_type: str) -> Dict[str, Any]:
        """Generate default appearance config for mascot"""
        
        appearances = {
            "igris": {
                "armor_color": "dark_silver",
                "eye_glow": "blue",
                "weapon": "sword",
                "size": "medium"
            },
            "iron": {
                "body_color": "metallic_gray",
                "muscle_definition": "high",
                "eye_glow": "red",
                "size": "large"
            },
            "beru": {
                "chitin_color": "dark_green",
                "wing_style": "translucent",
                "eye_glow": "yellow",
                "size": "medium"
            }
        }
        
        return appearances.get(mascot_type, {"color": "dark", "size": "medium"})
    
    def _calculate_mascot_level(self, experience_points: int) -> int:
        """Calculate mascot level from experience points"""
        
        # Simple level calculation
        if experience_points < 50:
            return 1
        elif experience_points < 150:
            return 2
        elif experience_points < 300:
            return 3
        elif experience_points < 500:
            return 4
        else:
            return min(10, 5 + (experience_points - 500) // 100)
    
    async def get_mascot_daily_message(self, user_id: str) -> Optional[str]:
        """Get daily message from active mascot"""
        
        # Get active mascot
        mascot_result = supabase_admin.table("shadow_mascots") \
            .select("*") \
            .eq("user_id", user_id) \
            .eq("is_active", True) \
            .execute()
        
        if not mascot_result.data:
            return None
        
        mascot = mascot_result.data[0]
        mascot_type = mascot["mascot_type"]
        name = mascot["name"]
        
        daily_messages = {
            "igris": f"{name} stands ready to serve. Today's battles await your command, my lord.",
            "iron": f"{name} is pumped up for today! Let's show the world our strength!",
            "beru": f"{name} has analyzed today's opportunities. Optimal growth potential detected.",
            "tank": f"{name} stands guard over your progress. Today we build resilience.",
            "bellion": f"{name} senses great potential in today. Let us shape destiny itself."
        }
        
        return daily_messages.get(mascot_type, f"{name} is ready to support your journey today.")

# Export the main classes
__all__ = ["VoiceAssistant", "ShadowMascotSystem"]