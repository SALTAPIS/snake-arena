import { useCallback, useState, useEffect } from 'react'
import { useGameStore } from '../../store'
import { AudioManager, GAME_OVER_SOUND_NAMES, type GameOverSoundType } from '../../audio/AudioManager'
import { BACKGROUND_PRESETS, PLAYER_SKINS } from '../../constants'
import './Preferences.css'

interface PreferencesProps {
  onClose: () => void
}

type TabId = 'gameplay' | 'audio' | 'visuals'

const GAME_OVER_SOUNDS: GameOverSoundType[] = [
  'descending',
  'dissonant',
  'sad',
  'buzzer',
  'deep',
  'wahwah',
]

const BACKGROUND_IDS = Object.keys(BACKGROUND_PRESETS)
const SKIN_IDS = Object.keys(PLAYER_SKINS)

const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: 'gameplay', label: 'Gameplay', icon: '🎮' },
  { id: 'audio', label: 'Audio', icon: '🔊' },
  { id: 'visuals', label: 'Aussehen', icon: '🎨' },
]

export function Preferences({ onClose }: PreferencesProps) {
  const [activeTab, setActiveTab] = useState<TabId>('gameplay')
  const [isFullscreen, setIsFullscreen] = useState(false)

  const {
    controlScheme,
    setControlScheme,
    musicVolume,
    setMusicVolume,
    sfxVolume,
    setSfxVolume,
    gameOverSound,
    setGameOverSound,
    showMinimap,
    toggleMinimap,
    backgroundPreset,
    setBackgroundPreset,
    playerSkin,
    setPlayerSkin,
  } = useGameStore()

  // Track fullscreen state
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    setIsFullscreen(!!document.fullscreenElement)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch (err) {
      console.error('Fullscreen error:', err)
    }
  }, [])

  const handleMusicVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const volume = parseFloat(e.target.value)
    setMusicVolume(volume)
    AudioManager.setMusicVolume(volume)
  }, [setMusicVolume])

  const handleSfxVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const volume = parseFloat(e.target.value)
    setSfxVolume(volume)
    AudioManager.setSfxVolume(volume)
  }, [setSfxVolume])

  const handleGameOverSoundChange = useCallback((sound: GameOverSoundType) => {
    setGameOverSound(sound)
    AudioManager.setGameOverSound(sound)
  }, [setGameOverSound])

  const handlePreviewSound = useCallback((sound: GameOverSoundType, e: React.MouseEvent) => {
    e.stopPropagation()
    AudioManager.previewGameOverSound(sound)
  }, [])

  return (
    <div className="preferences-overlay">
      <div className="preferences-panel">
        {/* Header */}
        <div className="preferences-header">
          <h2>Einstellungen</h2>
          <button className="close-button" onClick={onClose} aria-label="Schließen">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tab Navigation */}
        <nav className="preferences-tabs">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="tab-icon">{tab.icon}</span>
              <span className="tab-label">{tab.label}</span>
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="preferences-content">
          {/* Gameplay Tab */}
          {activeTab === 'gameplay' && (
            <div className="tab-content">
              {/* Controls */}
              <section className="settings-card">
                <div className="card-header">
                  <h3>Steuerung</h3>
                  <p className="card-description">Wähle deine bevorzugte Steuerungsart</p>
                </div>
                <div className="control-options">
                  <button
                    className={`control-card ${controlScheme === 'mouse' ? 'active' : ''}`}
                    onClick={() => setControlScheme('mouse')}
                  >
                    <span className="control-icon">🖱️</span>
                    <span className="control-title">Maus / Touch</span>
                    <span className="control-desc">Schlange folgt dem Cursor</span>
                  </button>
                  <button
                    className={`control-card ${controlScheme === 'keyboard' ? 'active' : ''}`}
                    onClick={() => setControlScheme('keyboard')}
                  >
                    <span className="control-icon">⌨️</span>
                    <span className="control-title">Tastatur</span>
                    <span className="control-desc">WASD oder Pfeiltasten</span>
                  </button>
                </div>
              </section>

              {/* Display Options */}
              <section className="settings-card">
                <div className="card-header">
                  <h3>Anzeige</h3>
                </div>
                <div className="toggle-options">
                  <div className="toggle-row">
                    <div className="toggle-info">
                      <span className="toggle-label">Minimap</span>
                      <span className="toggle-desc">Zeigt deine Position auf der Karte</span>
                    </div>
                    <button
                      className={`toggle-switch ${showMinimap ? 'active' : ''}`}
                      onClick={toggleMinimap}
                      role="switch"
                      aria-checked={showMinimap}
                    >
                      <span className="toggle-knob" />
                    </button>
                  </div>
                  <div className="toggle-row">
                    <div className="toggle-info">
                      <span className="toggle-label">Vollbild</span>
                      <span className="toggle-desc">Spiel im Vollbildmodus</span>
                    </div>
                    <button
                      className={`toggle-switch ${isFullscreen ? 'active' : ''}`}
                      onClick={toggleFullscreen}
                      role="switch"
                      aria-checked={isFullscreen}
                    >
                      <span className="toggle-knob" />
                    </button>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* Audio Tab */}
          {activeTab === 'audio' && (
            <div className="tab-content">
              {/* Volume Controls */}
              <section className="settings-card">
                <div className="card-header">
                  <h3>Lautstärke</h3>
                </div>
                <div className="volume-controls">
                  <div className="volume-row">
                    <div className="volume-info">
                      <span className="volume-icon">🎵</span>
                      <span className="volume-label">Musik</span>
                    </div>
                    <div className="volume-slider-container">
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={musicVolume}
                        onChange={handleMusicVolumeChange}
                        className="volume-slider"
                        style={{ '--value': `${musicVolume * 100}%` } as React.CSSProperties}
                      />
                      <span className="volume-value">{Math.round(musicVolume * 100)}%</span>
                    </div>
                  </div>
                  <div className="volume-row">
                    <div className="volume-info">
                      <span className="volume-icon">🔔</span>
                      <span className="volume-label">Effekte</span>
                    </div>
                    <div className="volume-slider-container">
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={sfxVolume}
                        onChange={handleSfxVolumeChange}
                        className="volume-slider"
                        style={{ '--value': `${sfxVolume * 100}%` } as React.CSSProperties}
                      />
                      <span className="volume-value">{Math.round(sfxVolume * 100)}%</span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Game Over Sounds */}
              <section className="settings-card">
                <div className="card-header">
                  <h3>Game Over Sound</h3>
                  <p className="card-description">Wähle den Sound bei Spielende</p>
                </div>
                <div className="sound-grid">
                  {GAME_OVER_SOUNDS.map((sound) => (
                    <button
                      key={sound}
                      className={`sound-card ${gameOverSound === sound ? 'active' : ''}`}
                      onClick={() => handleGameOverSoundChange(sound)}
                    >
                      <span className="sound-icon-large">
                        {sound === 'descending' && '📉'}
                        {sound === 'dissonant' && '🎵'}
                        {sound === 'sad' && '😢'}
                        {sound === 'buzzer' && '🔔'}
                        {sound === 'deep' && '🔊'}
                        {sound === 'wahwah' && '🎺'}
                      </span>
                      <span className="sound-name">{GAME_OVER_SOUND_NAMES[sound]}</span>
                      <button
                        className="preview-btn"
                        onClick={(e) => handlePreviewSound(sound, e)}
                        aria-label="Anhören"
                      >
                        ▶
                      </button>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* Visuals Tab */}
          {activeTab === 'visuals' && (
            <div className="tab-content">
              {/* Character/Skin Selection */}
              <section className="settings-card">
                <div className="card-header">
                  <h3>Charakter</h3>
                  <p className="card-description">Wähle das Aussehen deiner Schlange</p>
                </div>
                <div className="skin-grid">
                  {SKIN_IDS.map((id) => {
                    const skin = PLAYER_SKINS[id]
                    return (
                      <button
                        key={id}
                        className={`skin-card ${playerSkin === id ? 'active' : ''}`}
                        onClick={() => setPlayerSkin(id)}
                      >
                        <div className="skin-preview-large">
                          <div
                            className="skin-body"
                            style={{
                              background: skin.pattern === 'gradient'
                                ? `linear-gradient(90deg, ${skin.colors.primary}, ${skin.colors.secondary})`
                                : skin.pattern === 'stripes'
                                ? `repeating-linear-gradient(90deg, ${skin.colors.primary} 0px, ${skin.colors.primary} 6px, ${skin.colors.secondary} 6px, ${skin.colors.secondary} 12px)`
                                : skin.colors.primary,
                              boxShadow: `0 4px 12px ${skin.colors.shadow}`,
                            }}
                          >
                            {skin.pattern === 'dots' && (
                              <>
                                <div className="skin-dot" style={{ backgroundColor: skin.colors.secondary, left: '20%' }} />
                                <div className="skin-dot" style={{ backgroundColor: skin.colors.secondary, left: '50%' }} />
                                <div className="skin-dot" style={{ backgroundColor: skin.colors.secondary, left: '80%' }} />
                              </>
                            )}
                          </div>
                        </div>
                        <span className="skin-label">{skin.name}</span>
                      </button>
                    )
                  })}
                </div>
              </section>

              {/* Background Selection */}
              <section className="settings-card">
                <div className="card-header">
                  <h3>Hintergrund</h3>
                  <p className="card-description">Wähle das Arena-Theme</p>
                </div>
                <div className="background-grid">
                  {BACKGROUND_IDS.map((id) => {
                    const preset = BACKGROUND_PRESETS[id]
                    return (
                      <button
                        key={id}
                        className={`background-card ${backgroundPreset === id ? 'active' : ''}`}
                        onClick={() => setBackgroundPreset(id)}
                      >
                        <div
                          className="background-preview-large"
                          style={{
                            backgroundColor: preset.bgColor,
                            borderColor: preset.boundaryColor,
                          }}
                        >
                          <div
                            className="background-pattern-preview"
                            style={{
                              backgroundImage: preset.pattern === 'grid'
                                ? `linear-gradient(${preset.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${preset.gridColor} 1px, transparent 1px)`
                                : preset.pattern === 'dots'
                                ? `radial-gradient(${preset.gridColor} 2px, transparent 2px)`
                                : preset.pattern === 'lines'
                                ? `linear-gradient(90deg, ${preset.gridColor} 1px, transparent 1px)`
                                : 'none',
                              backgroundSize: '12px 12px',
                            }}
                          />
                          <div
                            className="background-boundary"
                            style={{ borderColor: preset.boundaryColor }}
                          />
                        </div>
                        <span className="background-label">{preset.name}</span>
                      </button>
                    )
                  })}
                </div>
              </section>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="preferences-footer">
          <button className="done-button" onClick={onClose}>
            Fertig
          </button>
        </div>
      </div>
    </div>
  )
}
