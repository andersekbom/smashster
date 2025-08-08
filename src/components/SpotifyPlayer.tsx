import { useEffect } from 'react'
import { Song } from '../types/game'
import { useSpotifyPlayer } from '../hooks/useSpotifyPlayer'

interface SpotifyPlayerProps {
  song: Song
  showSongInfo: boolean
  accessToken: string
  onPlay?: () => void
}

export default function SpotifyPlayer({ song, showSongInfo, accessToken, onPlay }: SpotifyPlayerProps) {
  const { playerState, error, playTrack, pause, resume } = useSpotifyPlayer(accessToken)
  
  // Convert Spotify URL to URI
  // https://open.spotify.com/track/4iV5W9uYEdYUVa79Axb7Rh -> spotify:track:4iV5W9uYEdYUVa79Axb7Rh
  const getTrackUri = (url: string) => {
    const match = url.match(/track\/([a-zA-Z0-9]+)/)
    return match ? `spotify:track:${match[1]}` : null
  }

  const trackUri = getTrackUri(song.spotifyUrl)

  const handlePlay = () => {
    if (trackUri && playerState.isReady) {
      playTrack(trackUri)
      onPlay?.()
    }
  }

  const handleTogglePlay = () => {
    if (playerState.isPlaying) {
      pause()
    } else if (playerState.currentTrack?.uri === trackUri) {
      resume()
    } else {
      handlePlay()
    }
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-700 font-semibold">Spotify Player Error</p>
        <p className="text-red-600 text-sm mt-1">{error}</p>
      </div>
    )
  }

  if (!playerState.isReady) {
    return (
      <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
          <p>Connecting to Spotify...</p>
          <p className="text-sm text-green-200 mt-2">Make sure Spotify is not playing on another device</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold flex items-center">
          🎵 Now Playing
        </h4>
        <div className="flex items-center space-x-2">
          {playerState.isPlaying && (
            <div className="flex space-x-1">
              <div className="w-1 h-4 bg-white animate-pulse"></div>
              <div className="w-1 h-4 bg-white animate-pulse" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-1 h-4 bg-white animate-pulse" style={{ animationDelay: '0.4s' }}></div>
            </div>
          )}
          <span className="text-sm opacity-90">
            {showSongInfo ? `Track #${song.id}` : ''}
          </span>
        </div>
      </div>

      {/* Song Info - Hidden or Revealed */}
      <div className="mb-4">
        {showSongInfo ? (
          <div className="space-y-1">
            <h3 className="text-xl font-bold">{song.title}</h3>
            <p className="text-green-100">by {song.artist}</p>
            <p className="text-green-200 text-sm">Released: {song.year}</p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="h-6 bg-green-400 bg-opacity-50 rounded animate-pulse"></div>
            <div className="h-4 bg-green-400 bg-opacity-30 rounded w-3/4 animate-pulse"></div>
            <p className="text-green-200 text-sm">🤫 Song info hidden until you guess!</p>
          </div>
        )}
      </div>

      {/* Player Controls */}
      <div className="bg-green-600 bg-opacity-50 rounded-lg p-4 mb-4">
        <div className="flex items-center justify-center space-x-4">
          <button
            onClick={handleTogglePlay}
            disabled={!trackUri}
            className="bg-white text-green-600 rounded-full p-3 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {playerState.isPlaying && playerState.currentTrack?.uri === trackUri ? (
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
              </svg>
            )}
          </button>
        </div>
        
        {/* Progress Bar (if playing current track) */}
        {playerState.currentTrack?.uri === trackUri && playerState.duration > 0 && (
          <div className="mt-3">
            <div className="w-full bg-green-400 bg-opacity-30 rounded-full h-2">
              <div 
                className="bg-white h-2 rounded-full transition-all duration-1000"
                style={{ width: `${(playerState.position / playerState.duration) * 100}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-green-200 mt-1">
              <span>{Math.floor(playerState.position / 1000)}s</span>
              <span>{Math.floor(playerState.duration / 1000)}s</span>
            </div>
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="text-center">
        <p className="text-green-100 text-sm">
          {showSongInfo 
            ? "🎉 Song revealed! How did you do?" 
            : "🎧 Listen and make your guess below"
          }
        </p>
      </div>
    </div>
  )
}