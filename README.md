# Solo Leveling Mobile App

A gamified habit and growth tracking app inspired by Solo Leveling, with unlimited progression, AI-generated quests, and real-time competition.

## Project Structure

```
/
├── backend/              # FastAPI backend
├── mobile/              # React Native (Expo) app
├── supabase/            # Database schema and migrations
└── docs/                # Additional documentation
```

## Tech Stack

- **Backend**: FastAPI + Python
- **Mobile**: React Native (Expo)
- **Database**: Supabase (Postgres + Auth + Realtime + Storage)
- **AI**: OpenAI/Gemini for quest generation
- **Analytics**: Firebase Analytics / Mixpanel
- **Monitoring**: Sentry

## Features

- Unlimited leveling system with phase evolution
- AI-generated daily quests with adaptive difficulty
- Behavior-driven stat evolution (Strength, Discipline, Intelligence, Vitality, Focus, Skill)
- Combo and streak systems with hidden multipliers
- Virtual avatar with TTS and mood states
- Global leaderboard with weekly tournaments
- Shadow Log (quest history) and Power Graph (stat trends)
- Secret challenges and achievements
- Optional sensor integration (HealthKit, Google Fit)

## Quick Start

### Prerequisites

- Node.js 18+
- Python 3.11+
- Expo CLI
- Supabase account

### Setup

1. **Clone and install dependencies**

```bash
# Backend
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Mobile
cd mobile
npm install
```

2. **Configure environment variables**

Copy `.env.example` to `.env` in both `backend/` and `mobile/` and fill in:
- Supabase URL and keys
- OpenAI/Gemini API key (optional)
- Firebase config

3. **Setup Supabase**

```bash
cd supabase
# Run migrations via Supabase CLI or dashboard
```

4. **Run development servers**

```bash
# Backend
cd backend
uvicorn app.main:app --reload

# Mobile
cd mobile
npx expo start
```

## MVP Roadmap

- **Phase 0** (2-4 weeks): Core auth, quest player, basic leveling
- **Phase 1** (6-10 weeks): AI quests, combos, streaks, avatar, achievements
- **Phase 2** (4-8 weeks): Tournaments, sensors, realtime leaderboard
- **Phase 3**: Scale, polish, analytics

## Documentation

See `/docs` folder for:
- API documentation
- Database schema
- Game mechanics formulas
- Deployment guide

## License

MIT
