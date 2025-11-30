from fastapi import APIRouter
from app.api.v1.endpoints import auth, users, quests, stats, leaderboard, achievements, admin, avatar, ai_enhanced, advanced_quests

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(ai_enhanced.router, prefix="/ai", tags=["ai-enhanced"])
api_router.include_router(quests.router, prefix="/quests", tags=["quests"])
api_router.include_router(advanced_quests.router, prefix="/quests", tags=["advanced-quests"])  # Changed from /quests/advanced to /quests
api_router.include_router(stats.router, prefix="/stats", tags=["stats"])
api_router.include_router(leaderboard.router, prefix="/leaderboard", tags=["leaderboard"])
api_router.include_router(achievements.router, prefix="/achievements", tags=["achievements"])
api_router.include_router(avatar.router, prefix="/avatar", tags=["avatar"])
api_router.include_router(admin.router, prefix="/admin", tags=["admin"])
