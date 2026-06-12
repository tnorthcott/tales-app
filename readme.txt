================================================================================
  TALES — AI Bedtime Story Reader
  A React Native / Expo app for iOS and Android
================================================================================

Tales lets parents record their voice once. The app uses AI to clone that voice,
then reads any story from the built-in library in the parent's own voice —
whenever their child needs a bedtime story, even when the parent isn't there.

The face of the app is Tales the Cat: a cute animated purple cartoon cat who
reacts to what's happening — awake and floating when a story plays, sleeping
peacefully when it's paused.


--------------------------------------------------------------------------------
  WHAT CHANGED — VERSION 2 OVERVIEW
--------------------------------------------------------------------------------

The original version of Tales let parents record individual stories one by one.
This version is completely different:

  BEFORE:  Parent records each story manually, one at a time.
  NOW:     Parent records their voice ONCE. AI clones it. The app reads any
           story from the built-in library in that cloned voice — automatically.

The parent never has to record again. Every story in the library — and any
stories added in future — will be narrated in their voice.

  SCREENS AT A GLANCE
  ─────────────────────────────────────────────────────────────────────────────
  Onboarding      3-page intro explaining the concept + API key setup
  Voice Setup     Record a 30-second sample → AI clones your voice
  Home            Tales the Cat + tonight's featured story + library button
  Library         Browse and search all 10 stories by category
  Player          AI generates the story in your voice and plays it back
  Settings        Edit name/API key, re-record voice, clear cache, full reset
  ─────────────────────────────────────────────────────────────────────────────

  WHAT YOU NEED TO GET STARTED
  - A free ElevenLabs account (elevenlabs.io) — free tier covers all 10 stories
  - Your ElevenLabs API key (Profile → API Key inside their website)
  - Node.js installed on your computer (nodejs.org)
  - The Expo Go app on your phone (App Store or Google Play)


--------------------------------------------------------------------------------
  HOW IT WORKS
--------------------------------------------------------------------------------

  1. Parent creates a free ElevenLabs account and copies their API key
  2. Parent records a 30-second voice sample inside the app
  3. The AI clones their voice (takes about 30 seconds)
  4. Parent browses the story library and taps any story to play it
  5. The story is generated in the parent's cloned voice and plays back
  6. Generated audio is cached locally — subsequent plays are instant


--------------------------------------------------------------------------------
  PROJECT STRUCTURE
--------------------------------------------------------------------------------

Tails/
├── App.js                              Navigation root; shows Onboarding or Home
│                                       depending on whether setup is complete
├── app.json                            Expo config (microphone permissions)
├── babel.config.js
├── package.json
├── readme.txt                          This file
├── assets/                             Placeholder icons (replace with real art)
│   ├── icon.png                        1024 x 1024 px
│   ├── adaptive-icon.png               1024 x 1024 px (Android)
│   ├── splash.png                      1284 x 2778 px
│   └── favicon.png                     48 x 48 px
└── src/
    ├── theme/index.js                  Colours, fonts, spacing constants
    ├── context/
    │   └── VoiceContext.js             Stores API key, cloned voice ID, parent name
    ├── services/
    │   └── elevenlabs.js               API calls: voice cloning, TTS synthesis, cache
    ├── data/
    │   └── stories.js                  10 built-in bedtime stories (text)
    ├── utils/
    │   └── audioUtils.js               Duration formatting helpers
    ├── components/
    │   ├── TalesCat.js                 Animated SVG cartoon cat character
    │   └── StarField.js                Animated twinkling star background
    └── screens/
        ├── OnboardingScreen.js         3-page welcome + API key entry
        ├── VoiceSetupScreen.js         Record voice sample → upload → clone
        ├── HomeScreen.js               Tonight's story card + library button
        ├── LibraryScreen.js            Browse/search all stories by category
        ├── PlayerScreen.js             AI generates + plays story; cat animates
        └── SettingsScreen.js           Edit name, API key, re-record, clear cache


--------------------------------------------------------------------------------
  SCREENS AND USER FLOW
--------------------------------------------------------------------------------

First-time launch:
  Onboarding (3 pages explaining the app)
    └── API key entry (ElevenLabs key + parent's name)
      └── VoiceSetup (record 30s sample → AI clones voice → done!)
        └── Home

Every other launch:
  Home
  ├── Tonight's Story (featured card, changes daily) → Player
  ├── Browse all stories → Library → Player
  └── ⚙ Settings

Onboarding Screen:
  - 3 illustrated pages explaining the concept
  - Page 4: instructions for getting an ElevenLabs API key
  - API key is stored securely on device only; never shared

Voice Setup Screen:
  - Displays a warm passage for the parent to read aloud
  - 3-second countdown, then recording begins
  - Animated waveform bars visualise the microphone
  - Minimum 20 seconds required for a good voice clone
  - Review → upload to ElevenLabs → voice ID saved locally

Home Screen:
  - Tales the Cat floats in the centre
  - "Tonight's Story" card (rotates daily through the library)
  - One-tap access to the full story library
  - Settings button (top right)

Library Screen:
  - 2-column grid of all 10 stories
  - Filter by category: Classic Tales, New Tales, Adventures
  - Search bar to find stories by name

Player Screen:
  - When a story hasn't been generated yet: shows progress bar while
    ElevenLabs synthesises it (10–30 seconds first time only)
  - After generation: play, pause, restart controls
  - Smooth audio progress bar with time display
  - Tales the Cat sleeps while paused; wakes with floating music notes
    when the story is playing
  - Generated audio is cached — instant playback ever after
  - Error screen with retry and Settings link if something goes wrong

Settings Screen:
  - Edit parent name
  - Update ElevenLabs API key
  - Re-record voice sample (deletes old voice + cache, starts fresh)
  - Clear story audio cache (free up storage)
  - Full reset (returns to Onboarding)


--------------------------------------------------------------------------------
  BUILT-IN STORIES (10 total)
--------------------------------------------------------------------------------

  Classic Tales:
    🐷  The Three Little Pigs              ~5 min   Ages 3–6
    🐻  Goldilocks and the Three Bears     ~5 min   Ages 3–6
    🐢  The Tortoise and the Hare          ~4 min   Ages 3–7
    🫘  Jack and the Beanstalk             ~6 min   Ages 4–8
    🦢  The Ugly Duckling                  ~5 min   Ages 4–8
    🌱  The Enormous Turnip                ~4 min   Ages 2–5

  New Tales (original stories):
    🐉  The Sleepy Dragon                  ~5 min   Ages 3–7
    ⭐  The Star Collector                 ~5 min   Ages 4–8
    🌙  The Moon's Lullaby                 ~4 min   Ages 2–6

  Adventures:
    🏠  The Little Lighthouse              ~5 min   Ages 3–7

  More stories can be added by editing src/data/stories.js — see the file for
  the required data format (id, title, category, ageRange, estimatedMinutes,
  emoji, text).


--------------------------------------------------------------------------------
  AI TECHNOLOGY — ELEVENLABS
--------------------------------------------------------------------------------

Tales uses ElevenLabs for two things:

  1. Voice Cloning (Instant Voice Cloning)
     The parent's 30-second recording is uploaded to ElevenLabs, which creates
     a cloned voice model. This takes about 30 seconds and happens once.

  2. Text-to-Speech
     When a story is played for the first time, the story text is sent to
     ElevenLabs, which returns an audio file in the parent's cloned voice.
     The audio is saved to the device and never needs to be generated again.

  ElevenLabs API endpoint used:
    Voice cloning:  POST https://api.elevenlabs.io/v1/voices/add
    TTS synthesis:  POST https://api.elevenlabs.io/v1/text-to-speech/{voice_id}
    TTS model:      eleven_multilingual_v2

  Voice settings used (tuned for expressive storytelling):
    stability:          0.72
    similarity_boost:   0.85
    style:              0.15
    use_speaker_boost:  true

  IMPORTANT: ElevenLabs charges per character of text synthesised.
  At their standard pricing, one bedtime story (~3,000 characters) costs
  approximately $0.06–$0.15 depending on the plan. Since audio is cached,
  each story is only charged once.

  Free tier: ElevenLabs offers a free tier with 10,000 characters/month,
  enough to generate all 10 stories.


--------------------------------------------------------------------------------
  SETUP — GETTING STARTED
--------------------------------------------------------------------------------

Node.js is required. If it is not yet installed:
  Go to 

 and download the LTS version.

Once Node.js is installed, open a terminal and run:

  cd ~/Documents/Tails
  npm install

This downloads all dependencies (takes 1–2 minutes the first time).


--------------------------------------------------------------------------------
  RUNNING THE APP ON YOUR PHONE
--------------------------------------------------------------------------------

  1. Install "Expo Go" on your iPhone or Android:
       iPhone:   App Store → search "Expo Go"
       Android:  Play Store → search "Expo Go"

  2. In your terminal, inside the Tails folder:
       npx expo start

  3. A QR code appears in the terminal.
       iPhone:   Open the Camera app and scan the QR code
       Android:  Open Expo Go → tap "Scan QR code"

  4. The app loads on your phone within a few seconds.

  You will need an ElevenLabs account and API key to proceed past the
  onboarding screen. The app will guide you through getting one.


--------------------------------------------------------------------------------
  GETTING AN ELEVENLABS API KEY
--------------------------------------------------------------------------------

  1. Go to https://elevenlabs.io
  2. Click "Sign up" — the free tier is sufficient to try all stories
  3. Once logged in, click your profile picture (top right)
  4. Click "Profile + API Key"
  5. Click the eye icon to reveal your API key, then copy it
  6. Paste it into the Tales app when prompted during onboarding


--------------------------------------------------------------------------------
  BUILDING FOR THE APP STORE / GOOGLE PLAY
--------------------------------------------------------------------------------

  1. Create a free Expo account at https://expo.dev

  2. Install EAS CLI:
       npm install -g eas-cli

  3. Log in:
       eas login

  4. Configure:
       eas build:configure

  5. Build:
       eas build --platform ios       (for App Store)
       eas build --platform android   (for Google Play)

  EAS handles all code signing automatically.


--------------------------------------------------------------------------------
  REPLACING THE PLACEHOLDER ICONS
--------------------------------------------------------------------------------

  assets/icon.png            1024 x 1024 px  — main app icon
  assets/adaptive-icon.png   1024 x 1024 px  — Android adaptive icon
  assets/splash.png          1284 x 2778 px  — loading/splash screen
  assets/favicon.png           48 x 48 px    — web favicon

  Background colour for all images: #1A1040 (matches the app theme)


--------------------------------------------------------------------------------
  ADDING MORE STORIES
--------------------------------------------------------------------------------

Open src/data/stories.js and add a new object to the array:

  {
    id: 'unique-slug',           no spaces, use hyphens
    title: 'Story Title',
    category: 'classic',         classic | new | adventure
    ageRange: '3–6',
    estimatedMinutes: 5,
    emoji: '🌟',
    text: `Full story text here...`,
  }

The story text is sent directly to ElevenLabs for synthesis. Keep each story
under 5,000 characters for best results (this covers approximately 8 minutes
of narration).


--------------------------------------------------------------------------------
  DATA AND PRIVACY
--------------------------------------------------------------------------------

  - The parent's voice recording is uploaded to ElevenLabs to create a voice
    clone. ElevenLabs' privacy policy applies to this data.
  - The ElevenLabs API key is stored only on the device in AsyncStorage.
    It is never sent anywhere except to api.elevenlabs.io.
  - Generated story audio is stored locally on the device only.
  - No user accounts, no passwords, no data stored by Tales itself.


--------------------------------------------------------------------------------
  DEPENDENCIES
--------------------------------------------------------------------------------

  expo                              ~51.0.0
  expo-av                           ~14.0.0    Audio recording and playback
  expo-file-system                  ~17.0.0    Saving cached audio files
  expo-linear-gradient              ~13.0.0    Night-sky UI gradients
  expo-status-bar                   ~1.12.0
  @react-native-async-storage/async-storage   1.23.1   Storing key/voice ID
  @react-navigation/native          ^6.1.17
  @react-navigation/native-stack    ^6.9.26
  @react-navigation/bottom-tabs     ^6.5.20
  react                             18.2.0
  react-native                      0.74.0
  react-native-gesture-handler      ~2.16.1
  react-native-reanimated           ~3.10.1
  react-native-safe-area-context    4.10.1
  react-native-screens              3.31.1
  react-native-svg                  15.2.0


--------------------------------------------------------------------------------
  SUGGESTED FUTURE FEATURES
--------------------------------------------------------------------------------

  - Additional story packs (fairy tales, dinosaurs, space adventures, etc.)
  - Multiple parent voice profiles (Mum and Dad separately)
  - Sleep timer — auto-stops playback after a set time
  - A "favourites" list per child
  - Background lullaby music mixed quietly beneath the narration
  - Adjustable playback speed
  - Offline support — all stories pre-generated and stored on device


================================================================================
  END OF README
================================================================================


Could not connect to development server.

Ensure the following:
- Node server is running and available on the same network - run 'npm start' from react-native root
- Node server URL is correctly set in AppDelegate
- WiFi is enabled and connected to the same network as the Node Server

URL: http://localhost:8081/.expo/.virtual-metro-entry.bundle?platform=ios&dev=true&lazy=true&minify=false&inlineSourceMap=false&modulesOnly=false&runModule=true&app=com.tales.app

RCTFatal
__28-[RCTCxxBridge handleError:]_block_invoke
_dispatch_call_block_and_release
_dispatch_client_callout
_dispatch_main_queue_drain.cold.8
_dispatch_main_queue_drain
_dispatch_main_queue_callback_4CF
__CFRUNLOOP_IS_SERVICING_THE_MAIN_DISPATCH_QUEUE__
__CFRunLoopRun
_CFRunLoopRunSpecificWithOptions
GSEventRunModal
-[UIApplication _run]
UIApplicationMain
__debug_main_executable_dylib_entry_point
start_sim
0x0

