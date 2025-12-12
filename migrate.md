# Solo Leveling Mobile App - Complete Project Architecture

**Date Created:** December 13, 2025  
**Project:** Solo Leveling Mobile Application  
**Tech Stack:** React Native (Mobile) + FastAPI (Backend) + Supabase (Database)

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture Overview](#architecture-overview)
3. [Database Schema](#database-schema)
4. [Backend Implementation](#backend-implementation)
5. [Frontend Implementation](#frontend-implementation)
6. [Integration Layer](#integration-layer)
7. [Component Mapping](#component-mapping)
8. [API Endpoints Reference](#api-endpoints-reference)
9. [Data Flow](#data-flow)

---

## Project Overview

The Solo Leveling Mobile App is a gamified productivity and self-improvement application inspired by the "Solo Leveling" anime/manga. Users complete daily quests to level up, unlock achievements, and compete on leaderboards.

### Core Features
- **Gamified Quest System**: AI-generated and user-created quests
- **Progression System**: Level-up mechanics with phases (infant → youth → adult → elite → monarch)
- **AI Integration**: Personality-driven AI assistant, quest generation, and behavioral analysis
- **Social Features**: Global and weekly leaderboards
- **Achievements & Streaks**: Badge system and daily streak tracking
- **Shadow Mascot System**: Unlockable AI companions
- **Voice Assistant**: Voice interaction capabilities
- **Analytics Dashboard**: Performance tracking and insights

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     MOBILE APP (React Native)               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Screens    │  │  Components  │  │   Contexts   │     │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘     │
│         │                 │                  │              │
│         └─────────────────┴──────────────────┘              │
│                           │                                 │
│                ┌──────────▼──────────┐                     │
│                │    API Services      │                     │
│                │  (apiService.ts)     │                     │
│                └──────────┬──────────┘                     │
└───────────────────────────┼──────────────────────────────┘
                            │
                  ┌─────────▼─────────┐
                  │   Supabase SDK    │
                  │  (supabase.ts)    │
                  └─────────┬─────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
┌───────▼────────┐  ┌───────▼────────┐  ┌──────▼────────┐
│ Supabase Auth  │  │  FastAPI       │  │   Supabase    │
│                │  │  Backend       │  │   Database    │
└────────────────┘  └───────┬────────┘  └───────────────┘
                            │
                    ┌───────┴───────┐
                    │               │
            ┌───────▼──────┐ ┌─────▼──────┐
            │  AI Services │ │  Business  │
            │  (OpenAI,    │ │   Logic    │
            │   Gemini)    │ │  Services  │
            └──────────────┘ └────────────┘
```

---

## Database Schema

### Core Tables

#### **users**
Extends Supabase auth.users with application-specific data.
```sql
id UUID PRIMARY KEY (references auth.users)
email TEXT
username TEXT UNIQUE
created_at TIMESTAMPTZ
avatar_config JSONB
timezone TEXT
sensor_permissions JSONB
privacy_settings JSONB
last_active TIMESTAMPTZ
onboarding_completed BOOLEAN
ai_personality_set BOOLEAN
voice_assistant_enabled BOOLEAN
shadow_mascot_unlocked BOOLEAN
```

#### **stats**
User progression and leveling data.
```sql
user_id UUID PRIMARY KEY
strength INT
discipline INT
intelligence INT
vitality INT
focus INT
skill INT
total_points INT
level INT
phase TEXT (infant/youth/adult/elite/monarch)
level_progress FLOAT
detailed_breakdown JSONB
weekly_progress JSONB
monthly_progress JSONB
ai_insights JSONB
last_updated TIMESTAMPTZ
```

#### **quests**
Quest definitions and tracking.
```sql
id UUID PRIMARY KEY
user_id UUID
title TEXT
description TEXT
target_duration_sec INT
reward_points INT
difficulty INT
created_at TIMESTAMPTZ
due_at TIMESTAMPTZ
status TEXT (pending/in_progress/completed/failed)
source TEXT (ai/user/secret)
stat_target TEXT
metadata JSONB
quest_type TEXT (daily/weekly/monthly/yearly)
template_id UUID
auto_generated BOOLEAN
```

#### **task_logs**
Historical record of completed tasks.
```sql
id UUID PRIMARY KEY
user_id UUID
quest_id UUID
start_time TIMESTAMPTZ
complete_time TIMESTAMPTZ
points_awarded INT
completion_timing TEXT (on_time/late/early)
behavior_answers JSONB
sensors_snapshot JSONB
combo_index INT
streak_day INT
```

#### **achievements**
User-earned achievements.
```sql
id UUID PRIMARY KEY
user_id UUID
name TEXT
badge_id TEXT
earned_at TIMESTAMPTZ
meta JSONB
```

#### **leaderboard_entries**
Weekly leaderboard rankings.
```sql
id UUID PRIMARY KEY
user_id UUID
level INT
total_points INT
rank INT
week_start DATE
last_update TIMESTAMPTZ
```

#### **streaks**
Daily activity streak tracking.
```sql
user_id UUID PRIMARY KEY
current_streak INT
best_streak INT
streak_started DATE
last_active DATE
```

### AI System Tables

#### **ai_personality_profiles**
AI assistant personality configuration per user.
```sql
user_id UUID PRIMARY KEY
personality_type TEXT
personality_data JSONB
adaptation_level FLOAT
relationship_depth TEXT
custom_phrases JSONB
voice_settings JSONB
created_at TIMESTAMPTZ
last_updated TIMESTAMPTZ
```

#### **user_behavior_profiles**
ML-based user behavior analysis.
```sql
user_id UUID PRIMARY KEY
preferred_difficulty FLOAT
optimal_quest_times INTEGER[]
motivation_triggers TEXT[]
completion_patterns JSONB
stress_indicators JSONB
energy_levels JSONB
personality_traits JSONB
prediction_accuracy FLOAT
data_quality_score FLOAT
last_updated TIMESTAMPTZ
```

#### **ai_predictions**
AI predictions for quest outcomes.
```sql
id UUID PRIMARY KEY
user_id UUID
quest_id UUID
prediction_type TEXT
predicted_value FLOAT
confidence_score FLOAT
actual_outcome FLOAT
prediction_accuracy FLOAT
factors_considered JSONB
recommendations JSONB
created_at TIMESTAMPTZ
```

#### **shadow_mascots**
Shadow companion system.
```sql
id UUID PRIMARY KEY
user_id UUID
mascot_type TEXT (igris/iron/tank/beru/bellion)
name TEXT
level INT
experience_points INT
personality_traits JSONB
abilities JSONB
appearance_config JSONB
mood_state TEXT
last_interaction TIMESTAMPTZ
is_active BOOLEAN
unlock_conditions JSONB
created_at TIMESTAMPTZ
```

#### **user_onboarding_profiles**
Detailed onboarding and preference data.
```sql
user_id UUID PRIMARY KEY
full_name TEXT
age_range TEXT
fitness_level TEXT
primary_goals TEXT[]
motivation_style TEXT
preferred_communication TEXT
daily_schedule JSONB
stress_management_preferences JSONB
health_conditions TEXT[]
interests TEXT[]
solo_leveling_knowledge TEXT
onboarding_completed_at TIMESTAMPTZ
```

### Advanced Quest System Tables

#### **quest_reset_schedules**
Automated quest generation schedules.
```sql
id UUID PRIMARY KEY
user_id UUID
reset_type TEXT (daily/weekly/monthly/yearly)
reset_time TIME
timezone TEXT
auto_generate_quests BOOLEAN
quest_generation_rules JSONB
next_reset TIMESTAMPTZ
last_reset TIMESTAMPTZ
is_active BOOLEAN
```

#### **custom_quest_templates**
User-created reusable quest templates.
```sql
id UUID PRIMARY KEY
user_id UUID
template_name TEXT
category TEXT
difficulty_level TEXT
title_template TEXT
description_template TEXT
stat_target TEXT
reward_points INT
duration_minutes INT
is_public BOOLEAN
usage_count INT
rating DECIMAL
```

#### **quest_performance_analytics**
Quest completion analytics.
```sql
id UUID PRIMARY KEY
user_id UUID
analysis_date DATE
quest_type TEXT
total_quests INT
completed_quests INT
completion_rate DECIMAL
average_difficulty DECIMAL
average_satisfaction DECIMAL
preferred_categories JSONB
optimal_quest_times JSONB
streak_count INT
total_points_earned INT
```

#### **voice_interactions**
Voice assistant interaction logs.
```sql
id UUID PRIMARY KEY
user_id UUID
interaction_type TEXT
user_input TEXT
ai_response TEXT
intent_detected TEXT
confidence_score FLOAT
context_data JSONB
response_time_ms INT
user_satisfaction FLOAT
created_at TIMESTAMPTZ
```

---

## Backend Implementation

### Technology Stack
- **Framework**: FastAPI 0.109.0
- **Database Client**: Supabase Python SDK 2.0.0+
- **Authentication**: Supabase Auth + JWT
- **AI Integration**: OpenAI, Google Gemini
- **Task Queue**: Celery + Redis
- **Monitoring**: Sentry

### Project Structure
```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                    # FastAPI app entry point
│   ├── api/
│   │   └── v1/
│   │       ├── router.py          # API router aggregation
│   │       └── endpoints/
│   │           ├── auth.py        # Authentication
│   │           ├── users.py       # User management
│   │           ├── quests.py      # Quest CRUD
│   │           ├── stats.py       # Stats & progression
│   │           ├── leaderboard.py # Rankings
│   │           ├── achievements.py # Badges
│   │           ├── avatar.py      # Avatar/mascot
│   │           ├── ai_enhanced.py # AI features
│   │           ├── advanced_quests.py # Advanced quest system
│   │           └── admin.py       # Admin endpoints
│   ├── core/
│   │   ├── auth.py                # JWT authentication
│   │   ├── config.py              # Settings
│   │   └── supabase.py            # DB client
│   ├── schemas/
│   │   └── schemas.py             # Pydantic models
│   └── services/
│       ├── leveling.py            # Level calculation
│       ├── quest_generator.py    # AI quest generation
│       ├── ai_system.py          # AI coordinator
│       ├── advanced_quest_system.py # Quest analytics
│       └── voice_and_mascot.py   # Voice & mascot logic
└── requirements.txt
```

### Core Services

#### **LevelingService** (`services/leveling.py`)
- Calculates level from total points
- Determines phase based on level
- Applies phase bonuses to rewards

#### **ComboService** (`services/leveling.py`)
- Tracks consecutive quest completions
- Applies combo multipliers to points

#### **StreakService** (`services/leveling.py`)
- Updates daily streaks
- Calculates streak multipliers

#### **QuestGeneratorService** (`services/quest_generator.py`)
- AI-powered quest generation (OpenAI/Gemini)
- Context-aware quest recommendations
- Difficulty scaling based on user stats

#### **AISystemCoordinator** (`services/ai_system.py`)
- Manages AI personality
- Coordinates behavior analysis
- Generates personalized content

---

## API Endpoints Reference

### Authentication (`/api/v1/auth`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/signup` | Register new user | No |
| POST | `/login` | User login | No |

### Users (`/api/v1/users`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/me` | Get current user profile | Yes |
| PATCH | `/me` | Partial update user | Yes |
| PUT | `/me` | Full update user | Yes |

### Quests (`/api/v1/quests`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/today` | Get today's quests | Yes |
| GET | `/{quest_id}` | Get specific quest | Yes |
| POST | `/assign` | AI generate daily quests | Yes |
| POST | `/create` | Create custom quest | Yes |
| POST | `/{quest_id}/start` | Start quest | Yes |
| POST | `/{quest_id}/complete` | Complete quest | Yes |

### Stats (`/api/v1/stats`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/me` | Get user stats | Yes |
| POST | `/recalculate` | Recalculate stats | Yes |
| GET | `/history` | Get task history | Yes |
| GET | `/shadow-log` | Get event log | Yes |
| GET | `/power-graph` | Get progression graph | Yes |

### Leaderboard (`/api/v1/leaderboard`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/global` | Global leaderboard | No |
| GET | `/weekly` | Weekly leaderboard | No |
| GET | `/monthly` | Monthly leaderboard | No |
| GET | `/my-rank` | Current user rank | Yes |

### Achievements (`/api/v1/achievements`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/me` | Get user achievements | Yes |
| GET | `/badges` | Get all badge definitions | No |

### Avatar (`/api/v1/avatar`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/speak` | Trigger avatar speech | Yes |
| GET | `/state` | Get avatar state | Yes |
| PATCH | `/state` | Update avatar state | Yes |

### AI Enhanced (`/api/v1/ai`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/onboarding/start` | Start onboarding | Yes |
| POST | `/onboarding/personal-info` | Submit personal info | Yes |
| POST | `/onboarding/goals-motivation` | Submit goals | Yes |
| POST | `/onboarding/schedule-setup` | Setup schedule | Yes |
| POST | `/onboarding/ai-personality` | Configure AI personality | Yes |
| POST | `/voice/interact` | Voice interaction | Yes |
| GET | `/recommendations/quests` | Get AI quest recommendations | Yes |
| GET | `/analytics/behavior` | Get behavior insights | Yes |

---

## Frontend Implementation

### Technology Stack
- **Framework**: React Native 0.76.5
- **Navigation**: React Navigation 6.1.9
- **State Management**: React Context API
- **API Client**: Axios 1.6.5
- **Database Client**: Supabase JS 2.39.0
- **Storage**: AsyncStorage, Encrypted Storage
- **UI**: React Native Linear Gradient, SVG, Reanimated

### Project Structure
```
mobile/
├── App.tsx                        # Main app entry point
├── index.js                       # React Native entry
├── components/
│   ├── AchievementBadge.tsx      # Badge display
│   ├── AnimatedAIFace.tsx        # AI avatar animation
│   ├── AvatarFace.tsx            # Static avatar
│   ├── BottomNav.tsx             # Navigation bar
│   ├── GlowButton.tsx            # Styled button
│   ├── LeaderboardEntryCard.tsx  # Leaderboard item
│   ├── LevelUpNotification.tsx   # Level up popup
│   ├── OrnateFrame.tsx           # Decorative frame
│   ├── PhaseBadge.tsx            # Phase indicator
│   ├── ProgressCircle.tsx        # Circular progress
│   ├── QuestCard.tsx             # Quest display card
│   ├── ShadowMascotDisplay.tsx   # Mascot display
│   ├── StatBar.tsx               # Stat progress bar
│   ├── SystemNotification.tsx    # Toast notifications
│   └── TimerDisplay.tsx          # Quest timer
├── contexts/
│   └── AuthContext.tsx           # Authentication state
├── lib/
│   ├── api.ts                    # Axios instance
│   ├── apiService.ts             # API client methods
│   ├── aiService.ts              # AI service methods
│   ├── supabase.ts               # Supabase client
│   └── hooks/                    # Custom React hooks
├── screens/
│   ├── IndexScreen.tsx           # Landing/splash
│   ├── HomeScreen.tsx            # Main dashboard
│   ├── StatsScreen.tsx           # User stats
│   ├── LeaderboardScreen.tsx     # Rankings
│   ├── AchievementsScreen.tsx    # Achievements
│   ├── ProfileScreen.tsx         # User profile
│   ├── SettingsScreen.tsx        # App settings
│   ├── CreateQuestScreen.tsx     # Quest creation
│   ├── QuestDetailScreen.tsx     # Quest details
│   ├── OnboardingScreen.tsx      # First-time setup
│   ├── MascotScreen.tsx          # Shadow mascot
│   ├── VoiceScreen.tsx           # Voice assistant
│   ├── AnalyticsScreen.tsx       # Performance analytics
│   ├── AIPersonalityScreen.tsx   # AI customization
│   └── auth/
│       ├── LoginScreen.tsx       # Login
│       └── SignupScreen.tsx      # Registration
├── styles/
│   ├── components/               # Component styles
│   └── screens/                  # Screen styles
├── theme/
│   ├── colors.ts                 # Color palette
│   ├── icons.ts                  # Icon definitions
│   ├── shadows.ts                # Shadow styles
│   ├── spacing.ts                # Spacing constants
│   └── typography.ts             # Font styles
└── types/
    ├── index.ts                  # TypeScript types
    └── env.d.ts                  # Environment types
```

### Key Components

#### **AuthContext** (`contexts/AuthContext.tsx`)
- Manages authentication state
- Provides signIn, signUp, signOut methods
- Listens to Supabase auth changes
- Persists session across app restarts

#### **API Service** (`lib/apiService.ts`)
Complete API client with typed methods for:
- Authentication (login, register, logout)
- User operations (getMe, updateMe)
- Quest operations (getTodayQuests, createQuest, completeQuest)
- Stats operations (getMyStats, getHistory, getPowerGraph)
- Leaderboard queries
- Achievement tracking
- AI interactions

#### **Supabase Client** (`lib/supabase.ts`)
- Configured with AsyncStorage for session persistence
- Auto-refresh tokens
- Connection to Supabase backend

---

## Integration Layer

### Authentication Flow

```
Mobile App                  Supabase Auth              Backend API
    |                            |                         |
    |-- signUp(email, pwd) ----->|                         |
    |                            |-- Create auth.user ---->|
    |                            |<-- Trigger webhook ------|
    |                            |                         |
    |                            |-- on_auth_user_created->|
    |                            |                         |-- Create users record
    |                            |                         |-- Create stats record
    |                            |                         |-- Create streaks record
    |<------- JWT token ---------|                         |
    |                            |                         |
    |-- API calls w/ Bearer ---->|                         |
    |                            |-- Verify JWT ---------->|
    |                            |                         |-- Validate token
    |                            |                         |-- Extract user_id
    |<----------------------- Response --------------------|
```

### Quest Creation & Completion Flow

```
Mobile                        Backend                    Database
  |                              |                           |
  |-- GET /quests/today -------->|                           |
  |                              |-- Query quests ---------->|
  |<-------- Quest list ---------|<--------- Data -----------|
  |                              |                           |
  |-- POST /quests/assign ------>|                           |
  |                              |-- AI Generate Quests      |
  |                              |   (OpenAI/Gemini)         |
  |                              |-- Insert quests --------->|
  |<-------- New quests ---------|                           |
  |                              |                           |
  |-- POST /quests/{id}/start -->|                           |
  |                              |-- Update status --------->|
  |                              |                           |
  |-- POST /quests/{id}/complete>|                           |
  |                              |-- Calculate rewards       |
  |                              |-- Apply combos            |
  |                              |-- Update streaks          |
  |                              |-- Award points ---------->|
  |                              |-- Update stats ---------->|
  |                              |-- Check level up          |
  |                              |-- Log to task_logs ------>|
  |                              |-- Log to shadow_log ----->|
  |<-------- Result -------------|                           |
```

### Leaderboard Update Flow

```
Mobile                        Backend                    Database
  |                              |                           |
  |-- GET /leaderboard/weekly -->|                           |
  |                              |-- Query stats ----------->|
  |                              |-- Calculate ranks         |
  |                              |-- Join with users ------->|
  |<-------- Rankings -----------|<--------- Data -----------|
  |                              |                           |
  |-- GET /leaderboard/my-rank ->|                           |
  |                              |-- Get user points ------->|
  |                              |-- Count higher ranked --->|
  |<-------- Rank --------------|<--------- Count ----------|
```

---

## Component Mapping

### Screen to Endpoint Mapping

| Screen | Primary Endpoints | Components Used |
|--------|------------------|-----------------|
| **IndexScreen** | - | - |
| **LoginScreen** | `/auth/login` | - |
| **SignupScreen** | `/auth/signup` | - |
| **HomeScreen** | `/quests/today`<br>`/stats/me`<br>`/avatar/state` | QuestCard<br>StatBar<br>PhaseBadge<br>AvatarFace<br>BottomNav |
| **StatsScreen** | `/stats/me`<br>`/stats/history`<br>`/stats/power-graph` | StatBar<br>ProgressCircle<br>PhaseBadge |
| **LeaderboardScreen** | `/leaderboard/global`<br>`/leaderboard/weekly`<br>`/leaderboard/my-rank` | LeaderboardEntryCard |
| **AchievementsScreen** | `/achievements/me`<br>`/achievements/badges` | AchievementBadge<br>OrnateFrame |
| **ProfileScreen** | `/users/me`<br>`/stats/me` | AvatarFace<br>StatBar<br>PhaseBadge |
| **SettingsScreen** | `/users/me` | - |
| **CreateQuestScreen** | `/quests/create` | GlowButton |
| **QuestDetailScreen** | `/quests/{id}`<br>`/quests/{id}/start`<br>`/quests/{id}/complete` | QuestCard<br>TimerDisplay<br>GlowButton |
| **OnboardingScreen** | `/ai/onboarding/*` | AnimatedAIFace<br>GlowButton |
| **MascotScreen** | `/avatar/state`<br>`/avatar/speak` | ShadowMascotDisplay<br>AnimatedAIFace |
| **VoiceScreen** | `/ai/voice/interact` | AnimatedAIFace |
| **AnalyticsScreen** | `/ai/analytics/behavior`<br>`/stats/power-graph` | ProgressCircle<br>StatBar |
| **AIPersonalityScreen** | `/ai/personality/configure` | AnimatedAIFace<br>GlowButton |

### Component Dependencies

```
App.tsx
├── AuthProvider (Context)
│   └── AuthContext
├── NavigationContainer
    └── Stack.Navigator
        ├── IndexScreen
        ├── LoginScreen
        ├── SignupScreen
        └── HomeScreen
            ├── QuestCard
            │   └── TimerDisplay
            ├── StatBar
            ├── PhaseBadge
            ├── AvatarFace
            └── BottomNav
                ├── StatsScreen
                │   ├── StatBar
                │   ├── ProgressCircle
                │   └── PhaseBadge
                ├── LeaderboardScreen
                │   └── LeaderboardEntryCard
                ├── AchievementsScreen
                │   ├── AchievementBadge
                │   └── OrnateFrame
                ├── ProfileScreen
                │   ├── AvatarFace
                │   ├── StatBar
                │   └── PhaseBadge
                └── SettingsScreen
```

---

## Data Flow

### Real-time Stat Updates

1. **User completes quest**
   - Mobile: POST `/quests/{id}/complete`
   
2. **Backend processes completion**
   - Calculate base points from quest.reward_points
   - Apply combo bonus (ComboService)
   - Apply streak multiplier (StreakService)
   - Apply phase bonuses (LevelingService)
   
3. **Update database**
   - Insert task_log record
   - Update stats.total_points
   - Calculate new level and progress
   - Update stats.level and stats.phase if changed
   - Insert shadow_log event
   
4. **Response to mobile**
   - Returns updated stats
   - Returns level up notification if applicable
   - Returns new achievements if earned
   
5. **Mobile updates UI**
   - Refresh stats display
   - Show LevelUpNotification if level changed
   - Update PhaseBadge if phase evolved
   - Show SystemNotification for achievements

### AI Quest Generation

1. **User requests daily quests**
   - Mobile: POST `/quests/assign`
   
2. **Backend gathers context**
   - Fetch user stats (level, phase, stat distribution)
   - Fetch behavior profile (preferred difficulty, completion patterns)
   - Fetch recent quest history
   
3. **AI generates quests**
   - QuestGeneratorService calls OpenAI/Gemini
   - Provides context: user level, preferences, goals
   - AI returns 3-5 personalized quests
   
4. **Backend validates and inserts**
   - Normalize stat_target values
   - Set due_at timestamps
   - Insert into quests table
   - Mark source as 'ai'
   
5. **Mobile displays quests**
   - QuestCard components render each quest
   - Shows difficulty, rewards, time estimate
   - User can start/complete quests

### Leaderboard Ranking

1. **User opens leaderboard**
   - Mobile: GET `/leaderboard/weekly`
   
2. **Backend calculates rankings**
   - Query stats table ordered by total_points DESC
   - Join with users table to get usernames
   - Calculate rank (1-indexed position)
   - Limit to top 100
   
3. **Check weekly entries**
   - Query leaderboard_entries for current week
   - If not exists, fall back to global leaderboard
   
4. **Response to mobile**
   - Returns array of entries with rank, username, level, points
   
5. **Mobile renders leaderboard**
   - LeaderboardEntryCard for each entry
   - Highlights current user's entry
   - Shows rank badges for top 3

---

## Environment Configuration

### Backend `.env`
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key
SECRET_KEY=your-secret-key
JWT_SECRET=your-jwt-secret
OPENAI_API_KEY=your-openai-key
GEMINI_API_KEY=your-gemini-key
REDIS_URL=redis://localhost:6379
SENTRY_DSN=your-sentry-dsn
```

### Mobile `.env`
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
API_BASE_URL=http://your-backend.com/api/v1
```

---

## Database Triggers & Functions

### `handle_new_user()`
Automatically creates user profile, stats, and streaks when a new auth user is created.

**Trigger:** `on_auth_user_created` on `auth.users` INSERT

**Actions:**
1. Insert into `users` table with email and username
2. Insert into `stats` table with default values (level 1, phase 'infant')
3. Insert into `streaks` table with 0 streak

### `update_quest_analytics()`
Updates quest performance analytics when quests are completed.

**Trigger:** `trigger_update_quest_analytics` on `quests` UPDATE

**Actions:**
1. Check if quest status changed to 'completed'
2. Upsert `quest_performance_analytics` with:
   - Increment completed_quests count
   - Add reward_points to total_points_earned
   - Update completion_rate calculation

---

## Row Level Security (RLS) Policies

### User Data Protection
- **users**: Can only view/update own profile
- **stats**: Can only view own stats
- **quests**: Can only view own quests
- **task_logs**: Can only view own logs
- **achievements**: Can only view own achievements
- **streaks**: Can only view own streaks
- **shadow_log**: Can only view own events

### Public Read Access
- **leaderboard_entries**: Anyone can view
- **phase_definitions**: Anyone can view
- **badge_definitions**: Anyone can view
- **tournaments**: Anyone can view

---

## Integration Points Summary

### Mobile → Backend
- HTTP REST API calls via Axios
- JWT Bearer token authentication
- JSON request/response payloads

### Mobile → Supabase
- Direct Supabase JS client for auth
- Realtime subscriptions (potential future feature)
- Storage access (for avatars, future feature)

### Backend → Supabase
- Python Supabase SDK for database operations
- Service role key for admin operations
- Row Level Security for user data protection

### Backend → AI Services
- OpenAI API for quest generation
- Google Gemini API for enhanced AI features
- Async calls with retry logic

### Backend → Redis (Optional)
- Caching for leaderboard data
- Session storage
- Task queue for Celery jobs

---

## Deployment Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Users (Mobile)                   │
└──────────────────────┬──────────────────────────────┘
                       │
                       │ HTTPS
                       │
┌──────────────────────▼──────────────────────────────┐
│              Load Balancer / CDN                     │
└──────────────────────┬──────────────────────────────┘
                       │
           ┌───────────┴───────────┐
           │                       │
┌──────────▼──────────┐   ┌───────▼────────┐
│   FastAPI Backend   │   │    Supabase    │
│   (Multiple nodes)  │   │   (Managed)    │
│                     │   │                │
│  - API Endpoints    │   │  - PostgreSQL  │
│  - Business Logic   │   │  - Auth        │
│  - AI Integration   │   │  - Storage     │
│  - Task Queue       │   │  - Realtime    │
└─────────────────────┘   └────────────────┘
           │
           │
┌──────────▼──────────┐
│   Redis (Cache)     │
│   Celery (Tasks)    │
└─────────────────────┘
```

---

## Key Integration Patterns

### 1. **Authentication Pattern**
- Supabase Auth handles token generation
- Mobile stores token in AsyncStorage
- Backend validates JWT on each request
- Token refresh handled automatically by Supabase SDK

### 2. **Data Synchronization Pattern**
- Mobile fetches data on screen mount
- Backend returns complete nested data when needed
- Optimistic updates on mobile (update UI immediately)
- Reconcile with server response

### 3. **Error Handling Pattern**
- Backend returns standardized error format
- Mobile axios interceptor catches errors
- Display user-friendly error messages
- Log errors to monitoring service (Sentry)

### 4. **Caching Strategy**
- Leaderboard cached in Redis (5 min TTL)
- User stats cached in mobile state
- Invalidate cache on relevant mutations

### 5. **AI Integration Pattern**
- Async AI calls with timeout (30s)
- Fallback to rule-based generation if AI fails
- Log AI interactions for improvement

---

## Development Workflow

### Backend Development
1. Update schema in `supabase/*.sql`
2. Add/modify endpoints in `backend/app/api/v1/endpoints/`
3. Update schemas in `backend/app/schemas/schemas.py`
4. Test with Postman/curl
5. Update API documentation

### Frontend Development
1. Update types in `mobile/types/index.ts`
2. Add API methods in `mobile/lib/apiService.ts`
3. Create/update components in `mobile/components/`
4. Create/update screens in `mobile/screens/`
5. Test on emulator/device
6. Verify API integration

### Full Stack Feature Addition
1. **Database**: Add tables/columns in SQL schema
2. **Backend**: Create endpoints and business logic
3. **Frontend**: Add UI components and API calls
4. **Integration**: Test end-to-end flow
5. **Documentation**: Update this document

---

## Monitoring & Observability

### Backend Monitoring
- **Sentry**: Error tracking and performance monitoring
- **Logs**: Structured logging for debugging
- **Metrics**: API response times, error rates

### Mobile Monitoring
- **Crash reporting**: React Native crash handler
- **Analytics**: User behavior tracking
- **Performance**: Screen load times, API latency

### Database Monitoring
- **Supabase Dashboard**: Query performance, connection pool
- **Slow query logs**: Identify optimization opportunities
- **Index usage**: Ensure indexes are effective

---

## Security Considerations

### Backend Security
- JWT token validation on all protected endpoints
- CORS configured for mobile app origins
- Rate limiting on authentication endpoints
- Input validation with Pydantic schemas
- SQL injection prevention (parameterized queries)
- Service role key protected (server-side only)

### Mobile Security
- Sensitive data encrypted (EncryptedStorage)
- API keys not hardcoded (environment variables)
- SSL pinning (production)
- No sensitive data in logs

### Database Security
- Row Level Security (RLS) enabled
- Service role used only in backend
- Anon key used in mobile (limited permissions)
- Regular security audits

---

---

## Glossary

- **Phase**: User progression tiers (infant, youth, adult, elite, monarch)
- **Quest**: A task or challenge for the user to complete
- **Streak**: Consecutive days of activity
- **Combo**: Consecutive quest completions in quick succession
- **Shadow Mascot**: AI companion that evolves with the user
- **Task Log**: Historical record of completed activities
- **Shadow Log**: Event tracking for user activities
- **RLS**: Row Level Security (database access control)
- **JWT**: JSON Web Token (authentication)
- **Supabase**: Backend-as-a-Service platform (PostgreSQL, Auth, Storage)

---

**Document Version:** 1.0  
**Last Updated:** December 10, 2025  
**Maintained By:** Development Team
