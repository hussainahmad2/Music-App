# Overview

This is a modern DJ console web application built with React and Express.js, featuring dual deck controls, a professional mixer interface, music library management, and real-time audio processing. The application provides a complete digital DJ experience with waveform visualization, beat detection, hot cues, and playlist management capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for fast development and bundling
- **UI Library**: shadcn/ui components built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with custom design system featuring dark theme optimized for DJ applications
- **State Management**: React Query (TanStack Query) for server state, React hooks for local component state
- **Routing**: Wouter for lightweight client-side routing
- **Audio Processing**: Web Audio API for real-time audio manipulation, effects, and visualization

## Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints for music library operations, track management, and file uploads
- **File Handling**: Multer middleware for audio file uploads with validation for MP3/WAV formats
- **Development**: Vite integration for hot module replacement in development mode

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema**: Normalized schema with tables for users, tracks, playlists, and cue points
- **File Storage**: Local file system for uploaded audio files with metadata stored in database
- **Memory Storage**: Fallback in-memory storage implementation for development/testing

## Audio Processing Features
- **Dual Deck System**: Independent audio engines for Deck A and Deck B with individual controls
- **Real-time Effects**: EQ controls (high/mid/low), volume faders, pitch adjustment, and tempo control
- **Beat Detection**: Automatic BPM detection and beat matching capabilities
- **Waveform Analysis**: Visual waveform generation and display for loaded tracks
- **Hot Cues**: Programmable cue points with visual feedback
- **Crossfader**: Professional crossfader for seamless mixing between decks

## Music Library Management
- **File Upload**: Support for MP3 and WAV audio formats with size validation
- **Metadata Extraction**: Automatic extraction of track information (title, artist, album, duration, BPM)
- **Search and Filtering**: Real-time search across track metadata with sorting options
- **Playlist Management**: Create, manage, and persist playlists across sessions
- **Persistent Storage**: Library state maintained across application restarts

# External Dependencies

## Core Frontend Dependencies
- **React Ecosystem**: React 18, React DOM, React Query for server state management
- **UI Components**: Radix UI primitives, Lucide icons, class-variance-authority for component variants
- **Styling**: Tailwind CSS, clsx for conditional classes, Embla Carousel for UI carousels
- **Forms**: React Hook Form with Zod resolvers for type-safe form validation
- **Audio**: Web Audio API (browser native) for audio processing and effects

## Backend Dependencies
- **Server Framework**: Express.js with TypeScript support
- **Database**: Drizzle ORM with PostgreSQL, Neon Database serverless for cloud deployment
- **File Processing**: Multer for file uploads, connect-pg-simple for session storage
- **Development**: tsx for TypeScript execution, esbuild for production bundling

## Database Integration
- **ORM**: Drizzle with PostgreSQL dialect for type-safe database queries
- **Migrations**: Drizzle Kit for database schema migrations and management
- **Connection**: Neon Database serverless for scalable PostgreSQL hosting
- **Schema Validation**: Drizzle Zod integration for runtime type checking

## Development Tools
- **Build System**: Vite with React plugin for fast development and optimized production builds
- **Replit Integration**: Replit-specific plugins for development environment and error handling
- **TypeScript**: Full TypeScript support with strict mode enabled
- **Code Quality**: ESLint and PostCSS for code formatting and CSS processing