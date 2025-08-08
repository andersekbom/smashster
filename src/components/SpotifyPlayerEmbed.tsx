import { useState, useEffect } from 'react'
import { Song } from '../types/game'

interface SpotifyPlayerEmbedProps {
  song: Song
  onPlay?: () => void
}

export default function SpotifyPlayerEmbed({ song, onPlay }: SpotifyPlayerEmbedProps) {
  const [isLoading, setIsLoading] = useState(true)
  
  // Use the spotifyTrackId directly from the song data
  const trackId = song.spotifyTrackId

  useEffect(() => {
    setIsLoading(true)
    const timer = setTimeout(() => {
      setIsLoading(false)
      onPlay?.()
    }, 1500)
    return () => clearTimeout(timer)
  }, [song.id, onPlay])

  if (!trackId) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-700">Invalid Spotify Track ID</p>
      </div>
    )
  }

  return (
    <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold flex items-center">
          🎵 Now Playing - Track #{song.id}
        </h4>
        <div className="flex items-center space-x-2">
          <div className="flex space-x-1">
            <div className="w-1 h-4 bg-white animate-pulse"></div>
            <div className="w-1 h-4 bg-white animate-pulse" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-1 h-4 bg-white animate-pulse" style={{ animationDelay: '0.4s' }}></div>
          </div>
        </div>
      </div>

      {/* Embedded Spotify Player */}
      <div className="relative bg-green-600 bg-opacity-50 rounded-lg p-2 mb-4">
        {isLoading && (
          <div className="absolute inset-0 bg-green-400 bg-opacity-50 rounded-lg flex items-center justify-center z-10">
            <div className="text-white flex items-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Loading player...
            </div>
          </div>
        )}
        <iframe
          src={`https://open.spotify.com/embed/track/${trackId}?utm_source=generator`}
          width="100%"
          height="152"
          style={{ border: 0 }}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          className="rounded-lg"
          title="Spotify"
          onLoad={() => setIsLoading(false)}
        />
      </div>

      {/* Instructions */}
      <div className="text-center">
        <div className="bg-blue-500 bg-opacity-20 rounded-lg p-3 mb-3">
          <p className="text-blue-100 text-sm font-semibold mb-2">
            🎯 Current Player: Look Away While Playing!
          </p>
          <p className="text-blue-200 text-xs">
            Other players: Help ensure the guesser doesn't peek at the song info
          </p>
        </div>
        <p className="text-green-100 text-sm">
          🎧 Click play above, listen carefully, and make your guess below
        </p>
      </div>
    </div>
  )
}