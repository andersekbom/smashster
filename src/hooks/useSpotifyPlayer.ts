import { useState, useEffect, useCallback } from 'react'

interface SpotifyPlayer {
  connect: () => Promise<boolean>
  disconnect: () => void
  addListener: (event: string, callback: (data: any) => void) => boolean
  removeListener: (event: string, callback?: (data: any) => void) => boolean
  getCurrentState: () => Promise<any>
  setName: (name: string) => Promise<void>
  getVolume: () => Promise<number>
  setVolume: (volume: number) => Promise<void>
  pause: () => Promise<void>
  resume: () => Promise<void>
  togglePlay: () => Promise<void>
  seek: (position: number) => Promise<void>
  previousTrack: () => Promise<void>
  nextTrack: () => Promise<void>
}

declare global {
  interface Window {
    onSpotifyWebPlaybackSDKReady: () => void
    Spotify: {
      Player: new (options: {
        name: string
        getOAuthToken: (callback: (token: string) => void) => void
        volume: number
      }) => SpotifyPlayer
    }
  }
}

export interface PlayerState {
  isReady: boolean
  isPlaying: boolean
  currentTrack: any
  position: number
  duration: number
  deviceId: string | null
}

export function useSpotifyPlayer(accessToken: string) {
  const [player, setPlayer] = useState<SpotifyPlayer | null>(null)
  const [playerState, setPlayerState] = useState<PlayerState>({
    isReady: false,
    isPlaying: false,
    currentTrack: null,
    position: 0,
    duration: 0,
    deviceId: null
  })
  const [error, setError] = useState<string | null>(null)

  // Initialize Spotify Web Playback SDK
  useEffect(() => {
    if (!accessToken) return

    const initializePlayer = () => {
      const spotifyPlayer = new window.Spotify.Player({
        name: 'Smashster',
        getOAuthToken: (cb: (token: string) => void) => {
          cb(accessToken)
        },
        volume: 0.5
      })

      // Error handling
      spotifyPlayer.addListener('initialization_error', ({ message }: any) => {
        setError(`Initialization error: ${message}`)
      })

      spotifyPlayer.addListener('authentication_error', ({ message }: any) => {
        setError(`Authentication error: ${message}`)
      })

      spotifyPlayer.addListener('account_error', ({ message }: any) => {
        setError(`Account error: ${message}`)
      })

      spotifyPlayer.addListener('playback_error', ({ message }: any) => {
        setError(`Playback error: ${message}`)
      })

      // Ready
      spotifyPlayer.addListener('ready', ({ device_id }: any) => {
        console.log('Ready with Device ID', device_id)
        setPlayerState(prev => ({ ...prev, isReady: true, deviceId: device_id }))
        setError(null)
      })

      // Not ready
      spotifyPlayer.addListener('not_ready', ({ device_id }: any) => {
        console.log('Device ID has gone offline', device_id)
        setPlayerState(prev => ({ ...prev, isReady: false }))
      })

      // Player state changes
      spotifyPlayer.addListener('player_state_changed', (state: any) => {
        if (!state) return

        setPlayerState(prev => ({
          ...prev,
          isPlaying: !state.paused,
          currentTrack: state.track_window.current_track,
          position: state.position,
          duration: state.duration
        }))
      })

      // Connect to the player
      spotifyPlayer.connect().then((success: boolean) => {
        if (success) {
          console.log('Successfully connected to Spotify!')
        } else {
          setError('Failed to connect to Spotify')
        }
      })

      setPlayer(spotifyPlayer)
    }

    // Check if SDK is already loaded
    if (window.Spotify) {
      initializePlayer()
    } else {
      // Wait for SDK to load
      window.onSpotifyWebPlaybackSDKReady = initializePlayer
    }

    return () => {
      if (player) {
        player.disconnect()
      }
    }
  }, [accessToken])

  const playTrack = useCallback(async (trackUri: string) => {
    if (!playerState.deviceId || !accessToken) return

    try {
      const response = await fetch(`https://api.spotify.com/v1/me/player/play?device_id=${playerState.deviceId}`, {
        method: 'PUT',
        body: JSON.stringify({ uris: [trackUri] }),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to play track')
      }
    } catch (err) {
      setError(`Failed to play track: ${err}`)
    }
  }, [playerState.deviceId, accessToken])

  const pause = useCallback(() => {
    if (player) {
      player.pause()
    }
  }, [player])

  const resume = useCallback(() => {
    if (player) {
      player.resume()
    }
  }, [player])

  const seek = useCallback((position: number) => {
    if (player) {
      player.seek(position)
    }
  }, [player])

  return {
    player,
    playerState,
    error,
    playTrack,
    pause,
    resume,
    seek
  }
}