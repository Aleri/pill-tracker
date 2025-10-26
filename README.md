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

## 🎨 Theming Architecture

The app uses **NativeWind** (Tailwind for React Native) together with Expo's new architecture to deliver a consistent light/dark experience. Key pieces:

- **Design tokens** live in [`global.css`](global.css). We define parallel light/dark variable sets (`--bg`, `--fg`, `--card`, etc.) plus dedicated theme toggle accents (`--theme-sun`, `--theme-moon`). Switching between themes is simply swapping the root class between `:root` and `.dark`, which updates every tokenized color.

- **Tailwind bindings** are declared in [`tailwind.config.js`](tailwind.config.js). Each token is mapped to a utility (`bg-bg`, `text-fg`, `text-theme-sun/60`, …). This lets any component opt into the design system via familiar Tailwind semantics while still supporting opacity modifiers.

- **Runtime theme orchestration** happens in [`lib/theme.tsx`](lib/theme.tsx). The `ThemeProvider` stores the user's preference (`light | dark`) in Expo SecureStore (with web falling back to `localStorage`), keeps NativeWind in sync through `setColorScheme`, and updates the OS background with `SystemUI.setBackgroundColorAsync` to avoid flashes on launch. Two hooks expose the state:
  - `useThemePref()` gives access to the preference, resolved scheme, and `cyclePref()` toggle (used by the header button). Icons are rendered with `@expo/vector-icons/FontAwesome` so they work across native and web.
  - `useThemeClass()` returns either `"dark"` or `""`. Screens (e.g. `app/index.tsx`) append that class name to a top-level `View`, which makes NativeWind apply the correct token set for all nested utilities.

- **Navigation integration** happens in [`app/_layout.tsx`](app/_layout.tsx). We resolve header colors with `getThemeColors(scheme)` and feed them to Expo Router's `Stack` options so the navigation chrome follows the active theme. Header controls also append the theme class to ensure text utilities read the right tokens.

- **Component usage** sticks to functional, declarative patterns—color is never hard-coded. For example, list rows rely on `bg-card`, `text-fg/60`, etc., so adding a new color token or adjusting the palette is as simple as editing `global.css` and letting Tailwind regenerate.

**Extending the system:** add new CSS variables (light + dark), map them in `tailwind.config.js`, and consume via Tailwind classes. If a component needs the raw color value (e.g. for imperative APIs) it should import `getThemeColors(scheme)` or call `useThemePref()` and read from the returned map. This keeps every layer—infrastructure, navigation, and UI—using the same source of truth.

### Theme Toggle Icons

- We rely on `FontAwesome` icons from `@expo/vector-icons` for the header toggle (`sun-o` / `moon-o`). Expo bundles these vector fonts, so they work uniformly on iOS, Android, and web without extra linking.
- Icon colors are driven by the same token system: `--theme-sun` / `--theme-moon` (exposed as `text-theme-sun`, `text-theme-moon` utilities) so any accent changes flow through the design tokens.
- The toggle logic still lives in `HeaderThemeToggle`, which swaps icons based on `pref === "dark"` and persists the choice through `useThemePref()`. Any future toggles (e.g., toolbar, settings) can reuse the same hook + tokens for consistent visuals.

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
