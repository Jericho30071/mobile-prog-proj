# SmartEnergySaver 🌱⚡

A modern, feature-rich React Native mobile application for monitoring and optimizing home energy consumption. Built with Expo and designed with an eco-friendly theme.

![Version](https://img.shields.io/badge/version-1.0.0-green)
![Platform](https://img.shields.io/badge/platform-iOS%20%7C%20Android-blue)
![Expo](https://img.shields.io/badge/Expo-SDK%2054-black)

## 📱 Features

### Core Features
- **Authentication System** - Secure login/signup with token-based authentication
- **Device Management** - Add, edit, remove, and control smart devices (ON/OFF)
- **Energy Usage Tracking** - Real-time, daily, and weekly energy monitoring
- **Smart Schedules** - Create, edit, and delete automated device schedules
- **Usage History** - Visual charts showing energy consumption patterns
- **Energy Goals** - Set and track daily/weekly/monthly energy targets
- **Reports** - Weekly and monthly energy summaries
- **Smart Suggestions** - AI-powered tips based on usage patterns

### UI Screens
- 🏠 **Home Screen** - Dashboard with energy overview, quick controls, and suggestions
- 📱 **Devices Screen** - Manage all connected smart devices with room grouping
- 💡 **Tips Screen** - Energy-saving tips, projections, and community challenges
- 👤 **Profile Screen** - User profile, achievements, and settings
- ⚙️ **Settings Screen** - App preferences, notifications, and account management

### Additional Features
- 🌙 **Dark Mode** - Full dark/light theme support
- 🏆 **Achievements** - Earn badges for energy-saving milestones
- 📊 **Visual Charts** - Beautiful weekly usage charts
- 🔔 **Notifications** - Usage alerts and schedule reminders
- ❤️ **Favorites** - Save favorite energy tips
- 🌍 **Carbon Footprint** - Track environmental impact

## 🛠️ Tech Stack

- **Framework**: React Native with Expo SDK 54
- **Language**: TypeScript
- **Navigation**: React Navigation v7
- **State Management**: React Context + Hooks
- **Storage**: AsyncStorage
- **UI Components**: Custom components with Expo Vector Icons
- **Charts**: React Native Chart Kit
- **Animations**: React Native Reanimated
- **Styling**: StyleSheet with dark mode support

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac) or Android Emulator

### Setup

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/SmartEnergySaver.git
cd SmartEnergySaver
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
npm start
# or
expo start
```

4. **Run on device/emulator**
- Press `i` for iOS Simulator
- Press `a` for Android Emulator
- Scan QR code with Expo Go app for physical device

## 📁 Project Structure

```
SmartEnergySaver/
├── App.tsx                 # Main app entry point
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── DeviceCard.tsx
│   │   ├── TipCard.tsx
│   │   ├── WeeklyChart.tsx
│   │   └── ProgressRing.tsx
│   ├── screens/            # App screens
│   │   ├── HomeScreen.tsx
│   │   ├── DevicesScreen.tsx
│   │   ├── TipsScreen.tsx
│   │   ├── ProfileScreen.tsx
│   │   ├── SettingsScreen.tsx
│   │   ├── LoginScreen.tsx
│   │   └── SignupScreen.tsx
│   ├── navigation/         # Navigation configuration
│   │   ├── AuthStack.tsx
│   │   ├── BottomTabs.tsx
│   │   ├── AuthContext.tsx
│   │   └── navigationRef.ts
│   ├── services/           # API and business logic
│   │   └── authService.ts
│   ├── utils/              # Utility functions
│   │   ├── energyData.ts
│   │   └── energyCalculations.ts
│   └── styles/             # Shared styles
│       └── authStyles.ts
├── assets/                 # Images and fonts
└── package.json
```

## 🚀 Deployment

### Android (APK/AAB)

1. **Configure app.json**
```json
{
  "expo": {
    "android": {
      "package": "com.yourcompany.smartenergysaver",
      "versionCode": 1
    }
  }
}
```

2. **Build for Android**
```bash
# Development build
expo build:android -t apk

# Production build (recommended)
eas build --platform android
```

3. **Submit to Play Store**
```bash
eas submit --platform android
```

### iOS (IPA)

1. **Configure app.json**
```json
{
  "expo": {
    "ios": {
      "bundleIdentifier": "com.yourcompany.smartenergysaver",
      "buildNumber": "1.0.0"
    }
  }
}
```

2. **Build for iOS**
```bash
eas build --platform ios
```

3. **Submit to App Store**
```bash
eas submit --platform ios
```

### Web (PWA)

```bash
# Build for web
expo build:web

# The output will be in the web-build/ directory
# Deploy to any static hosting (Netlify, Vercel, etc.)
```

## 🔧 Configuration

### Environment Variables
Create a `.env` file for environment-specific settings:
```env
API_URL=https://api.yourserver.com
ENABLE_ANALYTICS=true
```

### Customization
- **Colors**: Edit theme colors in each screen's `colors` object
- **Currency**: Change from PHP to USD in `energyData.ts`
- **Rate**: Adjust electricity rate in `energyCalculations.ts`

## 📊 API Integration (Future)

The app is designed to work with a backend API. To integrate:

1. Update `authService.ts` with your API endpoints
2. Replace AsyncStorage calls with API requests
3. Implement real-time device control via WebSocket

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm test -- --coverage
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**SmartEnergySaver Team**
- Built with 💚 for a greener future

## 🙏 Acknowledgments

- Expo team for the amazing framework
- React Native community
- All contributors and testers

---

**Made with 💚 for a sustainable future**
