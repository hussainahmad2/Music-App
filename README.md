# OtoDecks Pro - Digital DJ Console

A professional digital DJ mixing application built with React, TypeScript, and Express.js. OtoDecks Pro provides a comprehensive DJ interface with dual-deck mixing capabilities, real-time audio processing, and music library management.

## 🎵 Features

- **Dual-Deck Interface**: Professional DJ console with two independent decks (A & B)
- **Real-time Audio Processing**: Live audio mixing with crossfader control
- **Music Library Management**: Upload, organize, and manage your music collection
- **Advanced Controls**: 
  - Jog wheels for track manipulation
  - EQ controls (High, Mid, Low)
  - Pitch and tempo adjustment
  - Hot cue points
  - VU meters and waveform display
- **Professional UI**: Modern, responsive interface with LED indicators
- **Beat Detection**: Automatic BPM detection and sync capabilities
- **Playlist Support**: Create and manage playlists
- **User Authentication**: Secure user management system

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **Audio Processing**: Web Audio API
- **UI Components**: Radix UI, Framer Motion
- **Build Tool**: Vite
- **Authentication**: Passport.js

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- PostgreSQL database

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd StudentManagementSystem
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL=postgresql://username:password@localhost:5432/otodecks
   SESSION_SECRET=your-session-secret
   PORT=5000
   ```

4. **Set up the database**
   ```bash
   npm run db:push
   ```

## 🎯 Running the Application

### Development Mode
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm start
```

The application will be available at `http://localhost:5000`

## 📁 Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # DJ console components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── lib/           # Audio engine and utilities
│   │   ├── pages/         # Application pages
│   │   └── types/         # TypeScript type definitions
├── server/                # Backend Express server
│   ├── index.ts          # Server entry point
│   ├── routes.ts         # API routes
│   └── storage.ts        # File storage utilities
├── shared/               # Shared schemas and types
└── uploads/              # Music file uploads
```

## 🎛️ Key Components

- **DeckControl**: Individual deck interface with transport controls
- **MixerSection**: Crossfader and master volume controls
- **MusicLibrary**: Track management and playlist interface
- **JogWheel**: Track manipulation and scratching
- **WaveformDisplay**: Visual track representation
- **VUMeter**: Real-time audio level monitoring

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run check` - Type checking
- `npm run db:push` - Push database schema

## 🎵 Usage

1. **Upload Music**: Use the music library to upload your tracks
2. **Load Tracks**: Drag tracks to either deck A or B
3. **Mix**: Use the crossfader and EQ controls to mix between decks
4. **Cue Points**: Set hot cues for quick track navigation
5. **Sync**: Use the sync feature to match BPM between tracks

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please open an issue in the repository.
