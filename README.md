# 💊 Pill Tracker

A modern, cross-platform mobile app for tracking daily supplement intake. Built with React Native, Expo, and SQLite for a seamless offline experience.

## ✨ Features

- **📱 Cross-platform**: Runs on iOS, Android, and Web
- **🔥 Streak Tracking**: Monitor consecutive days for each supplement
- **⏰ Time Tracking**: Record when supplements were taken
- **📊 30-day History**: View your supplement intake history
- **🌙 Dark/Light Theme**: Automatic theme switching with manual override
- **💾 Offline First**: All data stored locally with SQLite
- **🎨 Modern UI**: Clean, intuitive interface with NativeWind styling

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or later)
- npm or yarn
- Expo Go app on your mobile device (optional)

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the development server**
   ```bash
   npx expo start
   ```

3. **Run the app**
   - **Mobile**: Scan the QR code with Expo Go (iOS/Android)
   - **iOS Simulator**: Press `i` in terminal
   - **Android Emulator**: Press `a` in terminal  
   - **Web**: Press `w` in terminal

## 📱 How to Use

### Getting Started
1. **Add Supplements**: Tap "Manage" → Add supplements like "Vitamin D", "Multivitamin", etc.
2. **Track Daily Intake**: On the home screen, tap supplements to mark as taken/not taken
3. **View History**: Check the "History" tab to see your 30-day intake log
4. **Customize Theme**: Use the theme toggle to switch between light/dark modes

### App Screens
- **🏠 Home**: Main dashboard showing all supplements with take/taken status and streaks
- **⚙️ Manage**: Add new supplements or delete existing ones
- **📈 History**: View the last 30 days of supplement intake

## 🏗️ Tech Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **Database**: SQLite (expo-sqlite)
- **Navigation**: Expo Router (file-based routing)
- **Date Handling**: date-fns
- **State Management**: React hooks (useState, useEffect)
- **Theme**: Custom theme system with SecureStore persistence

## 📁 Project Structure

```
app/                    # Expo Router pages
├── _layout.tsx        # Root layout with navigation
├── index.tsx          # Home screen
├── manage.tsx         # Manage supplements
└── history.tsx        # History view

components/             # Reusable components
├── Screen.tsx         # Base screen wrapper
└── SupplementRow.tsx  # Individual supplement display

lib/                   # Core logic
├── db.ts             # Database operations & types
├── dates.ts          # Date formatting utilities
└── theme.tsx         # Theme management
```

## 🗄️ Database Schema

```sql
-- Supplements table
supplements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  color TEXT
)

-- Daily logs table  
logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  supplement_id INTEGER NOT NULL,
  date TEXT NOT NULL,           -- YYYY-MM-DD format
  taken_at INTEGER NOT NULL,   -- Unix timestamp
  UNIQUE (supplement_id, date),
  FOREIGN KEY (supplement_id) REFERENCES supplements(id) ON DELETE CASCADE
)
```

## 🛠️ Development

### Available Scripts
```bash
npm start          # Start Expo development server
npm run android    # Start on Android emulator
npm run ios        # Start on iOS simulator  
npm run web        # Start web version
npm run lint       # Run ESLint
```

### Development Tips
- **Hot Reload**: Changes automatically refresh the app
- **Debugging**: Shake device or press `Cmd+D` (iOS) / `Cmd+M` (Android) for dev menu
- **Database**: Check terminal for migration logs and database operations
- **Theme**: Theme preferences persist across app restarts

## 🎨 Customization

The app uses a custom design system with CSS custom properties:
- **Colors**: Defined in `global.css` with light/dark variants
- **Components**: Reusable components in `/components`
- **Styling**: NativeWind classes throughout the app

## 📦 Build & Deploy

### Development Build
```bash
npx expo run:ios     # Build for iOS
npx expo run:android # Build for Android
```

### Production Build
```bash
npx expo build:ios     # Build iOS app
npx expo build:android # Build Android app
```

## 🤝 Contributing

This project follows functional programming principles and uses:
- Pure functions for data operations
- Immutable state updates
- TypeScript for type safety
- Clean separation of concerns

## 📄 License

Private project - All rights reserved.
