# Demo Welfare Community App v2.1

Complete React + Firebase community welfare management app — Ready to deploy for any welfare organization.

---

## 📁 Project Structure

```
demo-welfare-app/
├── public/
│   ├── index.html                    # HTML template
│   ├── manifest.json                 # PWA manifest
│   ├── firebase-messaging-sw.js      # Push notification service worker
│   └── logo192.png / logo512.png     # App icons
├── src/
│   ├── App.jsx                       # Main app component (all features)
│   └── index.js                      # React entry point
├── .env                              # Environment variables (Firebase config)
├── .env.example                      # Template for other developers
├── .gitignore
├── package.json
├── firebase.json
├── firestore.rules
├── storage.rules
└── firestore.indexes.json
```

---

## 🔥 Step 1: Naya Firebase Project Banayein

1. Jao [Firebase Console](https://console.firebase.google.com/)
2. **"Add project"** click karein
3. Project naam: `demo-welfare-app` (ya jo aap chahein)
4. Yeh services enable karein:
   - **Firestore Database** → Production mode
   - **Authentication** → Anonymous sign-in
   - **Storage** → Enable
   - **Cloud Messaging** → Enable

### Firebase Config Copy Karein
1. Firebase Console → Project Settings → **Add App → Web**
2. Nickname: `Demo Welfare`
3. Config copy karein aur `.env` file mein paste karein:

```env
REACT_APP_FIREBASE_API_KEY=your_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id
```

### App.jsx mein Firebase Config Update Karein
`App.jsx` file ke top par yeh section update karein:
```js
const firebaseConfig = {
  apiKey: "YOUR_NEW_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.firebasestorage.app",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

---

## 🌐 Step 2: Vercel par Deploy Karein

1. [vercel.com](https://vercel.com) par account banayein (GitHub se login)
2. **"Add New Project"** → GitHub repo connect karein
3. Framework: **Create React App**
4. Deploy click karein!

### Vercel mein Environment Variables
Vercel Dashboard → Project → Settings → Environment Variables mein yeh add karein:
```
REACT_APP_FIREBASE_API_KEY = ...
REACT_APP_FIREBASE_PROJECT_ID = ...
(etc.)
```

---

## 🚀 Local Development

```bash
cd demo-welfare-app
npm install
npm start
```
App opens at `http://localhost:3000`

---

## 📱 Android APK Build

```bash
# Step 1: Install Capacitor
npm install @capacitor/cli @capacitor/core @capacitor/android

# Step 2: Initialize
npx cap init "Demo Welfare" com.demo.welfare --web-dir build

# Step 3: Build
npm run build

# Step 4: Android add
npx cap add android
npx cap sync android
npx cap open android
```

---

## 🔐 Admin Access

- **Secret Login**: Logo par 5 baar tap karein → Password enter karein
- **Default Password**: `admin1234`
- **Password Change**: Settings → Admin Password

---

## 📝 Features

| Feature | Status |
|---------|--------|
| Mandatory Registration | ✅ |
| Phone Privacy (Admin-only) | ✅ |
| Donation Approval System | ✅ |
| Auto Thank-you Posts | ✅ |
| News with Images | ✅ |
| Push Notifications | ✅ |
| Member Privacy | ✅ |
| Admin Controls | ✅ |
| Real-time Updates | ✅ |
| Mobile-friendly | ✅ |

---

## ⚙️ Client ke Liye Customization Checklist

Jab kisi welfare organization ko yeh app sell karein, yeh cheezein change karein:

- [ ] **Firebase project** — naya project banayein, config update karein
- [ ] **App naam** — "Demo Welfare" ki jagah organization ka naam
- [ ] **Urdu text** — organization ka naam Urdu mein
- [ ] **Logo** — Admin → Settings → Logo upload
- [ ] **WhatsApp number** — Admin ka naya number
- [ ] **Admin password** — default `admin1234` change karein
- [ ] **Vercel** — naya Vercel project deploy karein

---

**Built with ❤️ — Welfare Community Management System**
