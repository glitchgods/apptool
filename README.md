# AppTool - APK Download & Upload Platform

A Firebase-based web application for downloading and uploading Android APK files, similar to APKPure. Built with Next.js 15, TypeScript, and Tailwind CSS.

## 🚀 One-Click Deployment

### Deploy to Vercel (Recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/apptool&env=NEXT_PUBLIC_FIREBASE_API_KEY,NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,NEXT_PUBLIC_FIREBASE_PROJECT_ID,NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,NEXT_PUBLIC_FIREBASE_APP_ID&envDescription=Firebase%20Configuration%20-%20Get%20these%20from%20Firebase%20Console&envLink=https://console.firebase.google.com)

### Deploy to Netlify

[![Deploy with Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/YOUR_USERNAME/apptool)

## 📋 Quick Setup

1. **Click a deploy button above**
2. **Connect your GitHub account**
3. **Add Firebase environment variables:**
   ```
   NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   ```
4. **Deploy!** 🎉

## 🔧 Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable **Firestore Database** and **Storage**
4. Get your configuration from Project Settings → Web App
5. Add the config values as environment variables during deployment

## Features

- 📱 **APK Upload**: Upload Android APK files with metadata
- 📥 **APK Download**: Download APK files with download tracking
- 🔍 **Search & Filter**: Search apps by name, package, or developer
- 📂 **Categories**: Organize apps into different categories
- 📊 **App Details**: View detailed information about each app
- 🖼️ **Screenshots**: Upload and display app screenshots
- 📈 **Download Statistics**: Track download counts
- ⭐ **Ratings**: Display app ratings
- 🎨 **Modern UI**: Clean, responsive design similar to APKPure

## Technology Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS with shadcn/ui components
- **Database**: Firebase Firestore
- **Storage**: Firebase Storage
- **Icons**: Lucide React

## Local Development

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.local.example .env.local
# Add your Firebase configuration to .env.local

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Main application page
│   ├── layout.tsx            # Root layout
│   └── globals.css           # Global styles
├── components/
│   └── ui/                   # shadcn/ui components
├── lib/
│   ├── firebase.ts           # Firebase configuration
│   ├── firebase-utils.ts     # Firebase utility functions
│   └── utils.ts              # General utilities
└── types/
    └── apk.ts                # TypeScript type definitions
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Commit and push the changes
5. Open a pull request

## License

This project is licensed under the MIT License.