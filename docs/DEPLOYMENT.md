# Deployment Guide

## Prerequisites

- Supabase account
- Render/Railway/Fly account (for backend)
- Expo account (for mobile deployment)
- OpenAI/Gemini API key (optional)

## Step 1: Setup Supabase

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Run the schema and seed SQL files:
   - Go to SQL Editor in Supabase dashboard
   - Copy and paste contents of `supabase/schema.sql`
   - Execute the query
   - Copy and paste contents of `supabase/seed.sql`
   - Execute the query
3. Note your Supabase URL and keys from Settings > API

## Step 2: Deploy Backend (FastAPI)

### Option A: Deploy to Render

1. Create account at [render.com](https://render.com)
2. Create new Web Service
3. Connect your GitHub repository
4. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables:
   ```
   SUPABASE_URL=your-supabase-url
   SUPABASE_KEY=your-anon-key
   SUPABASE_SERVICE_KEY=your-service-role-key
   SECRET_KEY=generate-random-secret
   JWT_SECRET=generate-random-jwt-secret
   OPENAI_API_KEY=your-openai-key (optional)
   ENVIRONMENT=production
   ```
6. Deploy!

### Option B: Deploy to Railway

```bash
cd backend
railway login
railway init
railway add
railway up
```

Add environment variables via Railway dashboard.

### Option C: Deploy to Fly.io

```bash
cd backend
fly auth login
fly launch
fly secrets set SUPABASE_URL=xxx SUPABASE_KEY=xxx ...
fly deploy
```

## Step 3: Deploy Mobile App

### Development Build

```bash
cd mobile
cp .env.example .env
# Edit .env with your Supabase and API URLs
npm install
npx expo start
```

### Production Build (iOS)

```bash
eas build --platform ios --profile production
eas submit --platform ios
```

### Production Build (Android)

```bash
eas build --platform android --profile production
eas submit --platform android
```

## Step 4: Configure EAS (Expo Application Services)

1. Install EAS CLI: `npm install -g eas-cli`
2. Login: `eas login`
3. Configure project: `eas build:configure`
4. Update `eas.json`:

```json
{
  "build": {
    "production": {
      "env": {
        "EXPO_PUBLIC_SUPABASE_URL": "your-url",
        "EXPO_PUBLIC_SUPABASE_ANON_KEY": "your-key",
        "EXPO_PUBLIC_API_BASE_URL": "your-backend-url"
      }
    }
  }
}
```

## Step 5: Setup Monitoring

### Sentry (Error Tracking)

1. Create account at [sentry.io](https://sentry.io)
2. Add DSN to backend environment variables
3. Errors will be automatically tracked

### Firebase Analytics (Mobile)

1. Create Firebase project
2. Add `google-services.json` (Android) and `GoogleService-Info.plist` (iOS)
3. Configure in `app.json`

## Environment Variables Reference

### Backend (.env)

```
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_KEY=eyJxxx...
SUPABASE_SERVICE_KEY=eyJxxx...
SECRET_KEY=random-secret-key
JWT_SECRET=random-jwt-secret
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=10080
OPENAI_API_KEY=sk-xxx (optional)
GEMINI_API_KEY=xxx (optional)
REDIS_URL=redis://localhost:6379 (optional)
SENTRY_DSN=https://xxx@sentry.io/xxx (optional)
ENVIRONMENT=production
```

### Mobile (.env)

```
EXPO_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
EXPO_PUBLIC_API_BASE_URL=https://your-backend.render.com/api/v1
```

## Testing Production Deployment

1. Test backend health: `curl https://your-backend.com/health`
2. Test API: `curl https://your-backend.com/api/v1/`
3. Download mobile app and test auth flow
4. Complete a quest and verify points are awarded
5. Check leaderboard updates in real-time

## Troubleshooting

### Backend won't start
- Check all environment variables are set
- Verify Supabase connection
- Check logs: `railway logs` or Render dashboard

### Mobile app can't connect
- Verify API_BASE_URL in .env
- Check CORS settings in backend
- Test API endpoint in browser

### Database errors
- Verify schema is applied correctly
- Check RLS policies are enabled
- Ensure service role key is used for admin operations

## Scaling Considerations

- **Database**: Supabase auto-scales; upgrade plan as needed
- **Backend**: Increase instances on Render/Railway
- **Mobile**: CDN for static assets via Supabase Storage
- **Redis**: Add Redis for caching if >10k users
- **Edge Functions**: Move heavy operations to Supabase Edge Functions

## Security Checklist

- [ ] All API keys are environment variables
- [ ] JWT secrets are random and strong
- [ ] Supabase RLS is enabled
- [ ] CORS is configured for your domains only
- [ ] Rate limiting is enabled
- [ ] Sentry is configured for error tracking
- [ ] HTTPS is enforced everywhere
