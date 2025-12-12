# Android Studio - Quick Reference

## 🚀 Quick Start
```bash
# Open Android Studio → Open → mobile/android
# Wait for Gradle sync → Click Run button
```

## 📱 Run Commands
```bash
# Via npm (recommended)
npm run android:studio

# Via Gradle
cd mobile/android && ./gradlew installDebug

# Via Expo
npm run android
```

## 🔨 Build Commands
```bash
# Build APK
npm run android:build

# Build AAB (Play Store)
npm run android:bundle

# Clean build
npm run android:clean

# Rebuild native code
npm run prebuild:clean
```

## 📂 Important Paths
- **Project Root**: `e:\Zen\projects\solo leveling mobile app\mobile\android`
- **APK Output**: `mobile/android/app/build/outputs/apk/release/`
- **AAB Output**: `mobile/android/app/build/outputs/bundle/release/`
- **Source Code**: `mobile/app/`, `mobile/components/`, `mobile/lib/`

## ⚙️ Configuration
- **Package**: `com.sololeveling.mobile`
- **Min SDK**: 24 (Android 7.0)
- **Target SDK**: 34 (Android 14)
- **New Arch**: ✅ Enabled
- **Hermes**: ✅ Enabled

## 🐛 Quick Fixes
```bash
# Gradle issues
cd mobile/android && ./gradlew clean && ./gradlew --refresh-dependencies

# Metro issues
npx react-native start --reset-cache

# Dependencies issues
cd mobile && npm install && npm run prebuild

# Cache issues
cd mobile/android && ./gradlew clean && cd .. && npm run android:clean
```

## 🔐 Keystore Location
```
mobile/android/app/debug.keystore
```

## 📊 SDK Requirements
- Android SDK 24-35
- Build Tools 35.0.0
- NDK 26.1.10909125
- Java JDK 17

## 🎯 Status: ✅ READY FOR ANDROID STUDIO
