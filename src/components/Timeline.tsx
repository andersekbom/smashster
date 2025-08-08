import { useState, DragEvent } from 'react'
import { useGame } from '../contexts/GameContext'
import { Card, Song } from '../types/game'

interface TimelineCardProps {
  card: Card
}

function TimelineCard({ card }: TimelineCardProps) {
  return (
    <div className={`border-2 rounded-lg p-3 min-w-48 shadow-sm ${
      card.isStartingCard 
        ? 'bg-green-50 border-green-300' 
        : 'bg-white border-gray-200'
    }`}>
      <div className="text-center">
        <div className="text-lg font-bold text-blue-600">
          {card.song.year}
        </div>
        <div className="text-sm text-gray-700 mt-1 font-semibold">
          "{card.song.title}"
        </div>
        <div className="text-xs text-gray-600">
          by {card.song.artist}
        </div>
        {card.isStartingCard && (
          <div className="text-xs text-green-600 mt-1 font-semibold">
            Starting Card
          </div>
        )}
      </div>
    </div>
  )
}

interface TimelineProps {
  currentSong?: Song | null
  onCardPlacement?: (position: number) => void
  isDragActive?: boolean
}

interface DropZoneProps {
  position: number
  isActive: boolean
  isDragActive: boolean
  onDragOver: (e: DragEvent, position: number) => void
  onDragLeave: () => void
  onDrop: (e: DragEvent, position: number) => void
  children: React.ReactNode
}

function DropZone({ position, isActive, isDragActive, onDragOver, onDragLeave, onDrop, children }: DropZoneProps) {
  if (!isDragActive) {
    return <div className="w-24 flex-shrink-0"></div> // Invisible spacer when not dragging
  }

  return (
    <div
      className={`min-h-24 border-2 border-dashed rounded-lg transition-colors ${
        isActive 
          ? 'border-blue-500 bg-blue-50' 
          : 'border-gray-300 hover:border-gray-400'
      }`}
      onDragOver={(e) => onDragOver(e, position)}
      onDragLeave={onDragLeave}
      onDrop={(e) => onDrop(e, position)}
    >
      <div className="flex items-center justify-center h-full p-2">
        {children}
      </div>
    </div>
  )
}

export default function Timeline({ currentSong, onCardPlacement, isDragActive = false }: TimelineProps = {}) {
  const { state } = useGame()
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)
  
  const currentPlayer = state.players[state.currentPlayerIndex]
  const playerCards = currentPlayer?.cards || []
  const isInteractive = currentSong && onCardPlacement // Only interactive during turns

  const handleDragOver = (e: DragEvent, position: number) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverIndex(position)
  }

  const handleDragLeave = () => {
    setDragOverIndex(null)
  }

  const handleDrop = (e: DragEvent, position: number) => {
    e.preventDefault()
    setDragOverIndex(null)
    if (onCardPlacement) {
      onCardPlacement(position)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-bold mb-4">
        {currentPlayer?.name}'s Timeline ({playerCards.length}/10)
      </h3>
      
      {playerCards.length === 0 ? (
        /* Empty timeline with drop zone */
        <div className="space-y-4">
          {isInteractive && (
            <div className="text-center text-sm text-gray-600 mb-4">
              <p>🎯 Drag the mystery song card here to start your timeline</p>
            </div>
          )}
          
          {isInteractive ? (
            <DropZone
              position={0}
              isActive={dragOverIndex === 0}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className="text-center">
                {dragOverIndex === 0 ? (
                  <p className="text-blue-600 font-semibold">Drop here to start your timeline</p>
                ) : (
                  <p className="text-gray-500">Drop zone</p>
                )}
              </div>
            </DropZone>
          ) : (
            <div className="min-h-32 border-2 border-dashed border-gray-300 rounded-lg p-4 flex items-center justify-center">
              <p className="text-gray-500">No cards placed yet</p>
            </div>
          )}
        </div>
      ) : (
        /* Timeline with cards and drop zones */
        <div className="space-y-4">
          {isInteractive && (
            <div className="text-center text-sm text-gray-600 mb-4">
              <p>🎯 Drag the mystery song card to place it chronologically on your timeline</p>
            </div>
          )}
          
          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-300 transform -translate-y-1/2 z-0"></div>
            
            {/* Timeline with Drop Zones */}
            <div className={`relative z-10 flex items-center space-x-3 overflow-x-auto pb-4 ${
              playerCards.length <= 2 ? 'justify-center' : ''
            }`}>
              {/* Drop zone at the very beginning */}
              {isInteractive && (
                <DropZone
                  position={0}
                  isActive={dragOverIndex === 0}
                  isDragActive={isDragActive}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  {dragOverIndex === 0 ? (
                    <p className="text-blue-600 text-xs font-semibold text-center">Drop at start</p>
                  ) : (
                    <div className="text-gray-400 text-xs text-center">Drop here</div>
                  )}
                </DropZone>
              )}

              {playerCards
                .sort((a, b) => a.timelinePosition - b.timelinePosition)
                .map((card, index) => (
                  <div key={card.id} className="flex items-center space-x-3">
                    {/* Song Card */}
                    <div className="relative flex-shrink-0">
                      {/* Position Indicator */}
                      <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-blue-500 rounded-full border-2 border-white z-10"></div>
                      <TimelineCard card={card} />
                    </div>

                    {/* Drop zone after this card */}
                    {isInteractive && (
                      <DropZone
                        position={index + 1}
                        isActive={dragOverIndex === index + 1}
                        isDragActive={isDragActive}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                      >
                        {dragOverIndex === index + 1 ? (
                          <p className="text-blue-600 text-xs font-semibold text-center">Drop after {card.song.title}</p>
                        ) : (
                          <div className="text-gray-400 text-xs text-center">Drop here</div>
                        )}
                      </DropZone>
                    )}
                  </div>
                ))
              }
            </div>
          </div>
        </div>
      )}

      <div className="mt-4 text-center text-sm text-gray-600">
        <p>Cards are placed in chronological order by dragging them to the timeline</p>
        {playerCards.length >= 10 && (
          <p className="text-green-600 font-bold mt-2">🎉 Timeline Complete! You Win!</p>
        )}
      </div>
    </div>
  )
}