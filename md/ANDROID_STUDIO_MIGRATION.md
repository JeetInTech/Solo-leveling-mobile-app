# Android Studio Migration Guide - Solo Leveling Mobile App

## ✅ Migration Complete!

Your React Native Expo project has been successfully migrated to work with Android Studio.

---

## 📁 What Was Done

### 1. **Generated Native Android Code**
- Created `mobile/android/` folder with complete Android project structure
- Generated Gradle build files
- Created Android manifest and configuration files
- Set up Android resources and assets

### 2. **Created Android Studio Configuration**
- Added IDE settings in `mobile/android/.idea/`
- Configured Gradle wrapper
- Set up project structure for Android Studio
- Enabled new React Native architecture

### 3. **Updated Package Scripts**
Added new npm scripts to `package.json`:
```json
"android:studio": "react-native run-android"    // Run via Android Studio
"android:build": "cd android && ./gradlew assembleRelease"  // Build APK
"android:clean": "cd android && ./gradlew clean"  // Clean build
"android:bundle": "cd android && ./gradlew bundleRelease"  // Build AAB
```

---

## 🚀 How to Open in Android Studio

### Step 1: Launch Android Studio
1. Open **Android Studio**
2. Click **"Open an Existing Project"**
3. Navigate to: `e:\Zen\projects\solo leveling mobile app\mobile\android`
4. Click **"OK"**

### Step 2: Wait for Gradle Sync
- Android Studio will automatically sync Gradle files
- This may take 5-10 minutes on first open
- You'll see progress at the bottom of the window

### Step 3: Configure SDK
If prompted:
1. Install Android SDK Platform 35
2. Install Build Tools 35.0.0
3. Install NDK 26.1.10909125
4. Install CMake (if needed)

---

## 🏃 Running the App

### Method 1: Using Android Studio (Recommended)
1. Connect an Android device via USB (enable USB debugging)
   OR start an Android emulator
2. Click the **"Run"** button (green play icon)
3. Select your device/emulator
4. App will build and launch

### Method 2: Using Command Line
```bash
# In the mobile directory
npm run android:studio
```

### Method 3: Using Expo Dev Client
```bash
npm run android
```

---

## 🔧 Common Tasks

### Build Release APK
```bash
cd mobile
npm run android:build
```
APK location: `mobile/android/app/build/outputs/apk/release/app-release.apk`

### Build Release AAB (for Play Store)
```bash
cd mobile
npm run android:bundle
```
AAB location: `mobile/android/app/build/outputs/bundle/release/app-release.aab`

### Clean Build
```bash
cd mobile
npm run android:clean
```

### Rebuild Native Code
```bash
cd mobile
npm run prebuild:clean
```

---

## 📱 Project Structure

```
mobile/
├── android/                    # Native Android code (Android Studio)
│   ├── app/
│   │   ├── src/
│   │   │   └── main/
│   │   │       ├── AndroidManifest.xml
│   │   │       ├── java/
│   │   │       └── res/
│   │   └── build.gradle       # App-level build config
│   ├── gradle/                # Gradle wrapper
│   ├── .idea/                 # Android Studio settings
│   ├── build.gradle           # Project-level build config
│   └── settings.gradle        # Gradle settings
├── app/                       # React Native source code
├── assets/                    # App assets
├── components/                # React components
├── lib/                       # Services and utilities
└── package.json
```

---

## ⚙️ Configuration Details

### App Configuration
- **Package Name**: `com.sololeveling.mobile`
- **App Name**: Solo Leveling
- **Version**: 1.0.0 (versionCode: 1)
- **Min SDK**: 24 (Android 7.0)
- **Target SDK**: 34 (Android 14)
- **Compile SDK**: 35

### Enabled Features
- ✅ New React Native Architecture (enabled)
- ✅ Hermes JS Engine (enabled)
- ✅ AndroidX (enabled)
- ✅ Jetifier (enabled)
- ✅ R8 Code Shrinker (enabled)
- ✅ GIF Support (enabled)
- ✅ WebP Support (enabled)

### Permissions
- `ACTIVITY_RECOGNITION` - For fitness tracking
- `INTERNET` - For API calls
- `ACCESS_NETWORK_STATE` - For network status

---

## 🐛 Troubleshooting

### Issue: Gradle sync failed
**Solution:**
```bash
cd mobile/android
./gradlew clean
./gradlew --refresh-dependencies
```

### Issue: SDK not found
**Solution:**
1. Open Android Studio → **Tools** → **SDK Manager**
2. Install required SDK versions (24, 34, 35)
3. Restart Android Studio

### Issue: NDK not found
**Solution:**
```bash
# In Android Studio SDK Manager
# Check "Show Package Details"
# Install NDK 26.1.10909125
```

### Issue: Metro bundler not starting
**Solution:**
```bash
cd mobile
npx react-native start --reset-cache
```

### Issue: App crashes on launch
**Solution:**
1. Check `adb logcat` for errors
2. Ensure all dependencies are installed:
   ```bash
   cd mobile
   npm install
   ```
3. Clean and rebuild:
   ```bash
   npm run android:clean
   npm run android:studio
   ```

### Issue: Cannot find module '@expo/...'
**Solution:**
```bash
cd mobile
npm install
npm run prebuild
```

---

## 🔐 Signing the App (for Release)

### Generate Keystore
```bash
cd mobile/android/app
keytool -genkeypair -v -storetype PKCS12 -keystore solo-leveling-release.keystore -alias solo-leveling -keyalg RSA -keysize 2048 -validity 10000
```

### Configure Signing in `android/app/build.gradle`
```gradle
signingConfigs {
    release {
        storeFile file('solo-leveling-release.keystore')
        storePassword 'your-password'
        keyAlias 'solo-leveling'
        keyPassword 'your-password'
    }
}

buildTypes {
    release {
        signingConfig signingConfigs.release
        // ... other config
    }
}
```

---

## 📊 Build Variants

Android Studio creates multiple build variants:

### Debug
- **Purpose**: Development and testing
- **Signing**: Auto-signed with debug keystore
- **ProGuard**: Disabled
- **Debuggable**: Yes

### Release
- **Purpose**: Production deployment
- **Signing**: Requires release keystore
- **ProGuard/R8**: Enabled
- **Debuggable**: No

To switch variants in Android Studio:
1. **View** → **Tool Windows** → **Build Variants**
2. Select desired variant from dropdown

---

## 🎯 Next Steps

1. **Open in Android Studio**: Follow "How to Open" section above
2. **Run on Device**: Connect device and click Run
3. **Test Features**: Ensure all app features work correctly
4. **Build Release**: Create signed APK/AAB for distribution

---

## 📦 Dependencies Management

### Adding Native Modules
After adding a new native module:
```bash
cd mobile
npm install <package-name>
npx expo prebuild --clean
```

### Updating Dependencies
```bash
cd mobile
npm update
npx expo prebuild --clean
```

---

## 🔄 Reverting to Expo-Only Mode

If you need to go back to Expo-only development:
```bash
cd mobile
rm -rf android
git checkout android/.gitignore
```

Then use Expo Go app for testing.

---

## 📚 Additional Resources

- [Android Studio Documentation](https://developer.android.com/studio)
- [React Native Android Setup](https://reactnative.dev/docs/environment-setup)
- [Expo Prebuild Guide](https://docs.expo.dev/workflow/prebuild/)
- [Gradle Build Configuration](https://developer.android.com/studio/build)

---

## ✨ Features Available in Android Studio

1. **Native Debugging**: Set breakpoints in Java/Kotlin code
2. **Layout Inspector**: Inspect Android view hierarchy
3. **Profiler**: Monitor CPU, memory, and network
4. **Logcat**: View detailed logs in real-time
5. **APK Analyzer**: Analyze APK size and contents
6. **Version Control**: Git integration
7. **Refactoring Tools**: Rename, extract, inline
8. **Code Completion**: IntelliSense for Android code

---

## 🎉 Success!

Your Solo Leveling mobile app is now fully configured for Android Studio development!

**Test your setup:**
1. Open project in Android Studio
2. Wait for Gradle sync
3. Run on emulator/device
4. Verify app launches successfully

For issues or questions, refer to the troubleshooting section above.
