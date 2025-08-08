import { useState, useEffect } from 'react'

// Spotify OAuth configuration
const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID || 'your-client-id-here'
const REDIRECT_URI = import.meta.env.VITE_SPOTIFY_REDIRECT_URI || 'http://127.0.0.1:5173'
const SCOPES = [
  'streaming',
  'user-read-email',
  'user-read-private',
  'user-read-playback-state',
  'user-modify-playback-state'
].join(' ')

interface SpotifyAuthProps {
  onAuthSuccess: (token: string) => void
  onAuthError: (error: string) => void
}

export default function SpotifyAuth({ onAuthSuccess, onAuthError }: SpotifyAuthProps) {
  const [isAuthenticating, setIsAuthenticating] = useState(false)

  useEffect(() => {
    // Check for token in URL fragment first (implicit flow)
    const hash = window.location.hash.substring(1)
    if (hash) {
      const params = new URLSearchParams(hash)
      const token = params.get('access_token')
      const error = params.get('error')

      if (error) {
        onAuthError(`Spotify auth error: ${error}`)
        return
      }

      if (token) {
        console.log('Token received from URL:', token.substring(0, 20) + '...')
        localStorage.setItem('spotify_access_token', token)
        // Clear the hash from URL
        window.history.replaceState(null, '', window.location.pathname)
        onAuthSuccess(token)
        return
      }
    }

    // Check if we're returning from Spotify auth (code flow)
    const urlParams = new URLSearchParams(window.location.search)
    const code = urlParams.get('code')
    const error = urlParams.get('error')

    if (error) {
      onAuthError(`Spotify auth error: ${error}`)
      return
    }

    if (code) {
      // Exchange code for token (in a real app, this should be done on the server)
      handleAuthCode(code)
      return
    }

    // Check for existing token in localStorage
    const savedToken = localStorage.getItem('spotify_access_token')
    if (savedToken) {
      console.log('Using saved token:', savedToken.substring(0, 20) + '...')
      onAuthSuccess(savedToken)
    }
  }, [onAuthSuccess, onAuthError])

  const handleLogin = () => {
    setIsAuthenticating(true)
    
    const authUrl = new URL('https://accounts.spotify.com/authorize')
    authUrl.searchParams.append('response_type', 'code')
    authUrl.searchParams.append('client_id', CLIENT_ID)
    authUrl.searchParams.append('scope', SCOPES)
    authUrl.searchParams.append('redirect_uri', REDIRECT_URI)
    authUrl.searchParams.append('show_dialog', 'true')

    window.location.href = authUrl.toString()
  }

  const handleAuthCode = async (code: string) => {
    try {
      // Note: In production, this should be done on your backend
      // For MVP, we'll use implicit flow instead
      console.warn('Code flow requires backend. Using implicit flow instead.')
      handleImplicitFlow()
    } catch (error) {
      onAuthError('Failed to exchange auth code')
    }
  }

  const handleImplicitFlow = () => {
    const authUrl = new URL('https://accounts.spotify.com/authorize')
    authUrl.searchParams.append('response_type', 'token')
    authUrl.searchParams.append('client_id', CLIENT_ID)
    authUrl.searchParams.append('scope', SCOPES)
    authUrl.searchParams.append('redirect_uri', REDIRECT_URI)
    authUrl.searchParams.append('show_dialog', 'true')

    window.location.href = authUrl.toString()
  }


  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 to-black flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-8">
        <div className="text-center">
          <div className="text-6xl mb-6">🎵</div>
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            Smashster
          </h1>
          <p className="text-gray-600 mb-8">
            Connect your Spotify Premium account to play the music timeline game!
          </p>

          <div className="space-y-4 mb-6">
            <div className="flex items-center text-sm text-gray-600">
              <span className="text-green-500 mr-2">✓</span>
              Play full songs with embedded player
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <span className="text-green-500 mr-2">✓</span>
              Hide song info until after guessing
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <span className="text-green-500 mr-2">✓</span>
              Social party game experience
            </div>
          </div>

          <button
            onClick={handleLogin}
            disabled={isAuthenticating}
            className="w-full py-3 bg-green-500 text-white font-semibold rounded-full hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isAuthenticating ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Connecting...
              </>
            ) : (
              <>
                <span className="mr-2">🎧</span>
                Connect with Spotify Premium
              </>
            )}
          </button>

          <p className="text-xs text-gray-500 mt-4">
            Requires Spotify Premium account for Web Playback
          </p>
        </div>
      </div>
    </div>
  )
}