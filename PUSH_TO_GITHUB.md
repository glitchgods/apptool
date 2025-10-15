# 🚀 Push to GitHub - Step by Step

## 1. Create GitHub Repository
1. Go to https://github.com
2. Click "New repository"
3. Name: `apptool`
4. Description: `APK Download & Upload Platform`
5. Make it Public
6. DON'T check "Add a README file"
7. Click "Create repository"

## 2. Copy These Commands
Replace `YOUR_USERNAME` with your GitHub username:

```bash
git remote add origin https://github.com/YOUR_USERNAME/apptool.git
git branch -M main
git push -u origin main
```

## 3. Deploy to Vercel
1. Go to https://vercel.com
2. Click "Sign Up" → "Continue with GitHub"
3. Click "New Project"
4. Select your `apptool` repository
5. Add Environment Variables (get these from Firebase Console):
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`
6. Click "Deploy"

## 🎉 Your website will be live!
Your AppTool will be available at: `https://apptool-[your-username].vercel.app`

## Need Help?
- Firebase Console: https://console.firebase.google.com
- Vercel Dashboard: https://vercel.com/dashboard