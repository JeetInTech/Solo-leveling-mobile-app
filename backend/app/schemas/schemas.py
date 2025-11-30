from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Dict, Any, List
from datetime import datetime
from uuid import UUID

class UserBase(BaseModel):
    email: EmailStr
    username: str

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    username: Optional[str] = None
    avatar_config: Optional[Dict[str, Any]] = None
    timezone: Optional[str] = None
    sensor_permissions: Optional[Dict[str, bool]] = None
    privacy_settings: Optional[Dict[str, bool]] = None

class UserProfile(BaseModel):
    id: UUID
    email: str
    username: str
    created_at: datetime
    avatar_config: Dict[str, Any]
    timezone: str
    sensor_permissions: Dict[str, bool]
    privacy_settings: Dict[str, bool]
    
    class Config:
        from_attributes = True

class Stats(BaseModel):
    user_id: UUID
    strength: int = 0
    discipline: int = 0
    intelligence: int = 0
    vitality: int = 0
    focus: int = 0
    skill: int = 0
    total_points: int = 0
    level: int = 1
    phase: str = "infant"
    level_progress: float = 0.0
    last_updated: datetime
    
    class Config:
        from_attributes = True

class Quest(BaseModel):
    id: UUID
    user_id: UUID
    title: str
    description: Optional[str] = None
    target_duration_sec: int = 0
    reward_points: int = 10
    difficulty: int = 1
    created_at: datetime
    due_at: Optional[datetime] = None
    status: str = "pending"
    source: str = "ai"
    metadata: Dict[str, Any] = {}
    stat_target: Optional[str] = None
    
    class Config:
        from_attributes = True

class QuestCreate(BaseModel):
    title: str
    description: Optional[str] = None
    target_duration_sec: int = 0
    reward_points: int = 10
    difficulty: int = 1
    stat_target: Optional[str] = None
    metadata: Dict[str, Any] = {}

class QuestComplete(BaseModel):
    start_time: Optional[datetime] = None
    complete_time: datetime
    behavior_answers: Dict[str, Any] = {}
    sensors_snapshot: Dict[str, Any] = {}

class TaskLog(BaseModel):
    id: UUID
    user_id: UUID
    quest_id: Optional[UUID] = None
    start_time: Optional[datetime] = None
    complete_time: datetime
    points_awarded: int
    completion_timing: Optional[str] = None
    behavior_answers: Dict[str, Any] = {}
    sensors_snapshot: Dict[str, Any] = {}
    combo_index: int = 0
    streak_day: int = 0
    
    class Config:
        from_attributes = True

class Achievement(BaseModel):
    id: UUID
    user_id: UUID
    name: str
    badge_id: str
    earned_at: datetime
    meta: Dict[str, Any] = {}
    
    class Config:
        from_attributes = True

class LeaderboardEntry(BaseModel):
    id: UUID
    user_id: UUID
    username: str
    level: int
    total_points: int
    rank: Optional[int] = None
    week_start: Optional[datetime] = None
    last_update: datetime
    
    class Config:
        from_attributes = True

class Streak(BaseModel):
    user_id: UUID
    current_streak: int = 0
    best_streak: int = 0
    streak_started: Optional[datetime] = None
    last_active: datetime
    
    class Config:
        from_attributes = True

class PhaseDefinition(BaseModel):
    phase_name: str
    min_level: int
    passive_bonuses: Dict[str, Any]
    display_order: int
    description: Optional[str] = None
    
    class Config:
        from_attributes = True

class ShadowLogEntry(BaseModel):
    id: UUID
    user_id: UUID
    event_type: str
    payload: Dict[str, Any]
    timestamp: datetime
    
    class Config:
        from_attributes = True

# AI System Schemas

class UserOnboardingProfile(BaseModel):
    user_id: UUID
    full_name: Optional[str] = None
    age_range: Optional[str] = None
    fitness_level: Optional[str] = None
    primary_goals: Optional[List[str]] = None
    motivation_style: Optional[str] = None
    preferred_communication: Optional[str] = None
    daily_schedule: Optional[Dict[str, Any]] = None
    stress_management_preferences: Optional[Dict[str, Any]] = None
    health_conditions: Optional[List[str]] = None
    interests: Optional[List[str]] = None
    solo_leveling_knowledge: Optional[str] = None
    device_permissions: Optional[Dict[str, Any]] = None
    ai_interaction_preferences: Optional[Dict[str, Any]] = None
    onboarding_completed_at: Optional[datetime] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

class AIPersonalityProfile(BaseModel):
    user_id: UUID
    personality_type: str
    personality_data: Dict[str, Any]
    adaptation_level: float = 0.0
    relationship_depth: str = "new_acquaintance"
    custom_phrases: List[str] = []
    voice_settings: Dict[str, Any] = {}
    created_at: datetime
    last_updated: datetime
    
    class Config:
        from_attributes = True

class UserBehaviorProfile(BaseModel):
    user_id: UUID
    preferred_difficulty: float = 1.0
    optimal_quest_times: List[int] = []
    motivation_triggers: List[str] = []
    completion_patterns: Dict[str, Any] = {}
    stress_indicators: Dict[str, Any] = {}
    energy_levels: Dict[str, Any] = {}
    personality_traits: Dict[str, Any] = {}
    prediction_accuracy: float = 0.0
    data_quality_score: float = 0.0
    last_updated: datetime
    
    class Config:
        from_attributes = True

class AIPrediction(BaseModel):
    id: UUID
    user_id: UUID
    quest_id: Optional[UUID] = None
    prediction_type: str
    predicted_value: float
    confidence_score: float = 0.5
    actual_outcome: Optional[float] = None
    prediction_accuracy: Optional[float] = None
    factors_considered: Dict[str, Any] = {}
    recommendations: List[str] = []
    created_at: datetime
    
    class Config:
        from_attributes = True

class ShadowMascot(BaseModel):
    id: UUID
    user_id: UUID
    mascot_type: str
    name: str
    level: int = 1
    experience_points: int = 0
    personality_traits: Dict[str, Any] = {}
    abilities: List[str] = []
    appearance_config: Dict[str, Any] = {}
    mood_state: str = "neutral"
    last_interaction: datetime
    is_active: bool = True
    unlock_conditions: Dict[str, Any] = {}
    created_at: datetime
    
    class Config:
        from_attributes = True

class QuestTemplate(BaseModel):
    id: UUID
    category: str
    template_name: str
    description: Optional[str] = None
    base_difficulty: int = 1
    required_level: int = 1
    stat_targets: List[str] = []
    reward_formula: Dict[str, Any] = {}
    ai_generation_prompt: Optional[str] = None
    success_criteria: Dict[str, Any] = {}
    unlock_conditions: Dict[str, Any] = {}
    tags: List[str] = []
    is_active: bool = True
    created_by_user: bool = False
    usage_count: int = 0
    success_rate: float = 0.0
    created_at: datetime
    
    class Config:
        from_attributes = True

class VoiceInteraction(BaseModel):
    id: UUID
    user_id: UUID
    interaction_type: str
    user_input: str
    ai_response: str
    intent_detected: Optional[str] = None
    confidence_score: float = 0.0
    context_data: Dict[str, Any] = {}
    response_time_ms: Optional[int] = None
    user_satisfaction: Optional[float] = None
    follow_up_action: Optional[str] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

class QuestResetSchedule(BaseModel):
    id: UUID
    user_id: UUID
    reset_type: str
    reset_time: str
    timezone: str = "UTC"
    custom_schedule: Dict[str, Any] = {}
    last_reset: Optional[datetime] = None
    next_reset: Optional[datetime] = None
    auto_generate_quests: bool = True
    quest_generation_rules: Dict[str, Any] = {}
    is_active: bool = True
    created_at: datetime
    
    class Config:
        from_attributes = True

# Request/Response Models

class AIPersonalitySetup(BaseModel):
    personality_preferences: Dict[str, Any]
    voice_assistant_enabled: bool = True
    smart_notifications: bool = True
    adaptive_difficulty: bool = True

class VoiceInteractionRequest(BaseModel):
    input_text: str
    interaction_type: str = "command"  # "command", "query", "conversation"
    context: Optional[Dict[str, Any]] = None

class LogoutRestriction(BaseModel):
    user_id: UUID
    restriction_type: str
    restriction_reason: str
    can_override: bool = False
    override_conditions: Dict[str, Any] = {}
    expires_at: Optional[datetime] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

# Advanced Quest System Schemas

class QuestGenerationRequest(BaseModel):
    quest_type: str = Field(..., pattern="^(daily|weekly|monthly|yearly)$")
    count: int = Field(default=3, ge=1, le=10)
    force_regenerate: bool = False
    difficulty_override: Optional[float] = Field(None, ge=1.0, le=5.0)
    stat_focus: Optional[str] = Field(None, pattern="^(strength|discipline|intelligence|vitality|focus|skill)$")

class CustomQuestTemplate(BaseModel):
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

class QuestCompletionHistory(BaseModel):
    id: UUID
    user_id: UUID
    quest_id: UUID
    completed_at: datetime
    completion_time_minutes: Optional[int] = None
    difficulty_rating: int
    satisfaction_rating: int
    notes: Optional[str] = None
    metadata: Dict[str, Any] = {}
    created_at: datetime
    
    class Config:
        from_attributes = True

class QuestPerformanceAnalytics(BaseModel):
    id: UUID
    user_id: UUID
    analysis_date: str
    quest_type: str
    total_quests: int = 0
    completed_quests: int = 0
    completion_rate: float = 0.0
    average_difficulty: float = 0.0
    average_satisfaction: float = 0.0
    preferred_categories: List[str] = []
    optimal_quest_times: List[int] = []
    streak_count: int = 0
    total_points_earned: int = 0
    metadata: Dict[str, Any] = {}
    created_at: datetime
    
    class Config:
        from_attributes = True

class AIQuestGenerationContext(BaseModel):
    user_id: str
    user_level: int
    user_phase: str
    preferred_difficulty: float
    optimal_times: List[int]
    motivation_triggers: List[str]
    recent_performance: float
    stress_level: float
    energy_level: float
    current_stats: Dict[str, int]
    timezone: str
