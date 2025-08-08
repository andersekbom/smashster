import { useState } from 'react'

interface PlayerSetupProps {
  players: Array<{ id: string; name: string }>
  onAddPlayer: (name: string) => void
  onRemovePlayer: (playerId: string) => void
  onStartGame: () => void
}

export default function PlayerSetup({ players, onAddPlayer, onRemovePlayer, onStartGame }: PlayerSetupProps) {
  const [newPlayerName, setNewPlayerName] = useState('')

  const handleAddPlayer = () => {
    if (newPlayerName.trim()) {
      onAddPlayer(newPlayerName.trim())
      setNewPlayerName('')
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddPlayer()
    }
  }

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-center mb-6">Add Players</h2>
      
      <div className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            value={newPlayerName}
            onChange={(e) => setNewPlayerName(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Enter player name"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            maxLength={20}
          />
          <button
            onClick={handleAddPlayer}
            disabled={!newPlayerName.trim()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add
          </button>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">Players ({players.length})</h3>
        {players.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No players added yet</p>
        ) : (
          <ul className="space-y-2">
            {players.map((player) => (
              <li key={player.id} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-md">
                <span className="font-medium">{player.name}</span>
                <button
                  onClick={() => onRemovePlayer(player.id)}
                  className="text-red-600 hover:text-red-800 text-sm"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        onClick={onStartGame}
        disabled={players.length < 2}
        className="w-full py-3 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {players.length < 2 ? 'Need at least 2 players' : `Start Game with ${players.length} players`}
      </button>
    </div>
  )
}