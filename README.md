# vivida-ai

Build an AI-powered creative app named "PromptVerse" using Firebase integration that allows users to:
1. Generate Images from Text Prompts (Text-to-Image)
2. Generate Videos from Text Prompts (Text-to-Video)
3. Convert Text into Human-like Speech (Text-to-Speech)

-------------------------------------------
🔐 USER AUTHENTICATION
-------------------------------------------
- Use Firebase Authentication with Google Sign-In.
- Each new Gmail user gets 3 total free uses across all features (image/video/speech combined).
- After 3 free uses, access is locked until the user subscribes to a paid plan.
- Store user login data and usage in Firebase Firestore.

Firestore structure:
users/
 └── userId/
      ├── name
      ├── email
      ├── credits_used (default 0)
      ├── subscription_status (free/premium)
      ├── active_plan (image/video/speech)
      ├── plan_expiry_date (timestamp)
      └── usage_log (array)

-------------------------------------------
💸 PREMIUM PLANS (Stored in Firestore)
-------------------------------------------
- Text to Video Plan → ₹49/month
- Text to Image Plan → ₹29/month
- Text to Speech Plan → ₹19/month

- Integrate Razorpay / Stripe / Google Pay for payment gateway.
- When payment succeeds, update:
   subscription_status = "premium"
   active_plan = selected_plan
   plan_expiry_date = current_date + 30 days

-------------------------------------------
⚙️ FEATURE 1 – TEXT TO IMAGE
-------------------------------------------
- Text input box for user prompt.
- Connect to any AI Image API (OpenAI Image API, Replicate, or Stability AI).
- On generate, show progress animation and result in ImageView.
- Allow user to download or share the generated image.
- Deduct 1 credit per generation.
- If credits_used >= 3 and not premium → show popup:
   "Free limit reached. Subscribe to continue."

-------------------------------------------
🎬 FEATURE 2 – TEXT TO VIDEO
-------------------------------------------
- Text prompt input.
- Connect to a Text-to-Video API (RunwayML, Pika Labs, Kaiber API, or any available endpoint).
- Show “Generating Video...” progress bar.
- When done, show preview and download button.
- Deduct 1 credit per generation.

-------------------------------------------
🔊 FEATURE 3 – TEXT TO SPEECH
-------------------------------------------
- Text box input.
- Integrate with Google Cloud TTS or ElevenLabs API.
- Allow voice selection (male/female).
- Play audio preview and allow download.
- Deduct 1 credit per generation.

-------------------------------------------
🧭 APP SCREENS
-------------------------------------------
1. **Login Page** → Google Sign-In button  
2. **Home Page** → 3 Tabs:
   - Image Generator  
   - Video Generator  
   - Text to Speech  
3. **Profile Page** →
   - Show remaining credits
   - Current plan status
   - Renew / Upgrade button
4. **Payment Page** →
   - Show plans: ₹29 / ₹49 / ₹19
   - Razorpay integration

-------------------------------------------
🎨 UI DESIGN
-------------------------------------------
- Modern gradient background (blue-purple tone)
- Use Lottie animations for loading states
- Rounded buttons with glow effects
- Card layout for results
- Font: Poppins / Nunito
- Dark & Light mode toggle
- Use app logo on splash screen: “PromptVerse – Create Anything from Text”

-------------------------------------------
🔒 FIREBASE RULES
-------------------------------------------
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
  }
}

-------------------------------------------
⚡ CLOUD FUNCTIONS (Optional)
-------------------------------------------
- Use Cloud Functions to hide API keys.
- Validate premium status before generating image/video/speech.
- Auto-reset free credits once per new Gmail.
- Auto-delete generated files after 48 hours to save storage.

-------------------------------------------
📊 ANALYTICS & NOTIFICATIONS
-------------------------------------------
- Integrate Firebase Analytics for usage tracking.
- Use Firebase Cloud Messaging for plan expiry reminders.
- Show daily tip: “Use prompts like ‘3D cartoon boy in a village scene’ for better results.”

-------------------------------------------
APP SUMMARY:
App Name: PromptVerse
Free Use: 3 times per Gmail
Text to Image: ₹29/month
Text to Video: ₹49/month
Text to Speech: ₹19/month
Payment: Razorpay
Login: Google Auth
Database: Firebase Firestore
Backend: Firebase Functions
Design: Modern, Animated UI
-------------------------------------------

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://vivida-ai.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/1738b0f4-6095-447f-b33d-11ccca12fbad).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
