# 📱 Termux + GitHub + Vercel + Firebase — Deploy Guide
### Demo Welfare Community App ko phone se live karne ka step-by-step tareeqa

> Good news: **build/compile Vercel ke server par hota hai**, Termux par sirf
> code edit aur GitHub par push karna hai. Isliye `npm install` / heavy
> build phone par karne ki zaroorat nahi.

---

## STEP 1 — Firebase Project Banayein (Browser mein)

1. Browser khol kar [console.firebase.google.com](https://console.firebase.google.com) jayein
2. **Add project** → naam dein (e.g. `demo-welfare-app`) → Continue → Create project
3. Left menu se enable karein:
   - **Build → Firestore Database** → "Create database" → **Production mode**
   - **Build → Storage** → "Get started"
4. Project Settings (⚙️ icon) → scroll down → **Your apps** → `</>` (Web) icon click karein
5. App nickname dein → Register app
6. Jo `firebaseConfig` object dikhega, usko copy kar lein (yeh values aage chahiye):
   - apiKey
   - authDomain
   - projectId
   - storageBucket
   - messagingSenderId
   - appId
   - measurementId

---

## STEP 2 — Termux Setup

Termux app khol kar yeh commands chalayein (ek-ek karke):

```bash
pkg update -y && pkg upgrade -y
pkg install git -y
pkg install nodejs -y
```

Phone storage access dene ke liye:

```bash
termux-setup-storage
```
(Permission popup aaye to "Allow" karein)

---

## STEP 3 — Project Files Termux mein Lao

Agar aapne yeh `demo-welfare-app.zip` file phone ke **Downloads** folder mein
save ki hai, to:

```bash
cd ~
unzip /storage/emulated/0/Download/demo-welfare-app.zip -d demo-welfare-app
cd demo-welfare-app
```

(Agar `unzip` na mile to: `pkg install unzip -y`)

---

## STEP 4 — Firebase Config Daalein (`.env` file)

```bash
cp .env.example .env
nano .env
```

`nano` editor khulega. Step 1 mein copy ki hui values yahan paste karein, e.g.:

```env
REACT_APP_FIREBASE_API_KEY=AIzaSy....
REACT_APP_FIREBASE_AUTH_DOMAIN=demo-welfare-app.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=demo-welfare-app
REACT_APP_FIREBASE_STORAGE_BUCKET=demo-welfare-app.firebasestorage.app
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=1234567890
REACT_APP_FIREBASE_APP_ID=1:1234567890:web:abcd1234
REACT_APP_FIREBASE_MEASUREMENT_ID=G-XXXXXXX
```

Save karne ke liye: `Ctrl + O` → Enter → Exit: `Ctrl + X`

> ⚠️ `.env` file GitHub par **upload nahi hogi** (`.gitignore` mein hai) —
> yeh values Vercel mein alag se daalni hongi (Step 7 dekhein).

---

## STEP 5 — Git Setup aur GitHub par Push

1. Pehle [github.com](https://github.com) par account banayein (agar nahi hai)
2. GitHub app/browser se ek **naya empty repository** banayein, e.g. `demo-welfare-app`
   (README/gitignore bina select kiye — "Create repository")
3. Termux mein:

```bash
git config --global user.name "Aapka Naam"
git config --global user.email "aapka@email.com"

git init
git add .
git commit -m "Initial commit - Demo Welfare App"
git branch -M main
git remote add origin https://github.com/USERNAME/demo-welfare-app.git
git push -u origin main
```

`USERNAME` ki jagah apna GitHub username likhein. Push karte waqt GitHub
**username + Personal Access Token** (password nahi) maanga jayega:

- GitHub → Settings → Developer settings → Personal access tokens →
  Generate new token (classic) → `repo` scope select → Generate
- Yeh token copy karke password ki jagah paste karein

---

## STEP 6 — Vercel par Deploy

1. [vercel.com](https://vercel.com) par jayein → **Sign up with GitHub**
2. **Add New... → Project**
3. Apni `demo-welfare-app` repo select karein → **Import**
4. Framework Preset: **Create React App** (auto-detect ho jayega)

---

## STEP 7 — Vercel mein Environment Variables Daalein

Deploy karne se **pehle** (ya deploy ke baad Settings mein):

Project → **Settings → Environment Variables** mein har ek key add karein
(wahi values jo `.env` mein dali thi):

| Name | Value |
|---|---|
| REACT_APP_FIREBASE_API_KEY | (apna) |
| REACT_APP_FIREBASE_AUTH_DOMAIN | (apna) |
| REACT_APP_FIREBASE_PROJECT_ID | (apna) |
| REACT_APP_FIREBASE_STORAGE_BUCKET | (apna) |
| REACT_APP_FIREBASE_MESSAGING_SENDER_ID | (apna) |
| REACT_APP_FIREBASE_APP_ID | (apna) |
| REACT_APP_FIREBASE_MEASUREMENT_ID | (apna) |

Sab daalne ke baad **Deploy** button dabayein. 2-3 minute mein app live ho
jayegi — link milega jaisे `https://demo-welfare-app.vercel.app`

> Agar pehle Deploy kar diya tha, env vars add karne ke baad
> **Deployments → ⋯ → Redeploy** karna padega.

---

## STEP 8 — Firestore Rules aur Indexes Set Karein

Firebase Console mein (browser):

1. **Firestore Database → Rules** tab → is project ke `firestore.rules`
   file ka content copy-paste karein → **Publish**
2. **Storage → Rules** tab → `storage.rules` file ka content paste karein → **Publish**
3. **Firestore Database → Indexes** tab → har index manually add karein
   (ya jab app use karte waqt "create index" link Firebase khud dikhayega,
   us par click karke auto-create kar sakte hain):
   - `news`: date (desc), createdAt (desc)
   - `donations`: status (asc), date (desc)
   - `notifications`: read (asc), createdAt (desc)

---

## STEP 9 — Test Karein

1. Apna Vercel link browser mein kholein
2. Registration form fill karein → check karein Firestore Console mein
   `members` collection mein data aa raha hai
3. Admin access: Logo par **5 baar tap** karein → password `admin1234`
   (baad mein Settings se change kar sakte hain)

---

## Future Updates (Code change karne ke baad)

```bash
cd ~/demo-welfare-app
# files edit karne ke baad:
git add .
git commit -m "update message"
git push
```

Vercel automatically naya build deploy kar dega (1-2 minute).

---

## Troubleshooting

- **Build fail on Vercel, "Module not found"** → check `package.json`
  dependencies sahi se push hui hain (node_modules push nahi karna).
- **App khulta hai par data nahi aa raha** → `.env` / Vercel env variables
  mein Firebase keys check karein, aur Firestore Rules publish hue hain ya nahi.
- **Images upload nahi ho rahi** → Storage Rules publish karein (Step 8).
- **`git push` mein "Permission denied"** → GitHub Personal Access Token
  use karein, account password nahi.
