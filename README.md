# Snake Arena

A fast-paced, Snake.io-style browser game built with React and Canvas. Compete against AI snakes in an arena—eat food, grow longer, and climb the global leaderboard.

## Features

- **Smooth 60fps gameplay** powered by Canvas API
- **AI opponents** with three difficulty levels and behavior-based decision making
- **Global leaderboard** — compete with players worldwide (powered by Neon PostgreSQL)
- **Power-ups** scattered throughout the arena
- **Real-time leaderboard** showing your live ranking during gameplay
- **Touch controls** for mobile devices
- **PWA support** — install as an app on mobile or desktop
- **Customizable settings** (controls, audio, graphics) persisted to localStorage
- **Procedural audio** — all sounds generated programmatically, no audio files needed

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- (Optional) Neon PostgreSQL database for global leaderboard

### Installation

```bash
# Clone the repository
git clone https://github.com/SALTAPIS/snake-arena.git
cd snake-arena

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Database Setup (Optional)

To enable the global leaderboard, create a [Neon](https://neon.tech) database and add your connection string:

1. Create a `.env` file in the project root:
```bash
VITE_DATABASE_URL=postgresql://user:password@host/database?sslmode=require
```

2. Create the `high_scores` table in your Neon database:
```sql
CREATE TABLE high_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_name VARCHAR(20) NOT NULL,
  score INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_high_scores_score ON high_scores(score DESC);
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Type check + production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## Controls

### Keyboard
- **Arrow keys** or **WASD** — Change direction
- **Escape** — Pause game

### Mouse
- Move cursor to steer your snake

### Touch (Mobile)
- **On-screen D-pad** — Change direction
- **Fullscreen button** — Toggle fullscreen mode

## Tech Stack

- **React 18** — UI components and game shell
- **TypeScript** — Type safety with strict mode
- **Vite** — Fast dev server and optimized builds
- **Zustand** — Lightweight state management with persistence
- **Canvas API** — Hardware-accelerated 2D rendering
- **Neon PostgreSQL** — Serverless database for global leaderboard
- **vite-plugin-pwa** — Progressive Web App support

## Project Structure

```
src/
├── components/          # React components
│   ├── Game/            # GameCanvas (canvas mounting)
│   ├── Menu/            # MainMenu, GameOver, PauseMenu, Preferences
│   └── UI/              # ScoreDisplay, Leaderboard, Minimap
├── game/                # Core game engine
│   ├── GameEngine.ts    # Main game loop (60fps)
│   ├── ai/              # AI controller & behaviors
│   └── entities/        # Snake and Food classes
├── rendering/           # Canvas rendering system
│   ├── Renderer.ts      # Layer-based drawing
│   └── Camera.ts        # Player follow & zoom
├── lib/                 # External services
│   └── db.ts            # Neon database client
├── store/               # Zustand store
├── audio/               # Procedural sound synthesis
├── constants/           # Game configuration
├── types/               # TypeScript interfaces
└── utils/               # Helper functions
```

## Architecture

The game engine runs **outside React's render cycle** for consistent 60fps performance. React handles menus and HUD, while the engine manages all game state (snakes, food, collisions) and communicates updates via callbacks.

```
React (UI Layer)          Game Engine (60fps Loop)
     │                           │
     ├── MainMenu                ├── Entity updates
     ├── HUD / Leaderboard       ├── Collision detection
     └── GameCanvas ◄────────────┼── Renderer (Canvas)
              │                  └── AI Controller
              └── mounts canvas
```

## License

MIT
