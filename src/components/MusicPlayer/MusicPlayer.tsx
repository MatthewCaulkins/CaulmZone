'use client'

import { useEffect, useRef, useState } from 'react'
import './MusicPlayer.scss'

const TRACKS = [
  {
    title: 'Late Afternoon',
    src: '/audio/stargazer/Late-Afternoon.mp3',
  },
  {
    title: 'Lavender Night',
    src: '/audio/stargazer/Lavender%20Night.mp3',
  },
  {
    title: 'Night Sky Groove',
    src: '/audio/stargazer/Night%20Sky%20Groove.mp3',
  },
  {
    title: 'Vinyl Wobble',
    src: '/audio/stargazer/Vinyl%20Wobble.mp3',
  },
]

const STORAGE_KEY = 'caulmzone-music'

type MusicPreferences = {
  track: number
  volume: number
}

export function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null)
  const playerRef = useRef<HTMLDivElement>(null)
  const continuePlaybackRef = useRef(false)

  const [open, setOpen] = useState(false)

  const [trackIndex, setTrackIndex] = useState(0)
  const [volume, setVolume] = useState(0.35)
  const [muted, setMuted] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (playerRef.current && !playerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)

      if (stored) {
        const preferences = JSON.parse(stored) as Partial<MusicPreferences>

        if (typeof preferences.track === 'number') {
          setTrackIndex(Math.max(0, Math.min(TRACKS.length - 1, preferences.track)))
        }

        if (typeof preferences.volume === 'number') {
          setVolume(Math.max(0, Math.min(1, preferences.volume)))
        }
      }
    } catch {
      // Invalid stored preferences: use defaults.
    }

    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        track: trackIndex,
        volume,
      }),
    )
  }, [trackIndex, volume, ready])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    audio.volume = volume
    audio.muted = muted
  }, [volume, muted])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    audio.load()

    if (continuePlaybackRef.current) {
      void audio.play().catch(() => {
        setPlaying(false)
      })
    }
  }, [trackIndex])

  const play = async () => {
    const audio = audioRef.current
    if (!audio) return

    try {
      await audio.play()
      setPlaying(true)
    } catch {
      setPlaying(false)
    }
  }

  const togglePlayback = () => {
    const audio = audioRef.current
    if (!audio) return

    if (audio.paused) {
      void play()
    } else {
      audio.pause()
      setPlaying(false)
    }
  }

  const changeTrack = (direction: number, autoAdvance = false) => {
    const audio = audioRef.current
    if (!audio) return

    continuePlaybackRef.current = autoAdvance || !audio.paused

    setTrackIndex((index) => (index + direction + TRACKS.length) % TRACKS.length)
  }

  const handleEnded = () => {
    changeTrack(1, true)
  }

  const handleVolumeChange = (value: number) => {
    setVolume(value)

    if (value > 0 && muted) {
      setMuted(false)
    }
  }

  return (
    <div ref={playerRef} className={`music-player ${open ? 'music-player--open' : ''}`}>
      <audio
        ref={audioRef}
        src={TRACKS[trackIndex].src}
        preload="none"
        onEnded={handleEnded}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />

      <button
        type="button"
        className={`music-player__trigger ${playing ? 'is-playing' : ''}`}
        onClick={() => setOpen((value) => !value)}
        aria-label="Caulm Radio"
        aria-expanded={open}
        aria-controls="caulm-radio-panel"
        title="Caulm Radio"
      >
        <span aria-hidden="true">♫</span>
      </button>

      {open && (
        <div id="caulm-radio-panel" className="music-player__panel">
          <div className="music-player__heading">
            <span className="music-player__label">✦ CAULM RADIO</span>
          </div>

          <div className="music-player__track">
            <span className="music-player__track-title">{TRACKS[trackIndex].title}</span>

            <span className="music-player__track-count">
              {String(trackIndex + 1).padStart(2, '0')} / {String(TRACKS.length).padStart(2, '0')}
            </span>
          </div>

          <div className="music-player__controls">
            <button type="button" onClick={() => changeTrack(-1)} aria-label="Previous song">
              ‹
            </button>

            <button
              type="button"
              className="music-player__play"
              onClick={togglePlayback}
              aria-label={playing ? 'Pause music' : 'Play music'}
            >
              {playing ? 'Ⅱ' : '▶'}
            </button>

            <button type="button" onClick={() => changeTrack(1)} aria-label="Next song">
              ›
            </button>

            <button
              type="button"
              className="music-player__mute"
              onClick={() => setMuted(!muted)}
              aria-label={muted ? 'Unmute music' : 'Mute music'}
            >
              {muted || volume === 0 ? '×' : '♪'}
            </button>

            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(event) => handleVolumeChange(Number(event.target.value))}
              aria-label="Music volume"
              className="music-player__volume"
            />
          </div>
        </div>
      )}
    </div>
  )
}
