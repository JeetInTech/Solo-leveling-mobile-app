# SDK 52 Setup & Fixes

## Issues Fixed
- White/blank screen on localhost:8081
- SDK version incompatibility (project was using SDK 52, Expo Go was SDK 54)
- Supabase dependency causing errors

## Changes Made

### 1. Created Entry Point
Created `index.js` with:
```javascript
import 'expo-router/entry';
```

### 2. Updated package.json
Changed `main` field from `"expo-router"` to `"index.js"`

### 3. Downgraded Packages to SDK 52 Compatible Versions
Updated the following packages in `package.json`:
- `@react-native-async-storage/async-storage`: 2.2.0 → 1.23.1
- `expo-linear-gradient`: ~15.0.7 → ~14.0.2
- `expo-notifications`: ~0.32.13 → ~0.29.14
- `expo-secure-store`: ~15.0.7 → ~14.0.1
- `expo-status-bar`: ~3.0.8 → ~2.0.1
- `react-native-gesture-handler`: ~2.28.0 → ~2.20.2
- `react-native-reanimated`: ~4.1.1 → ~3.16.1
- `react-native-safe-area-context`: ~5.6.0 → 4.12.0
- `react-native-screens`: ~4.16.0 → ~4.4.0
- `react-native-svg`: 15.12.1 → 15.8.0
- `react-native-web`: ^0.21.0 → ~0.19.13

### 4. Removed Supabase Dependencies
Modified files to work without Supabase backend:

#### AuthContext.tsx
- Removed Supabase auth imports
- Added mock authentication with auto-login
- Mock user: `{ id: 'mock-user-123', email: 'demo@example.com' }`

#### lib/api.ts
- Removed Supabase session token injection
- Added mock API response interceptor for offline testing
- Returns mock data for `/stats/me` and `/quests/today`

#### app/auth/signup.tsx
- Removed direct API call to backend
- Now uses mock auth from AuthContext

### 5. Created .env File
```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
EXPO_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
```

## Mock Data Provided
- **User Stats**: Level 12, Bronze phase, 1250 total points
- **Daily Quests**: 
  - Morning Workout (50 pts)
  - Study Session (75 pts)
  - Meditation (30 pts)

## How to Run
```bash
cd mobile
npm install
npx expo start -c
```

Then open http://localhost:8081 in browser or scan QR code with Expo Go (SDK 52).

## Result
✅ App loads successfully with mock data
✅ No backend or Supabase required
✅ All UI components visible and functional
✅ Compatible with SDK 52 Expo Go app
