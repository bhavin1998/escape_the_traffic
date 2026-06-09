# 🚗 Escape the Traffic

An endless top-down arcade game for **Android**. Weave your car upward through
a never-ending, ever-changing highway of traffic. Drag anywhere to steer, find
the fastest gap, and survive as the road gets faster and denser. Built with
**React Native (CLI, no Expo)** and **react-native-game-engine**.

Fully playable **offline**. An optional Node backend powers a global leaderboard.

```
escape_the_traffic/
├── application/   # React Native Android game
└── backend/       # Optional Express leaderboard server
```

## Gameplay

- **Drag anywhere** to steer left/right (smooth analog control).
- Traffic spawns in waves that always leave at least one passable lane.
- Speed and density ramp up the longer you survive. Score = distance.
- Best score + recent runs are saved on-device. Submit to the global board when online.

---

## Run the game (development)

Requirements: **Node ≥ 22**, **JDK 17**, Android Studio + SDK, an emulator or a
USB device with USB debugging on. (You already have Node 24.)

```powershell
cd application
npm install            # already done

# Terminal 1 — Metro bundler
npm start

# Terminal 2 — build & install the debug app on a running emulator/device
npm run android
```

## Run the leaderboard backend (optional)

```powershell
cd backend
npm install
npm start              # http://localhost:4000  (emulator: http://10.0.2.2:4000)
```

The game points at `http://10.0.2.2:4000` by default (works on the Android
emulator). For a real device, set your PC's LAN IP in
`application/src/config.js` → `LEADERBOARD_URL`, or set it to `''` to disable the
global board entirely. See [backend/README.md](backend/README.md).

---

## 📦 Generate the release APK

> The project ships signed with the **debug** keystore so the command below works
> immediately for sideloading/testing. For a Google Play release, generate your
> own keystore first (see the section after).

From the `application/android` folder:

```powershell
cd application\android
.\gradlew assembleRelease
```

The installable APK is written to:

```
application\android\app\build\outputs\apk\release\app-release.apk
```

Install it on a connected device with:

```powershell
adb install -r app\build\outputs\apk\release\app-release.apk
```

### Build an AAB (for the Play Store)

```powershell
cd application\android
.\gradlew bundleRelease
# -> app\build\outputs\bundle\release\app-release.aab
```

### Ship with your OWN signing key (recommended for Play Store)

1. Generate a keystore (keep it safe — you need it for every future update):

   ```powershell
   keytool -genkeypair -v -storetype PKCS12 -keystore my-release-key.keystore `
     -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
   ```

2. Put it in `application\android\app\` and add credentials to
   `application\android\gradle.properties`:

   ```
   MYAPP_UPLOAD_STORE_FILE=my-release-key.keystore
   MYAPP_UPLOAD_KEY_ALIAS=my-key-alias
   MYAPP_UPLOAD_STORE_PASSWORD=*****
   MYAPP_UPLOAD_KEY_PASSWORD=*****
   ```

3. In `application\android\app\build.gradle`, add a `release` entry under
   `signingConfigs` using those properties, and point
   `buildTypes.release.signingConfig` at it. Full guide:
   <https://reactnative.dev/docs/signed-apk-android>.

> **Note:** the release build minifies/cleartext-restricts by default. If you
> use a plain `http://` LAN leaderboard in a release build, either deploy the
> backend over `https://` or enable cleartext for your host.
