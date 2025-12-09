# Campus Market - MERN Stack + Flutter

A full-stack campus marketplace solution.

## 🏗 Architecture
- **Server**: Node.js, Express, MongoDB, Socket.io
- **Web**: React, Vite, TailwindCSS
- **Mobile**: Flutter (API Integrated)

## 🚀 Setup

### 1. Server
```bash
cd server
npm install
# Create .env file with MONGO_URI and JWT_SECRET
npm run dev
```

### 2. Web Client
```bash
cd web
npm install
npm run dev
```

### 3. Mobile App
```bash
flutter pub get
flutter run
```
*Note: Ensure Android Emulator can reach `10.0.2.2:5000`.*

## 🔗 Stack Details
- **Database**: MongoDB (Shared between Web and Mobile)
- **Auth**: JWT-based authentication
- **Realtime**: Socket.io for Chat

# Campus-MarketPalace
