import { useState } from 'react'
import { useGame } from '../contexts/GameContext'
import PlayerScores from './PlayerScores'
import CurrentTurn from './CurrentTurn'
import Timeline from './Timeline'

export default function GameBoard() {
  const { state, dispatch } = useGame()
  const [isDragActive, setIsDragActive] = useState(false)

  const handleCardPlacement = (position: number) => {
    dispatch({
      type: 'PLACE_CARD',
      payload: { position }
    })
    setIsDragActive(false) // Stop showing drop zones after placement
  }

  if (!state.gameStarted || state.gameEnded) {
    return null
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Current Player Turn Indicator */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-center mb-4">
          Current Turn: {state.players[state.currentPlayerIndex]?.name}
        </h2>
        <div className="flex justify-center">
          <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full font-semibold">
            Player {state.currentPlayerIndex + 1} of {state.players.length}
          </div>
        </div>
      </div>

      {/* Main Game Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel - Player Scores */}
        <div className="lg:col-span-1">
          <PlayerScores />
        </div>

        {/* Center Panel - Current Turn */}
        <div className="lg:col-span-2">
          <CurrentTurn onDragStateChange={setIsDragActive} />
        </div>
      </div>

      {/* Timeline Area with Drag-Drop */}
      <Timeline 
        currentSong={state.currentSong}
        onCardPlacement={handleCardPlacement}
        isDragActive={isDragActive}
      />
    </div>
  )
}