import { useCallback } from 'react'
import { useGameStore } from '../../store'
import { AudioManager, GAME_OVER_SOUND_NAMES, type GameOverSoundType } from '../../audio/AudioManager'
import './Preferences.css'

interface PreferencesProps {
  onClose: () => void
}

const GAME_OVER_SOUNDS: GameOverSoundType[] = [
  'descending',
  'dissonant',
  'sad',
  'buzzer',
  'deep',
  'wahwah',
]

export function Preferences({ onClose }: PreferencesProps) {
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
  } = useGameStore()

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
        <div className="preferences-header">
          <h2>Einstellungen</h2>
          <button className="close-button" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="preferences-content">
          {/* Controls Section */}
          <section className="preferences-section">
            <h3>Steuerung</h3>
            <div className="control-options">
              <button
                className={`control-btn ${controlScheme === 'mouse' ? 'active' : ''}`}
                onClick={() => setControlScheme('mouse')}
              >
                Maus
              </button>
              <button
                className={`control-btn ${controlScheme === 'keyboard' ? 'active' : ''}`}
                onClick={() => setControlScheme('keyboard')}
              >
                WASD / Pfeile
              </button>
            </div>
          </section>

          {/* Audio Section */}
          <section className="preferences-section">
            <h3>Audio</h3>

            <div className="volume-control">
              <label>Musik</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={musicVolume}
                onChange={handleMusicVolumeChange}
              />
              <span className="volume-value">{Math.round(musicVolume * 100)}%</span>
            </div>

            <div className="volume-control">
              <label>Effekte</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={sfxVolume}
                onChange={handleSfxVolumeChange}
              />
              <span className="volume-value">{Math.round(sfxVolume * 100)}%</span>
            </div>
          </section>

          {/* Game Over Sound Section */}
          <section className="preferences-section">
            <h3>Game Over Sound</h3>
            <p className="section-hint">Klicke zum Anhören und Auswählen</p>
            <div className="sound-options">
              {GAME_OVER_SOUNDS.map((sound) => (
                <div
                  key={sound}
                  className={`sound-item ${gameOverSound === sound ? 'active' : ''}`}
                  onClick={() => handleGameOverSoundChange(sound)}
                >
                  <span className="sound-icon">
                    {sound === 'descending' && '📉'}
                    {sound === 'dissonant' && '🎵'}
                    {sound === 'sad' && '😢'}
                    {sound === 'buzzer' && '🔔'}
                    {sound === 'deep' && '🔊'}
                    {sound === 'wahwah' && '🎺'}
                  </span>
                  <span className="sound-name">{GAME_OVER_SOUND_NAMES[sound]}</span>
                  <button
                    className="play-sound-btn"
                    onClick={(e) => handlePreviewSound(sound, e)}
                    title="Anhören"
                  >
                    ▶
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Display Section */}
          <section className="preferences-section">
            <h3>Anzeige</h3>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={showMinimap}
                onChange={toggleMinimap}
              />
              <span>Minimap anzeigen</span>
            </label>
          </section>
        </div>

        <div className="preferences-footer">
          <button className="done-button" onClick={onClose}>
            Fertig
          </button>
        </div>
      </div>
    </div>
  )
}
