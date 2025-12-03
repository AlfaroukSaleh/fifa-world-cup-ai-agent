/**
 * =============================================================================
 * useLiveKit Hook
 * =============================================================================
 * Custom hook for managing LiveKit connection to the voice agent.
 * 
 * Handles:
 * - Fetching tokens from the backend
 * - Managing room connection
 * - Handling connection state
 */

import { useState, useCallback } from 'react'
import { Room, RoomEvent, ConnectionState, Track, TranscriptionSegment } from 'livekit-client'

// =============================================================================
// Types
// =============================================================================

export interface TranscriptMessage {
    id: string
    text: string
    speaker: 'agent' | 'user'
    timestamp: Date
    isFinal: boolean
}

export interface UseLiveKitReturn {
    // Connection state
    isConnected: boolean
    isConnecting: boolean
    error: string | null

    // Transcript
    transcript: TranscriptMessage[]

    // Actions
    connect: () => Promise<void>
    disconnect: () => void
}

// =============================================================================
// Configuration
// =============================================================================

const API_URL = 'http://localhost:8000'

// =============================================================================
// Hook Implementation
// =============================================================================

export function useLiveKit(): UseLiveKitReturn {
    // Connection state
    const [room] = useState(() => new Room())
    const [isConnected, setIsConnected] = useState(false)
    const [isConnecting, setIsConnecting] = useState(false)
    const [error, setError] = useState<string | null>(null)

    // Transcript messages
    const [transcript, setTranscript] = useState<TranscriptMessage[]>([])

    // ---------------------------------------------------------------------------
    // Fetch Token from Backend
    // ---------------------------------------------------------------------------
    const fetchToken = useCallback(async () => {
        const response = await fetch(`${API_URL}/token`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                room_name: 'world-cup-room',
                identity: `user-${Date.now()}`,
            }),
        })

        if (!response.ok) {
            throw new Error('Failed to fetch token')
        }

        return response.json()
    }, [])

    // ---------------------------------------------------------------------------
    // Handle Transcription Events
    // ---------------------------------------------------------------------------
    const setupTranscriptionHandler = useCallback(() => {
        // Handle transcription from agent
        room.on(RoomEvent.TranscriptionReceived, (segments: TranscriptionSegment[], participant) => {
            segments.forEach(segment => {
                const isAgent = participant?.identity?.includes('agent') ?? true

                setTranscript(prev => {
                    // Check if we already have this segment (update existing)
                    const existingIndex = prev.findIndex(m => m.id === segment.id)

                    const message: TranscriptMessage = {
                        id: segment.id,
                        text: segment.text,
                        speaker: isAgent ? 'agent' : 'user',
                        timestamp: new Date(),
                        isFinal: segment.final,
                    }

                    if (existingIndex >= 0) {
                        // Update existing message
                        const updated = [...prev]
                        updated[existingIndex] = message
                        return updated
                    } else {
                        // Add new message
                        return [...prev, message]
                    }
                })
            })
        })

        // Handle connection state changes
        room.on(RoomEvent.ConnectionStateChanged, (state: ConnectionState) => {
            setIsConnected(state === ConnectionState.Connected)
            if (state === ConnectionState.Disconnected) {
                setIsConnecting(false)
            }
        })

        // Handle track subscriptions (for audio)
        room.on(RoomEvent.TrackSubscribed, (track) => {
            if (track.kind === Track.Kind.Audio) {
                // Audio track from agent - attach to audio element
                const audioElement = document.createElement('audio')
                audioElement.autoplay = true
                track.attach(audioElement)
            }
        })
    }, [room])

    // ---------------------------------------------------------------------------
    // Connect to LiveKit Room
    // ---------------------------------------------------------------------------
    const connect = useCallback(async () => {
        try {
            setIsConnecting(true)
            setError(null)
            setTranscript([])

            // Fetch token from backend
            const { token, livekit_url } = await fetchToken()

            // Setup event handlers
            setupTranscriptionHandler()

            // Connect to the room
            await room.connect(livekit_url, token)

            // Enable microphone
            await room.localParticipant.setMicrophoneEnabled(true)

            setIsConnected(true)
            setIsConnecting(false)

        } catch (err) {
            console.error('Connection error:', err)
            setError(err instanceof Error ? err.message : 'Connection failed')
            setIsConnecting(false)
        }
    }, [room, fetchToken, setupTranscriptionHandler])

    // ---------------------------------------------------------------------------
    // Disconnect from Room
    // ---------------------------------------------------------------------------
    const disconnect = useCallback(() => {
        room.disconnect()
        setIsConnected(false)
        setIsConnecting(false)
    }, [room])

    // ---------------------------------------------------------------------------
    // Return Hook Values
    // ---------------------------------------------------------------------------
    return {
        isConnected,
        isConnecting,
        error,
        transcript,
        connect,
        disconnect,
    }
}


