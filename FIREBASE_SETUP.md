# Firebase Setup Guide

Follow these steps to get your Authentication and Cloud Sync working.

## 1. Create the Project
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **"Add project"** and give it a name (e.g., "WeatherDash").
3. (Optional) Disable Google Analytics if you want a faster setup.
4. Click **"Create project"**.

## 2. Register Your Web App
1. On the Project Overview page, click the **Web icon (</>)**.
2. Enter an app nickname (e.g., "Weather Web").
3. Click **"Register app"**.
4. **STOP HERE**: You will see a `firebaseConfig` object. Copy the values and paste them into your `src/firebase/config.ts`.
   
   **Your full `src/firebase/config.ts` should look like this:**
   ```typescript
   import { initializeApp } from "firebase/app";
   import { getAuth, GoogleAuthProvider } from "firebase/auth";
   import { getFirestore } from "firebase/firestore";

   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "your-app.firebaseapp.com",
     projectId: "your-app",
     storageBucket: "your-app.firebasestorage.app",
     messagingSenderId: "123456789",
     appId: "1:123456789:web:abcdef"
   };

   // Initialize Firebase
   const app = initializeApp(firebaseConfig);

   // Export services for use in the app
   export const auth = getAuth(app);
   export const db = getFirestore(app);
   export const googleProvider = new GoogleAuthProvider();
   ```

## 3. Enable Google Authentication
1. In the left sidebar, click **"Authentication"**.
2. Click **"Get started"**.
3. Go to the **"Sign-in method"** tab.
4. Click **"Add new provider"** and select **Google**.
5. Enable it, choose a project support email, and click **"Save"**.
6. **VERY IMPORTANT**: Scroll down to "Authorized domains" and make sure `localhost` is listed.

## 4. Enable Firestore Database (For Cloud Favorites)
1. In the left sidebar, click **"Firestore Database"**.
2. Click **"Create database"**.
3. Select your location and click **"Next"**.
4. Start in **"Test mode"** (this allows you to read/write for 30 days while testing).
5. Click **"Create"**.

---
**Once you've done these, your Sign-In and Cloud Favorites will be fully functional!**
