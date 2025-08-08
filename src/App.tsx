import { GameProvider, useGame } from './contexts/GameContext'
import PlayerSetup from './components/PlayerSetup'
import GameBoard from './components/GameBoard'
import VictoryModal from './components/VictoryModal'

function GameContent() {
  const { state, dispatch } = useGame()

  const handleAddPlayer = (name: string) => {
    dispatch({ type: 'ADD_PLAYER', payload: { name } })
  }

  const handleRemovePlayer = (playerId: string) => {
    dispatch({ type: 'REMOVE_PLAYER', payload: { playerId } })
  }

  const handleStartGame = () => {
    dispatch({ type: 'START_GAME' })
  }

  if (!state.gameStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 to-purple-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-4">
              Smashster
            </h1>
            <p className="text-blue-200">
              A social music timeline game where everyone shares the same device!
            </p>
          </div>
          <PlayerSetup
            players={state.players}
            onAddPlayer={handleAddPlayer}
            onRemovePlayer={handleRemovePlayer}
            onStartGame={handleStartGame}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-purple-900 p-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-white text-center mb-8">
          Smashster
        </h1>
        <GameBoard />
      </div>
    </div>
  )
}

function App() {
  return (
    <GameProvider>
      <GameContent />
      <VictoryModal />
    </GameProvider>
  )
}

export default App