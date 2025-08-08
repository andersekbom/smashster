import { useGame } from '../contexts/GameContext'

export default function PlayerScores() {
  const { state } = useGame()

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-bold mb-4">Player Scores</h3>
      <div className="space-y-3">
        {state.players.map((player, index) => (
          <div
            key={player.id}
            className={`flex items-center justify-between p-3 rounded-lg ${
              index === state.currentPlayerIndex
                ? 'bg-blue-100 border-2 border-blue-500'
                : 'bg-gray-50'
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                index === state.currentPlayerIndex ? 'bg-blue-500' : 'bg-gray-400'
              }`}>
                {index + 1}
              </div>
              <div>
                <p className="font-semibold">{player.name}</p>
                <p className="text-sm text-gray-600">{player.cards.length}/10 cards</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-green-600">{player.score}</p>
              <p className="text-xs text-gray-500">points</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-3 bg-yellow-50 rounded-lg">
        <h4 className="font-semibold text-yellow-800 mb-2">Win Condition</h4>
        <p className="text-sm text-yellow-700">
          First player to place 10 cards correctly in their timeline wins!
        </p>
      </div>
    </div>
  )
}