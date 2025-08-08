import { createContext, useContext, useReducer, useEffect } from 'react'
import { GameState, GameAction, Player, Song } from '../types/game'
import songData from '../data/songs.json'

const initialState: GameState = {
  players: [],
  currentPlayerIndex: 0,
  currentSong: null,
  gameStarted: false,
  gameEnded: false,
  winnerId: undefined,
  usedSongIds: new Set()
}

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'ADD_PLAYER':
      return {
        ...state,
        players: [
          ...state.players,
          {
            id: Math.random().toString(36).substr(2, 9),
            name: action.payload.name,
            score: 0,
            cards: []
          }
        ]
      }

    case 'REMOVE_PLAYER':
      return {
        ...state,
        players: state.players.filter(p => p.id !== action.payload.playerId)
      }

    case 'START_GAME': {
      // Give each player a random starting card
      const usedSongIds = new Set()
      const playersWithStartingCards = state.players.map((player, index) => {
        // Get a random song that hasn't been used yet
        const availableSongs = songData.filter(song => !usedSongIds.has(song.id))
        const randomIndex = Math.floor(Math.random() * availableSongs.length)
        const startingSong = availableSongs[randomIndex]
        usedSongIds.add(startingSong.id)
        
        return {
          ...player,
          cards: [{
            id: Math.random().toString(36).substr(2, 9),
            song: startingSong,
            timelinePosition: 0,
            correct: true,
            isStartingCard: true
          }]
        }
      })
      
      return {
        ...state,
        gameStarted: true,
        currentPlayerIndex: 0,
        players: playersWithStartingCards,
        usedSongIds
      }
    }

    case 'SELECT_SONG':
      return {
        ...state,
        currentSong: action.payload.song,
        usedSongIds: new Set([...state.usedSongIds, action.payload.song.id])
      }

    case 'PLACE_CARD': {
      if (!state.currentSong) return state
      
      const currentPlayer = state.players[state.currentPlayerIndex]
      const song = state.currentSong
      const insertIndex = action.payload.position
      
      // Create the new card
      const newCard = {
        id: Math.random().toString(36).substr(2, 9),
        song,
        timelinePosition: insertIndex,
        correct: false
      }
      
      // Get current player's cards
      const playerCards = [...currentPlayer.cards]
      
      // Check if placement is chronologically correct
      const prevCard = playerCards[insertIndex - 1]
      const nextCard = playerCards[insertIndex]
      
      let isCorrect = true
      if (prevCard && song.year < prevCard.song.year) {
        isCorrect = false
      }
      if (nextCard && song.year > nextCard.song.year) {
        isCorrect = false
      }
      
      newCard.correct = isCorrect
      
      // Update player data
      const updatedPlayers = state.players.map((player, index) => {
        if (index === state.currentPlayerIndex) {
          if (isCorrect) {
            // Add card to timeline at the specified position
            const updatedCards = [...playerCards]
            updatedCards.splice(insertIndex, 0, newCard)
            
            // Update all card positions
            updatedCards.forEach((card, pos) => {
              card.timelinePosition = pos
            })
            
            return {
              ...player,
              cards: updatedCards,
              score: player.score + 1
            }
          } else {
            // Card is incorrect, don't add to timeline
            return player
          }
        }
        return player
      })
      
      // Check if any player has won (10 correctly placed cards)
      const winner = updatedPlayers.find(player => player.cards.length >= 10)
      
      return {
        ...state,
        players: updatedPlayers,
        gameEnded: !!winner,
        winnerId: winner?.id
      }
    }

    case 'NEXT_TURN':
      return {
        ...state,
        currentPlayerIndex: (state.currentPlayerIndex + 1) % state.players.length,
        currentSong: null
      }

    case 'END_GAME':
      return {
        ...state,
        gameEnded: true,
        winnerId: action.payload.winnerId
      }

    case 'RESET_GAME':
      return {
        ...initialState,
        players: state.players.map(p => ({ ...p, score: 0, cards: [] }))
      }

    default:
      return state
  }
}

const GameContext = createContext<{
  state: GameState
  dispatch: React.Dispatch<GameAction>
} | null>(null)

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState)

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('spotifyTimelineGame', JSON.stringify(state))
  }, [state])

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('spotifyTimelineGame')
    if (saved) {
      try {
        const parsedState = JSON.parse(saved)
        // Restore the Set from array
        parsedState.usedSongIds = new Set(parsedState.usedSongIds)
        Object.keys(parsedState).forEach(key => {
          dispatch({ type: 'RESET_GAME' })
          // You would need to dispatch the proper actions to restore state
        })
      } catch (error) {
        console.error('Failed to load saved game:', error)
      }
    }
  }, [])

  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  )
}

export function useGame() {
  const context = useContext(GameContext)
  if (!context) {
    throw new Error('useGame must be used within a GameProvider')
  }
  return context
}