# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server (Vite)
npm run build    # TypeScript check + production build
npm run lint     # ESLint
npm run preview  # Preview production build
```

## Architecture

Snake Arena is a Snake.io-style browser game built with React, TypeScript, and Canvas API.

### Core Systems

**Game Engine** (`src/game/GameEngine.ts`)
- Runs outside React's render cycle for 60fps performance
- Manages all game entities, collisions, and spawning
- Communicates with React via callbacks (onScoreUpdate, onPlayerDeath, etc.)

**Rendering** (`src/rendering/`)
- `Renderer.ts`: Canvas orchestration with layer-based rendering (background → entities → effects)
- `Camera.ts`: Follows player with smooth interpolation, dynamic zoom based on snake length

**AI System** (`src/game/ai/AIController.ts`)
- Behavior-based AI with priorities: avoid > hunt > seek-food > wander
- Three difficulty levels affect reaction time and decision quality
- Uses spatial awareness for efficient neighbor detection

### State Management

- **Zustand store** (`src/store/gameStore.ts`): Game status, scores, settings
- Settings are persisted to localStorage via zustand/persist
- Game engine state (snakes, collectibles) lives outside React for performance

### Audio

`AudioManager` (`src/audio/AudioManager.ts`) generates all sounds procedurally using WAV synthesis:
- 6 game over sound variants (descending, dissonant, sad, buzzer, deep, wahwah)
- Background music and SFX (eat, powerup, collision)

### Key Patterns

- Player snake has unique cyan color (`PLAYER_COLOR` in constants)
- UI components poll game state; game engine pushes updates via throttled callbacks
- All game constants in `src/constants/index.ts` (arena size, speeds, colors, AI config)
