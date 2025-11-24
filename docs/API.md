# API Documentation

Base URL: `https://your-backend.com/api/v1`

All authenticated endpoints require Bearer token in Authorization header:
```
Authorization: Bearer <jwt_token>
```

---

## Authentication

### POST /auth/signup
Create a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "username": "hunter123"
}
```

**Response:** 200 OK
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com"
  },
  "session": {
    "access_token": "jwt_token",
    "refresh_token": "refresh_token"
  }
}
```

### POST /auth/login
Login with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Response:** 200 OK (same as signup)

---

## Users

### GET /users/me
Get current user profile.

**Response:** 200 OK
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "username": "hunter123",
  "created_at": "2024-01-01T00:00:00Z",
  "avatar_config": {
    "mood": "neutral",
    "skin": "default"
  },
  "timezone": "UTC",
  "sensor_permissions": {
    "steps": false,
    "sleep": false
  }
}
```

### PATCH /users/me
Update current user profile.

**Request Body:**
```json
{
  "username": "newhunter",
  "avatar_config": {
    "mood": "proud",
    "skin": "warrior"
  }
}
```

---

## Quests

### GET /quests/today
Get today's quests.

**Response:** 200 OK
```json
[
  {
    "id": "uuid",
    "title": "Morning Workout",
    "description": "Complete 30 minutes of exercise",
    "target_duration_sec": 1800,
    "reward_points": 15,
    "difficulty": 2,
    "status": "pending",
    "stat_target": "strength"
  }
]
```

### POST /quests/assign
Generate and assign daily quests.

**Request Body (optional):**
```json
{
  "behavior_answers": {
    "wake_time": "06:30",
    "study_duration": 60,
    "exercised": true
  }
}
```

**Response:** 200 OK
```json
{
  "quests": [...],
  "count": 8
}
```

### POST /quests/create
Create a custom quest.

**Request Body:**
```json
{
  "title": "Practice Guitar",
  "description": "Practice for 30 minutes",
  "target_duration_sec": 1800,
  "reward_points": 12,
  "difficulty": 2,
  "stat_target": "skill"
}
```

### POST /quests/{quest_id}/start
Start a quest timer.

**Response:** 200 OK
```json
{
  "status": "started",
  "quest": {...}
}
```

### POST /quests/{quest_id}/complete
Complete a quest and award points.

**Request Body:**
```json
{
  "start_time": "2024-01-01T10:00:00Z",
  "complete_time": "2024-01-01T10:30:00Z",
  "behavior_answers": {},
  "sensors_snapshot": {}
}
```

**Response:** 200 OK
```json
{
  "points_awarded": 18,
  "combo_index": 3,
  "streak_days": 7,
  "level_changed": true,
  "phase_changed": false,
  "new_level": 11,
  "new_phase": "human",
  "perfect_day": false
}
```

---

## Stats

### GET /stats/me
Get current user stats.

**Response:** 200 OK
```json
{
  "user_id": "uuid",
  "strength": 45,
  "discipline": 38,
  "intelligence": 52,
  "vitality": 30,
  "focus": 41,
  "skill": 35,
  "total_points": 2450,
  "level": 15,
  "phase": "human",
  "level_progress": 0.65
}
```

### POST /stats/recalculate
Recalculate stats from task logs (admin/debug).

### GET /stats/history
Get task completion history.

**Query Parameters:**
- `limit` (default: 50)
- `offset` (default: 0)

### GET /stats/shadow-log
Get event history.

**Query Parameters:**
- `limit` (default: 100)
- `offset` (default: 0)
- `event_type` (optional filter)

### GET /stats/power-graph
Get stat trends for graph visualization.

**Query Parameters:**
- `days` (default: 30)

**Response:** 200 OK
```json
{
  "data": [
    {
      "timestamp": "2024-01-01T12:00:00Z",
      "payload": {
        "points": 15,
        "new_total": 2450
      }
    }
  ],
  "period_days": 30
}
```

---

## Leaderboard

### GET /leaderboard/global
Get global leaderboard.

**Query Parameters:**
- `limit` (default: 100)

**Response:** 200 OK
```json
[
  {
    "user_id": "uuid",
    "username": "topplayer",
    "level": 50,
    "total_points": 15000,
    "rank": 1
  }
]
```

### GET /leaderboard/weekly
Get weekly tournament leaderboard.

### GET /leaderboard/my-rank
Get current user's rank.

**Response:** 200 OK
```json
{
  "rank": 42,
  "total_users": 1000,
  "percentile": 95.8
}
```

---

## Achievements

### GET /achievements/me
Get user's achievements.

**Response:** 200 OK
```json
[
  {
    "id": "uuid",
    "name": "Perfect Day",
    "badge_id": "perfect_day",
    "earned_at": "2024-01-01T23:59:00Z"
  }
]
```

### GET /achievements/badges
Get all available badges.

---

## Avatar

### POST /avatar/speak
Trigger avatar message.

**Request Body:**
```json
{
  "event_type": "level_up",
  "context": {"new_level": 11}
}
```

**Response:** 200 OK
```json
{
  "message": "Excellent work! You've grown stronger!",
  "mood": "proud",
  "tts_enabled": true
}
```

### GET /avatar/state
Get avatar current state.

### PATCH /avatar/state
Update avatar mood/skin.

---

## Admin (Protected)

### POST /admin/tournament/start
Start a new tournament.

### POST /admin/tournament/{tournament_id}/end
End tournament and award winners.

### POST /admin/seed-secret-challenge
Create a secret challenge for a user.

**Request Body:**
```json
{
  "user_id": "uuid"
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "detail": "Error message"
}
```

### 401 Unauthorized
```json
{
  "detail": "Invalid authentication credentials"
}
```

### 403 Forbidden
```json
{
  "detail": "Admin access required"
}
```

### 404 Not Found
```json
{
  "detail": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "detail": "Internal server error"
}
```
