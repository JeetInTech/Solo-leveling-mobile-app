# Development Setup Guide

## Quick Start

### 1. Clone and Setup

```bash
git clone <your-repo-url>
cd "solo leveling mobile app"
```

### 2. Setup Supabase

1. Create a Supabase project at https://supabase.com
2. Go to SQL Editor and run:
   - `supabase/schema.sql`
   - `supabase/seed.sql`
3. Get your keys from Settings > API

### 3. Setup Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# Mac/Linux
source venv/bin/activate

pip install -r requirements.txt

# Copy and edit .env
copy .env.example .env
# Edit .env with your Supabase credentials

# Run server
uvicorn app.main:app --reload
```

Backend will run at http://localhost:8000

### 4. Setup Mobile App

```bash
cd mobile
npm install

# Copy and edit .env
copy .env.example .env
# Edit with your Supabase URL and backend URL

# Start Expo
npx expo start
```

Press `i` for iOS simulator or `a` for Android emulator.

---

## Directory Structure

```
solo leveling mobile app/
├── backend/              # FastAPI backend
│   ├── app/
│   │   ├── api/         # API endpoints
│   │   │   └── v1/
│   │   │       ├── endpoints/  # Route handlers
│   │   │       └── router.py
│   │   ├── core/        # Config, auth, database
│   │   ├── schemas/     # Pydantic models
│   │   ├── services/    # Business logic
│   │   └── main.py      # FastAPI app
│   ├── requirements.txt
│   └── .env
├── mobile/              # React Native app
│   ├── app/            # Expo Router screens
│   │   ├── auth/       # Login/signup
│   │   ├── home.tsx    # Main screen
│   │   └── _layout.tsx
│   ├── lib/            # Utilities
│   │   ├── supabase.ts
│   │   └── api.ts
│   ├── contexts/       # React contexts
│   ├── types/          # TypeScript types
│   ├── package.json
│   └── .env
├── supabase/           # Database
│   ├── schema.sql      # Tables and RLS
│   └── seed.sql        # Initial data
├── docs/               # Documentation
└── .github/            # CI/CD workflows
```

---

## Development Workflow

### Backend Development

1. **Create new endpoint:**
   - Add route handler in `backend/app/api/v1/endpoints/`
   - Import in `backend/app/api/v1/router.py`
   - Add Pydantic schemas in `backend/app/schemas/`

2. **Test endpoint:**
   ```bash
   # Run server
   uvicorn app.main:app --reload
   
   # Test with curl
   curl http://localhost:8000/api/v1/users/me \
     -H "Authorization: Bearer <token>"
   ```

3. **Auto-generated docs:**
   - OpenAPI: http://localhost:8000/docs
   - ReDoc: http://localhost:8000/redoc

### Mobile Development

1. **Create new screen:**
   - Add `.tsx` file in `mobile/app/`
   - Expo Router auto-generates routes

2. **Test on device:**
   ```bash
   npx expo start
   # Scan QR code with Expo Go app
   ```

3. **Debug:**
   - React DevTools: Press `m` in Expo terminal
   - Console logs: Press `j` to open debugger

---

## Common Tasks

### Add New Quest Type

1. Update `backend/app/services/quest_generator.py`
2. Add template in Supabase `quest_templates` table
3. Update mobile quest display in `mobile/app/home.tsx`

### Modify Leveling Formula

1. Edit `backend/app/services/leveling.py`
2. Update config in Supabase `config` table
3. Test with `POST /stats/recalculate`

### Add New Achievement

1. Insert badge in `badge_definitions` table
2. Add trigger logic in relevant endpoint
3. Update mobile achievements screen

---

## Testing

### Backend Tests

```bash
cd backend
pytest
pytest --cov=app tests/
```

### Mobile (Manual Testing)

1. **Auth Flow:**
   - Signup → Login → Logout
   - Invalid credentials
   - Token refresh

2. **Quest Flow:**
   - Generate quests
   - Start quest
   - Complete quest
   - Verify points awarded

3. **Leveling:**
   - Complete multiple quests
   - Check level up animation
   - Verify phase evolution

---

## Troubleshooting

### Backend Issues

**"Module not found" error:**
```bash
pip install -r requirements.txt
```

**Database connection error:**
- Check Supabase URL and keys in `.env`
- Verify Supabase project is active

**Import errors:**
```bash
# Make sure you're in venv
which python  # Should show venv path
```

### Mobile Issues

**"Cannot find module" error:**
```bash
cd mobile
rm -rf node_modules package-lock.json
npm install
```

**Expo won't start:**
```bash
npx expo start --clear
```

**TypeScript errors (during development):**
- Errors are expected until dependencies install
- Run `npm install` to resolve

**API connection fails:**
- Check `EXPO_PUBLIC_API_BASE_URL` in `.env`
- Verify backend is running
- Use computer's IP for device testing (not localhost)

---

## Environment Variables

### Backend Required

```
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_KEY=eyJxxx...
SUPABASE_SERVICE_KEY=eyJxxx...
SECRET_KEY=random-secret
JWT_SECRET=random-jwt-secret
```

### Mobile Required

```
EXPO_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
EXPO_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
```

### Optional (Both)

```
OPENAI_API_KEY=sk-xxx
GEMINI_API_KEY=xxx
SENTRY_DSN=https://xxx
```

---

## Code Style

### Backend (Python)

- Follow PEP 8
- Type hints for all functions
- Docstrings for complex logic

### Mobile (TypeScript)

- Use TypeScript strict mode
- Functional components with hooks
- Proper typing for all props

---

## Git Workflow

```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes and commit
git add .
git commit -m "feat: add new feature"

# Push and create PR
git push origin feature/new-feature
```

### Commit Message Format

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation
- `style:` - Formatting
- `refactor:` - Code restructuring
- `test:` - Tests
- `chore:` - Maintenance

---

## Next Steps

1. ✅ Run backend: `uvicorn app.main:app --reload`
2. ✅ Run mobile: `npx expo start`
3. ✅ Test signup and login
4. ✅ Generate quests
5. ✅ Complete a quest and verify points
6. 🚀 Start building features!

Need help? Check:
- API docs: http://localhost:8000/docs
- Supabase dashboard: https://app.supabase.com
- Expo docs: https://docs.expo.dev
