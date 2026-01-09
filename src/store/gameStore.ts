import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { GameStatus, LeaderboardEntry, Vector2 } from '../types'
import type { GameOverSoundType } from '../audio/AudioManager'

interface GameState {
  // Game status
  status: GameStatus

  // Player data
  playerScore: number
  playerPosition: Vector2

  // Leaderboard
  leaderboard: LeaderboardEntry[]

  // Settings
  controlScheme: 'mouse' | 'keyboard'
  musicVolume: number
  sfxVolume: number
  showMinimap: boolean
  gameOverSound: GameOverSoundType
  backgroundPreset: string
  playerSkin: string

  // Actions
  setStatus: (status: GameStatus) => void
  setPlayerScore: (score: number) => void
  setPlayerPosition: (position: Vector2) => void
  setLeaderboard: (entries: LeaderboardEntry[]) => void
  setControlScheme: (scheme: 'mouse' | 'keyboard') => void
  setMusicVolume: (volume: number) => void
  setSfxVolume: (volume: number) => void
  toggleMinimap: () => void
  setGameOverSound: (sound: GameOverSoundType) => void
  setBackgroundPreset: (preset: string) => void
  setPlayerSkin: (skin: string) => void
  resetGame: () => void
}

export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      // Initial state
      status: 'menu',
      playerScore: 3,
      playerPosition: { x: 1000, y: 1000 },
      leaderboard: [],
      controlScheme: 'mouse',
      musicVolume: 0.5,
      sfxVolume: 0.7,
      showMinimap: true,
      gameOverSound: 'descending',
      backgroundPreset: 'dark',
      playerSkin: 'classic',

      // Actions
      setStatus: (status) => set({ status }),

      setPlayerScore: (score) => set({ playerScore: score }),

      setPlayerPosition: (position) => set({ playerPosition: position }),

      setLeaderboard: (entries) => set({ leaderboard: entries }),

      setControlScheme: (scheme) => set({ controlScheme: scheme }),

      setMusicVolume: (volume) => set({ musicVolume: volume }),

      setSfxVolume: (volume) => set({ sfxVolume: volume }),

      toggleMinimap: () => set((state) => ({ showMinimap: !state.showMinimap })),

      setGameOverSound: (sound) => set({ gameOverSound: sound }),

      setBackgroundPreset: (preset) => set({ backgroundPreset: preset }),

      setPlayerSkin: (skin) => set({ playerSkin: skin }),

      resetGame: () => set({
        status: 'menu',
        playerScore: 3,
        playerPosition: { x: 1000, y: 1000 },
        leaderboard: [],
      }),
    }),
    {
      name: 'snake-arena-settings',
      // Only persist settings, not game state
      partialize: (state) => ({
        controlScheme: state.controlScheme,
        musicVolume: state.musicVolume,
        sfxVolume: state.sfxVolume,
        showMinimap: state.showMinimap,
        gameOverSound: state.gameOverSound,
        backgroundPreset: state.backgroundPreset,
        playerSkin: state.playerSkin,
      }),
    }
  )
)
