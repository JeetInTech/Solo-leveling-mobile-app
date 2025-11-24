from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Dict, Any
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
