# Game Mechanics & Formulas

## Leveling System

### Points Required per Level

The leveling system uses a tiered approach for early levels, transitioning to exponential growth:

**Tier 1 (Levels 1-20):**
```
points_required = 10
```

**Tier 2 (Levels 21-40):**
```
points_required = 20
```

**Tier 3 (Levels 41-60):**
```
points_required = 30
```

**Tier 4 (Levels 61+):**
```
points_required = 50 × (1.05 ^ (level - 61))
```

**Example progression:**
- Level 1 → 2: 10 points
- Level 10 → 11: 10 points
- Level 20 → 21: 20 points
- Level 40 → 41: 30 points
- Level 60 → 61: 50 points
- Level 70 → 71: ~81 points
- Level 100 → 101: ~279 points
- Level 150 → 151: ~1,522 points

### Phase Evolution

Phases unlock at specific level thresholds and provide passive bonuses:

| Phase | Min Level | Passive Bonuses |
|-------|-----------|-----------------|
| Infant | 1 | None |
| Human | 10 | +2 flat points per task |
| Warrior | 30 | +5% XP multiplier |
| Monarch | 60 | +10% streak multiplier bonus |
| Demigod | 100 | +15% XP, +5 flat points |
| God | 150 | +25% XP, +10 flat points |
| Beyond | 200 | +50% XP, +20 flat points, +20% streak bonus |

---

## Quest Points System

### Base Points

Each quest has a base reward (typically 10-30 points based on difficulty).

### Time-Based Calculation

If quest has a target duration:

```python
if elapsed_time <= target_time:
    points = base_points  # Full points
else:
    ratio = target_time / elapsed_time
    points = max(1, base_points × ratio)  # Partial points
```

**Example:**
- Base points: 20
- Target time: 30 minutes
- Completed in 45 minutes
- Points awarded: 20 × (30/45) = 13 points

---

## Combo System

### Combo Activation

Combos activate after completing N tasks in a row (default: 3).

### Combo Bonus Formula

```python
combo_threshold = 3
combo_multiplier = 0.05  # 5% per combo
max_combo = 10

if combo_count >= combo_threshold:
    effective_combo = min(combo_count, max_combo)
    bonus = base_points × (1 + (effective_combo - threshold) × multiplier)
```

**Example:**
- Base points: 20
- Combo index: 5
- Bonus: 20 × (1 + (5 - 3) × 0.05) = 20 × 1.10 = 22 points

**Combo Progression:**
- 3 tasks: +5% (+1 point on 20)
- 5 tasks: +10% (+2 points on 20)
- 7 tasks: +15% (+3 points on 20)
- 10 tasks: +20% (+4 points on 20, capped)

---

## Streak System

### Streak Tracking

- Increments by 1 for each consecutive day with at least 1 completed quest
- Breaks if a day is missed (no completions)
- Best streak is tracked separately

### Hidden Streak Multiplier

```python
daily_boost = 0.01  # 1% per day
cap_days = 30

effective_days = min(streak_days, cap_days)
multiplier = 1.0 + (effective_days × daily_boost)
```

**Example:**
- 7-day streak: 1.07× multiplier (+7%)
- 30-day streak: 1.30× multiplier (+30%, capped)
- 50-day streak: Still 1.30× (capped at 30 days)

### Streak Milestone Titles

| Streak Days | Title | Badge |
|-------------|-------|-------|
| 3 | Consistent | streak_3 |
| 7 | Dedicated | streak_7 |
| 30 | Unstoppable | streak_30 |
| 100 | Legendary | streak_100 |

---

## Final Points Calculation

The complete formula for points awarded:

```python
# 1. Base points (from quest)
points = quest.reward_points

# 2. Time adjustment
if target_duration > 0:
    if elapsed <= target:
        points = base_points
    else:
        points = base_points × (target / elapsed)

# 3. Combo bonus
if combo_index >= 3:
    points = points × (1 + (min(combo_index, 10) - 3) × 0.05)

# 4. Streak multiplier
streak_mult = 1.0 + (min(streak_days, 30) × 0.01)
points = points × streak_mult

# 5. Phase bonuses
if phase == "human":
    points += 2
elif phase == "warrior":
    points = points × 1.05
elif phase == "monarch":
    points = points × streak_mult × 1.10
elif phase == "demigod":
    points = points × 1.15 + 5
elif phase == "god":
    points = points × 1.25 + 10
elif phase == "beyond":
    points = points × 1.50 × streak_mult × 1.20 + 20

# 6. Round down
final_points = floor(points)
```

**Example calculation:**
- Base quest: 20 points
- Completed on time
- Combo index: 4
- Streak: 10 days
- Phase: Warrior

```
points = 20
points = 20 × 1.05 (combo)
points = 21 × 1.10 (streak)
points = 23.1 × 1.05 (warrior phase)
final = 24 points
```

---

## Perfect Day Bonus

If all daily quests are completed:
- Award Perfect Day achievement
- Grant +5 stat points (configurable)
- Badge awarded once per day

---

## Behavior-Driven Stat Evolution

### Pattern Recognition Rules

Rules trigger when patterns are detected over a sliding window (default: 7 days).

**Example rules:**

| Behavior | Threshold | Window | Stat | Points |
|----------|-----------|--------|------|--------|
| Wake before 7 AM | 3 occurrences | 7 days | Discipline | +1 |
| Study 60+ min | 3 occurrences | 7 days | Intelligence | +1 |
| Exercise daily | 3 occurrences | 7 days | Strength | +1 |

### Implementation

Check patterns daily at midnight or on-demand:

```python
if count_wake_before_7am(last_7_days) >= 3:
    stats.discipline += 1
```

---

## Adaptive Difficulty

### Success Rate Calculation

```python
window = last_7_days
success_rate = completed_on_time / total_quests
```

### Difficulty Adjustment

- If success_rate < 50%: Decrease difficulty by 1
- If success_rate > 85%: Increase difficulty by 1
- Otherwise: Maintain current difficulty

AI quest generator uses adjusted difficulty for next day's quests.

---

## Secret Challenges

### Spawn Probability

- 15% chance per day (configurable)
- Reward: 10-30 points (random)
- Badge: secret_finder

### Examples

- "Complete 5 quests without checking stats"
- "Finish a quest in under 50% of target time"
- "Complete all quests before noon"

---

## Tournament Scoring

### Weekly Rankings

- Based on total_points accumulated during tournament period
- Tie-breaker: Fastest completion time
- Top 20 players receive rewards

### Rewards

| Rank | Title | Points Bonus |
|------|-------|--------------|
| 1st | Champion | +500 |
| 2nd | Runner-up | +300 |
| 3rd | Third Place | +200 |

---

## Leaderboard Ranking

### Global Rank

Sort by:
1. total_points (descending)
2. level (descending)
3. created_at (ascending, earlier = higher rank)

### Percentile Calculation

```python
percentile = (1 - rank / total_users) × 100
```

Example: Rank 42 out of 1000 users = 95.8th percentile

---

## Configuration Values

All formulas use values from the `config` table, allowing live tuning without deployment:

```json
{
  "leveling": {
    "base_points": 10,
    "growth_factor": 1.05
  },
  "combo": {
    "threshold": 3,
    "multiplier": 0.05,
    "max_combo": 10
  },
  "streak": {
    "daily_boost": 0.01,
    "cap_days": 30
  }
}
```

Update via database to instantly change game balance.
