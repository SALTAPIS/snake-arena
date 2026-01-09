import { Howl, Howler } from 'howler'

export type GameOverSoundType =
  | 'descending'    // Abwärts gerichtete Tonfolge
  | 'dissonant'     // Dissonante Akkorde
  | 'sad'           // Traurige/dramatische Töne
  | 'buzzer'        // Quiz-Show Buzzer
  | 'deep'          // Dumpfe, tiefe Töne
  | 'wahwah'        // Wah-wah Trompeten-Effekt

export const GAME_OVER_SOUND_NAMES: Record<GameOverSoundType, string> = {
  descending: 'Fallende Melodie',
  dissonant: 'Dissonante Akkorde',
  sad: 'Dramatisch',
  buzzer: 'Quiz-Buzzer',
  deep: 'Tiefer Bass',
  wahwah: 'Wah-Wah Trompete',
}

class AudioManagerClass {
  private sounds: Map<string, Howl> = new Map()
  private musicVolume: number = 0.5
  private sfxVolume: number = 0.7
  private initialized: boolean = false
  private currentGameOverSound: GameOverSoundType = 'descending'

  init(): void {
    if (this.initialized) return

    // Eat sound - short blip
    this.sounds.set('eat', new Howl({
      src: ['data:audio/wav;base64,' + this.generateTone(880, 0.05, 'sine')],
      volume: this.sfxVolume,
    }))

    // Power-up sound - ascending tones
    this.sounds.set('powerup', new Howl({
      src: ['data:audio/wav;base64,' + this.generateTone(440, 0.1, 'sine', true)],
      volume: this.sfxVolume,
    }))

    // Collision sound - low thump
    this.sounds.set('collision', new Howl({
      src: ['data:audio/wav;base64,' + this.generateTone(150, 0.15, 'square')],
      volume: this.sfxVolume,
    }))

    // Generate all game over sound variants
    this.generateAllGameOverSounds()

    // Background music - simple loop
    this.sounds.set('music', new Howl({
      src: ['data:audio/wav;base64,' + this.generateMusic()],
      volume: this.musicVolume,
      loop: true,
    }))

    this.initialized = true
  }

  private generateAllGameOverSounds(): void {
    const types: GameOverSoundType[] = ['descending', 'dissonant', 'sad', 'buzzer', 'deep', 'wahwah']
    for (const type of types) {
      this.sounds.set(`gameover_${type}`, new Howl({
        src: ['data:audio/wav;base64,' + this.generateGameOverSound(type)],
        volume: this.sfxVolume,
      }))
    }
  }

  setGameOverSound(type: GameOverSoundType): void {
    this.currentGameOverSound = type
  }

  getGameOverSound(): GameOverSoundType {
    return this.currentGameOverSound
  }

  previewGameOverSound(type: GameOverSoundType): void {
    this.sounds.get(`gameover_${type}`)?.play()
  }

  private generateTone(
    frequency: number,
    duration: number,
    type: OscillatorType,
    ascending: boolean = false,
    descending: boolean = false
  ): string {
    const sampleRate = 44100
    const samples = Math.floor(sampleRate * duration)
    const buffer = new Float32Array(samples)

    for (let i = 0; i < samples; i++) {
      const t = i / sampleRate
      let freq = frequency

      if (ascending) {
        freq = frequency + (frequency * t * 5)
      } else if (descending) {
        freq = frequency - (frequency * t * 0.5)
      }

      let sample: number
      const phase = 2 * Math.PI * freq * t

      switch (type) {
        case 'sine':
          sample = Math.sin(phase)
          break
        case 'square':
          sample = Math.sin(phase) > 0 ? 0.5 : -0.5
          break
        case 'sawtooth':
          sample = 2 * (t * freq - Math.floor(0.5 + t * freq))
          break
        default:
          sample = Math.sin(phase)
      }

      const envelope = Math.min(1, (samples - i) / (sampleRate * 0.05))
      buffer[i] = sample * envelope * 0.3
    }

    return this.encodeWAV(buffer, sampleRate)
  }

  private generateGameOverSound(type: GameOverSoundType): string {
    switch (type) {
      case 'descending':
        return this.generateDescendingSound()
      case 'dissonant':
        return this.generateDissonantSound()
      case 'sad':
        return this.generateSadSound()
      case 'buzzer':
        return this.generateBuzzerSound()
      case 'deep':
        return this.generateDeepSound()
      case 'wahwah':
        return this.generateWahWahSound()
      default:
        return this.generateDescendingSound()
    }
  }

  // 1. Abwärts gerichtete Tonfolge (fallende Melodie)
  private generateDescendingSound(): string {
    const sampleRate = 44100
    const notes = [329.63, 261.63, 220.00, 174.61] // E4 -> C4 -> A3 -> F3
    const noteDuration = 0.15
    const totalDuration = notes.length * noteDuration
    const samples = Math.floor(sampleRate * totalDuration)
    const buffer = new Float32Array(samples)

    for (let i = 0; i < samples; i++) {
      const t = i / sampleRate
      const noteIndex = Math.min(Math.floor(t / noteDuration), notes.length - 1)
      const freq = notes[noteIndex]
      const noteT = t - noteIndex * noteDuration

      const attackTime = noteIndex === 0 ? 0.05 : 0.02
      const attack = Math.min(1, noteT / attackTime)
      const decay = Math.max(0, 1 - noteT / noteDuration)
      const envelope = attack * decay * decay

      const vibrato = 1 + Math.sin(2 * Math.PI * 5 * t) * 0.01
      const sample = Math.sin(2 * Math.PI * freq * vibrato * t) * envelope

      buffer[i] = sample * 0.4
    }

    return this.encodeWAV(buffer, sampleRate)
  }

  // 2. Dissonante Akkorde
  private generateDissonantSound(): string {
    const sampleRate = 44100
    const duration = 0.6
    const samples = Math.floor(sampleRate * duration)
    const buffer = new Float32Array(samples)

    // Dissonante Frequenzen (Tritonus + kleine Sekunde)
    const freqs = [220, 311, 233.08, 246.94] // A3, D#4, Bb3, B3

    for (let i = 0; i < samples; i++) {
      const t = i / sampleRate
      let sample = 0

      // Soft attack
      const attack = Math.min(1, t / 0.08)
      const decay = Math.max(0, 1 - t / duration)
      const envelope = attack * decay * decay

      for (const freq of freqs) {
        sample += Math.sin(2 * Math.PI * freq * t) * 0.25
      }

      // Add some grit
      sample += Math.sin(2 * Math.PI * 110 * t) * 0.1

      buffer[i] = sample * envelope * 0.35
    }

    return this.encodeWAV(buffer, sampleRate)
  }

  // 3. Traurige/dramatische Töne
  private generateSadSound(): string {
    const sampleRate = 44100
    const duration = 0.8
    const samples = Math.floor(sampleRate * duration)
    const buffer = new Float32Array(samples)

    // Moll-Akkord absteigend mit Vibrato
    const baseFreq = 220 // A3

    for (let i = 0; i < samples; i++) {
      const t = i / sampleRate

      // Langsam absteigend
      const pitchDrop = 1 - (t / duration) * 0.15
      const freq = baseFreq * pitchDrop

      // Starkes Vibrato für emotionalen Effekt
      const vibrato = 1 + Math.sin(2 * Math.PI * 4 * t) * 0.02

      // Soft envelope
      const attack = Math.min(1, t / 0.1)
      const decay = Math.pow(Math.max(0, 1 - t / duration), 1.5)
      const envelope = attack * decay

      // Moll-Terz hinzufügen
      let sample = Math.sin(2 * Math.PI * freq * vibrato * t) * 0.5
      sample += Math.sin(2 * Math.PI * freq * 1.2 * vibrato * t) * 0.3 // kleine Terz
      sample += Math.sin(2 * Math.PI * freq * 0.5 * t) * 0.2 // Oktave unten

      buffer[i] = sample * envelope * 0.4
    }

    return this.encodeWAV(buffer, sampleRate)
  }

  // 4. Quiz-Show Buzzer
  private generateBuzzerSound(): string {
    const sampleRate = 44100
    const duration = 0.4
    const samples = Math.floor(sampleRate * duration)
    const buffer = new Float32Array(samples)

    const freq = 180 // Tiefer Buzzer-Ton

    for (let i = 0; i < samples; i++) {
      const t = i / sampleRate

      // Schneller Attack, medium Decay
      const attack = Math.min(1, t / 0.01)
      const decay = Math.max(0, 1 - t / duration)
      const envelope = attack * Math.pow(decay, 0.7)

      // Square wave für harten Buzzer-Sound
      const phase = 2 * Math.PI * freq * t
      let sample = Math.sin(phase) > 0 ? 1 : -1

      // Etwas Obertöne für Schärfe
      sample = sample * 0.6 + Math.sin(phase * 2) * 0.25 + Math.sin(phase * 3) * 0.15

      buffer[i] = sample * envelope * 0.35
    }

    return this.encodeWAV(buffer, sampleRate)
  }

  // 5. Dumpfe, tiefe Töne
  private generateDeepSound(): string {
    const sampleRate = 44100
    const duration = 0.7
    const samples = Math.floor(sampleRate * duration)
    const buffer = new Float32Array(samples)

    for (let i = 0; i < samples; i++) {
      const t = i / sampleRate

      // Sehr tiefe Frequenz
      const freq = 55 + Math.sin(t * 3) * 10 // A1 mit leichtem Wobble

      // Soft envelope
      const attack = Math.min(1, t / 0.08)
      const decay = Math.pow(Math.max(0, 1 - t / duration), 2)
      const envelope = attack * decay

      // Tiefer Sinus mit Subharmonischen
      let sample = Math.sin(2 * Math.PI * freq * t) * 0.6
      sample += Math.sin(2 * Math.PI * freq * 0.5 * t) * 0.3 // Sub-Bass
      sample += Math.sin(2 * Math.PI * freq * 2 * t) * 0.1 // Leichte Obertöne

      buffer[i] = sample * envelope * 0.5
    }

    return this.encodeWAV(buffer, sampleRate)
  }

  // 6. Wah-wah Trompeten-Effekt
  private generateWahWahSound(): string {
    const sampleRate = 44100
    const duration = 0.8
    const samples = Math.floor(sampleRate * duration)
    const buffer = new Float32Array(samples)

    // Drei absteigende "wah" Töne
    const wahDuration = duration / 3

    for (let i = 0; i < samples; i++) {
      const t = i / sampleRate
      const wahIndex = Math.floor(t / wahDuration)
      const wahT = t - wahIndex * wahDuration

      // Absteigende Tonhöhe für jedes "wah"
      const baseFreqs = [294, 247, 196] // D4, B3, G3
      const freq = baseFreqs[Math.min(wahIndex, 2)]

      // Wah-Wah Filter-Effekt (Formant-ähnlich)
      const wahAmount = Math.sin(Math.PI * wahT / wahDuration) // 0 -> 1 -> 0
      const filterFreq = 300 + wahAmount * 800

      // Envelope pro Wah
      const attack = Math.min(1, wahT / 0.03)
      const decay = Math.pow(Math.max(0, 1 - wahT / wahDuration), 1.2)
      const envelope = attack * decay

      // Sawtooth-ähnlicher Klang für Blechbläser-Charakter
      let sample = 0
      for (let h = 1; h <= 8; h++) {
        const harmonic = Math.sin(2 * Math.PI * freq * h * t) / h
        // Einfacher Tiefpass-Filter basierend auf Wah-Position
        const filterAmount = Math.max(0, 1 - (freq * h) / filterFreq)
        sample += harmonic * filterAmount
      }

      buffer[i] = sample * envelope * 0.4
    }

    return this.encodeWAV(buffer, sampleRate)
  }

  private generateMusic(): string {
    const sampleRate = 44100
    const duration = 4
    const samples = sampleRate * duration
    const buffer = new Float32Array(samples)

    const notes = [261.63, 329.63, 392.00, 523.25]

    for (let i = 0; i < samples; i++) {
      const t = i / sampleRate
      let sample = 0

      for (let n = 0; n < notes.length; n++) {
        const freq = notes[n]
        const notePhase = (t * 2 + n * 0.25) % 1
        const noteEnvelope = Math.sin(notePhase * Math.PI)
        sample += Math.sin(2 * Math.PI * freq * t) * noteEnvelope * 0.1
      }

      sample += Math.sin(2 * Math.PI * 65.41 * t) * 0.15

      buffer[i] = sample * 0.3
    }

    return this.encodeWAV(buffer, sampleRate)
  }

  private encodeWAV(samples: Float32Array, sampleRate: number): string {
    const buffer = new ArrayBuffer(44 + samples.length * 2)
    const view = new DataView(buffer)

    const writeString = (offset: number, string: string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i))
      }
    }

    writeString(0, 'RIFF')
    view.setUint32(4, 36 + samples.length * 2, true)
    writeString(8, 'WAVE')
    writeString(12, 'fmt ')
    view.setUint32(16, 16, true)
    view.setUint16(20, 1, true)
    view.setUint16(22, 1, true)
    view.setUint32(24, sampleRate, true)
    view.setUint32(28, sampleRate * 2, true)
    view.setUint16(32, 2, true)
    view.setUint16(34, 16, true)
    writeString(36, 'data')
    view.setUint32(40, samples.length * 2, true)

    for (let i = 0; i < samples.length; i++) {
      const s = Math.max(-1, Math.min(1, samples[i]))
      view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true)
    }

    const bytes = new Uint8Array(buffer)
    let binary = ''
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i])
    }
    return btoa(binary)
  }

  playEat(): void {
    this.sounds.get('eat')?.play()
  }

  playPowerUp(): void {
    this.sounds.get('powerup')?.play()
  }

  playCollision(): void {
    this.sounds.get('collision')?.play()
  }

  playGameOver(): void {
    this.sounds.get(`gameover_${this.currentGameOverSound}`)?.play()
  }

  startMusic(): void {
    const music = this.sounds.get('music')
    if (music && !music.playing()) {
      music.play()
    }
  }

  stopMusic(): void {
    this.sounds.get('music')?.stop()
  }

  setMusicVolume(volume: number): void {
    this.musicVolume = volume
    this.sounds.get('music')?.volume(volume)
  }

  setSfxVolume(volume: number): void {
    this.sfxVolume = volume
    this.sounds.forEach((sound, key) => {
      if (key !== 'music') {
        sound.volume(volume)
      }
    })
  }

  mute(): void {
    Howler.mute(true)
  }

  unmute(): void {
    Howler.mute(false)
  }

  // Unlock audio context for iOS - must be called from user interaction
  unlock(): void {
    // Howler automatically handles this, but we ensure init is called
    if (!this.initialized) {
      this.init()
    }
    // Force Howler to unlock the audio context
    if (Howler.ctx && Howler.ctx.state === 'suspended') {
      Howler.ctx.resume()
    }
  }
}

export const AudioManager = new AudioManagerClass()
