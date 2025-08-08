export interface Song {
  id: string
  spotifyTrackId: string
  spotifyUrl: string
  title: string
  artist: string
  year: number
}

export interface Player {
  id: string
  name: string
  score: number
  cards: Card[]
}

export interface Card {
  id: string
  song: Song
  timelinePosition: number
  correct: boolean
  isStartingCard?: boolean
}

export interface GameState {
  players: Player[]
  currentPlayerIndex: number
  currentSong: Song | null
  gameStarted: boolean
  gameEnded: boolean
  winnerId?: string
  usedSongIds: Set<string>
}

export type GameAction = 
  | { type: 'ADD_PLAYER'; payload: { name: string } }
  | { type: 'REMOVE_PLAYER'; payload: { playerId: string } }
  | { type: 'START_GAME' }
  | { type: 'SELECT_SONG'; payload: { song: Song } }
  | { type: 'PLACE_CARD'; payload: { position: number } }
  | { type: 'NEXT_TURN' }
  | { type: 'END_GAME'; payload: { winnerId: string } }
  | { type: 'RESET_GAME' }