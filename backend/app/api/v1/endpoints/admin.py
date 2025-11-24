from fastapi import APIRouter, Depends, HTTPException, status
from app.core.auth import get_current_user_id
from app.core.supabase import supabase_admin

router = APIRouter()

ADMIN_USER_IDS = []

def is_admin(user_id: str = Depends(get_current_user_id)):
    if user_id not in ADMIN_USER_IDS and len(ADMIN_USER_IDS) > 0:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    return user_id

@router.post("/tournament/start")
async def start_tournament(admin_id: str = Depends(is_admin)):
    from datetime import datetime, timedelta
    
    now = datetime.utcnow()
    end_time = now + timedelta(days=7)
    
    tournament = supabase_admin.table("tournaments").insert({
        "start_at": now.isoformat(),
        "end_at": end_time.isoformat(),
        "status": "active",
        "participants": [],
        "winners": []
    }).execute()
    
    return tournament.data[0]

@router.post("/tournament/{tournament_id}/end")
async def end_tournament(tournament_id: str, admin_id: str = Depends(is_admin)):
    tournament = supabase_admin.table("tournaments") \
        .select("*") \
        .eq("id", tournament_id) \
        .execute()
    
    if not tournament.data:
        raise HTTPException(status_code=404, detail="Tournament not found")
    
    leaderboard = supabase_admin.table("leaderboard_entries") \
        .select("*") \
        .order("total_points", desc=True) \
        .limit(20) \
        .execute()
    
    winners = []
    for idx, entry in enumerate(leaderboard.data, 1):
        winners.append({
            "rank": idx,
            "user_id": entry["user_id"],
            "points": entry["total_points"]
        })
        
        if idx <= 3:
            config = supabase_admin.table("config") \
                .select("*") \
                .eq("key", "tournaments") \
                .execute()
            
            if config.data:
                rewards = config.data[0]["value"].get("rewards", {})
                reward = rewards.get(str(idx), {})
                
                if reward:
                    supabase_admin.table("achievements").insert({
                        "user_id": entry["user_id"],
                        "name": reward.get("title", f"Rank {idx}"),
                        "badge_id": "tournament_winner",
                        "meta": {"tournament_id": tournament_id, "rank": idx}
                    }).execute()
    
    supabase_admin.table("tournaments") \
        .update({
            "status": "completed",
            "winners": winners
        }) \
        .eq("id", tournament_id) \
        .execute()
    
    return {"tournament_id": tournament_id, "winners": winners}

@router.post("/seed-secret-challenge")
async def seed_secret_challenge(user_id: str, admin_id: str = Depends(is_admin)):
    import random
    
    config = supabase_admin.table("config") \
        .select("*") \
        .eq("key", "secret_challenges") \
        .execute()
    
    min_points = 10
    max_points = 30
    
    if config.data:
        params = config.data[0]["value"]
        min_points = params.get("min_points", 10)
        max_points = params.get("max_points", 30)
    
    secret_quests = [
        {"title": "Hidden Path", "description": "Complete 5 quests without looking at your stats"},
        {"title": "Shadow Strike", "description": "Complete a quest in under 50% of target time"},
        {"title": "Persistence", "description": "Complete a quest after failing it once"},
        {"title": "Early Bird", "description": "Complete all quests before noon"},
    ]
    
    quest = random.choice(secret_quests)
    points = random.randint(min_points, max_points)
    
    result = supabase_admin.table("quests").insert({
        "user_id": user_id,
        "title": quest["title"],
        "description": quest["description"],
        "reward_points": points,
        "difficulty": 4,
        "source": "secret",
        "status": "pending"
    }).execute()
    
    return result.data[0]
