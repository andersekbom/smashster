import { useState, DragEvent } from 'react'
import { useGame } from '../contexts/GameContext'
import songData from '../data/songs.json'
import SpotifyPlayerEmbed from './SpotifyPlayerEmbed'

interface CurrentTurnProps {
  onDragStateChange?: (isDragging: boolean) => void
}

export default function CurrentTurn({ onDragStateChange }: CurrentTurnProps = {}) {
  const { state, dispatch } = useGame()
  const [isSelectingSong, setIsSelectingSong] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [lastResult, setLastResult] = useState<{
    correct: boolean
    actualYear: number
    actualTitle: string
    actualArtist: string
  } | null>(null)

  const currentPlayer = state.players[state.currentPlayerIndex]

  const handleSelectRandomSong = () => {
    // Get songs that haven't been used yet
    const availableSongs = songData.filter(song => !state.usedSongIds.has(song.id))
    
    if (availableSongs.length === 0) {
      alert('No more songs available!')
      return
    }

    // Select random song
    const randomIndex = Math.floor(Math.random() * availableSongs.length)
    const selectedSong = availableSongs[randomIndex]

    dispatch({ type: 'SELECT_SONG', payload: { song: selectedSong } })
    setIsSelectingSong(false)
  }

  const handleStartTurn = () => {
    setIsSelectingSong(true)
    setIsDragging(false) // Reset dragging state for new turn
    handleSelectRandomSong()
  }

  const handleCardPlacement = (position: number) => {
    if (!state.currentSong) return

    const song = state.currentSong
    
    // Store result for display
    setLastResult({
      correct: true, // Will be updated based on actual placement result
      actualYear: song.year,
      actualTitle: song.title,
      actualArtist: song.artist
    })

    // Place the card
    dispatch({
      type: 'PLACE_CARD',
      payload: { position }
    })

    setShowResult(true)
  }

  const handleNextTurn = () => {
    dispatch({ type: 'NEXT_TURN' })
    setShowResult(false)
    setLastResult(null)
    setIsDragging(false) // Reset dragging state
  }

  const handleDragStart = (e: DragEvent) => {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', 'mystery-song')
    
    // Create a small, transparent drag image
    const dragImage = document.createElement('div')
    dragImage.innerHTML = '🎵'
    dragImage.style.fontSize = '24px'
    dragImage.style.opacity = '0.7'
    dragImage.style.backgroundColor = 'rgba(147, 51, 234, 0.8)'
    dragImage.style.color = 'white'
    dragImage.style.padding = '8px'
    dragImage.style.borderRadius = '8px'
    dragImage.style.position = 'absolute'
    dragImage.style.top = '-1000px'
    document.body.appendChild(dragImage)
    
    e.dataTransfer.setDragImage(dragImage, 20, 20)
    
    // Clean up after a brief delay
    setTimeout(() => {
      if (document.body.contains(dragImage)) {
        document.body.removeChild(dragImage)
      }
    }, 100)
    
    setIsDragging(true)
    onDragStateChange?.(true) // Notify parent that dragging started
  }

  const handleDragEnd = () => {
    setIsDragging(false)
    onDragStateChange?.(false) // Notify parent that dragging ended
  }

  if (!state.currentSong) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="text-center">
          <h3 className="text-xl font-bold mb-4">
            {currentPlayer?.name}'s Turn
          </h3>
          <p className="text-gray-600 mb-6">
            Ready to hear the next song?
          </p>
          <button
            onClick={handleStartTurn}
            disabled={isSelectingSong}
            className="px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:opacity-50"
          >
            {isSelectingSong ? 'Selecting Song...' : 'Start Turn'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-bold mb-4">
        {currentPlayer?.name}'s Turn
      </h3>
      
      {/* Spotify Player */}
      <div className="mb-6">
        <SpotifyPlayerEmbed
          song={state.currentSong}
        />
      </div>

{/* Show Result or Drag-Drop Interface */}
      {showResult && lastResult ? (
        <div className="space-y-4">
          <div className={`p-4 rounded-lg ${
            currentPlayer?.cards.find(c => c.song.id === state.currentSong?.id)?.correct 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            <h4 className="font-bold text-lg mb-2">
              {currentPlayer?.cards.find(c => c.song.id === state.currentSong?.id)?.correct 
                ? '✅ Correct Timeline Placement!' 
                : '❌ Incorrect Timeline Placement'
              }
            </h4>
            <div className="space-y-1 text-sm">
              <p><strong>Song:</strong> "{lastResult.actualTitle}" by {lastResult.actualArtist} ({lastResult.actualYear})</p>
            </div>
          </div>
          
          <button
            onClick={handleNextTurn}
            className="w-full py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700"
          >
            Next Player
          </button>
        </div>
      ) : (
        /* Only show mystery card if it hasn't been placed yet */
        currentPlayer && !currentPlayer.cards.find(c => c.song.id === state.currentSong?.id) ? (
          <div className="space-y-6">
            {/* Instructions */}
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">🎯 How to Play:</h4>
              <p className="text-sm text-blue-700">
                Drag the mystery song card below onto the timeline to place it in chronological order relative to your other songs. You don't need to guess the exact year - just place it correctly before or after your existing cards!
              </p>
            </div>

            {/* Mystery Song Card (Draggable) */}
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-4">Drag this card to your timeline:</p>
              <div
                draggable
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                className={`inline-block cursor-move transform transition-all duration-200 ${
                  isDragging 
                    ? 'opacity-30 scale-75 pointer-events-none' 
                    : 'hover:scale-105 hover:shadow-xl'
                }`}
              >
                <div className="bg-gradient-to-r from-purple-500 to-blue-600 text-white p-6 rounded-lg shadow-lg max-w-xs">
                  <div className="text-center">
                    <div className="text-3xl mb-3">🎵</div>
                    <h3 className="font-bold text-lg mb-2">Mystery Song</h3>
                    <p className="text-sm opacity-90">Listen and place on timeline</p>
                    <div className="mt-3 text-xs bg-white bg-opacity-20 rounded-full px-3 py-1">
                      Track #{state.currentSong?.id}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Card has been placed - show waiting state with Next Player button */
          <div className="space-y-4">
            <div className="text-center py-6">
              <div className="text-4xl mb-4">✅</div>
              <h4 className="text-lg font-semibold text-green-600 mb-2">Song Placed!</h4>
              <p className="text-sm text-gray-600">
                The mystery song has been added to your timeline.
              </p>
            </div>
            
            <button
              onClick={handleNextTurn}
              className="w-full py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700"
            >
              Next Player
            </button>
          </div>
        )
      )}
    </div>
  )
}