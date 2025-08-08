import { useGame } from '../contexts/GameContext'

export default function VictoryModal() {
  const { state, dispatch } = useGame()

  if (!state.gameEnded || !state.winnerId) {
    return null
  }

  const winner = state.players.find(p => p.id === state.winnerId)
  if (!winner) return null

  const sortedPlayers = [...state.players].sort((a, b) => {
    // Sort by cards first, then by score
    if (a.cards.length !== b.cards.length) {
      return b.cards.length - a.cards.length
    }
    return b.score - a.score
  })

  const handlePlayAgain = () => {
    dispatch({ type: 'RESET_GAME' })
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <div className="text-center">
          <div className="text-6xl mb-4">🏆</div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            {winner.name} Wins!
          </h2>
          <p className="text-gray-600 mb-6">
            First to complete their timeline with 10 cards!
          </p>
        </div>

        {/* Final Scores */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3 text-center">Final Scores</h3>
          <div className="space-y-2">
            {sortedPlayers.map((player, index) => (
              <div
                key={player.id}
                className={`flex items-center justify-between p-3 rounded-lg ${
                  player.id === state.winnerId
                    ? 'bg-yellow-100 border-2 border-yellow-400'
                    : 'bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                    index === 0 ? 'bg-yellow-500' :
                    index === 1 ? 'bg-gray-400' :
                    index === 2 ? 'bg-orange-400' : 'bg-gray-300'
                  }`}>
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-semibold">{player.name}</p>
                    <p className="text-sm text-gray-600">{player.cards.length}/10 cards</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-green-600">{player.score}</p>
                  <p className="text-xs text-gray-500">points</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={handlePlayAgain}
            className="w-full py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700"
          >
            Play Again
          </button>
        </div>

        <div className="mt-4 text-center text-sm text-gray-500">
          <p>🎵 Thanks for playing Smashster!</p>
        </div>
      </div>
    </div>
  )
}