/**
 * =============================================================================
 * Voice Agent Component
 * =============================================================================
 * Main container component that combines all voice agent UI elements:
 * - Header with title and status
 * - Transcript panel for conversation
 * - Waveform visualizer
 * - Control buttons (Start/End)
 */

import { motion } from 'framer-motion'
import { useLiveKit } from '../hooks/useLiveKit'
import { TranscriptPanel } from './TranscriptPanel'
import { ControlButtons, ControlLabels } from './ControlButtons'
import { WaveformVisualizer } from './WaveformVisualizer'

// =============================================================================
// Soccer Ball SVG Icon
// =============================================================================

function SoccerBall({ className = '' }: { className?: string }) {
    return (
        <svg
            className={className}
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <circle cx="32" cy="32" r="30" fill="#1a1a2e" stroke="#22c55e" strokeWidth="2" />
            <path
                d="M32 2C32 2 32 14 32 14M32 50V62M2 32H14M50 32H62M8.5 8.5L17 17M47 47L55.5 55.5M8.5 55.5L17 47M47 17L55.5 8.5"
                stroke="#22c55e"
                strokeWidth="1.5"
                strokeLinecap="round"
            />
            <circle cx="32" cy="32" r="8" fill="#22c55e" />
        </svg>
    )
}

// =============================================================================
// Header Component
// =============================================================================

function Header({ isConnected }: { isConnected: boolean }) {
    return (
        <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
        >
            {/* Soccer ball icon */}
            <motion.div
                className="inline-block mb-4"
                animate={isConnected ? { rotate: 360 } : {}}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            >
                <SoccerBall className="w-16 h-16" />
            </motion.div>

            {/* Title */}
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-2">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-green-600">
                    World Cup
                </span>
                <span className="text-gray-100"> AI Agent</span>
            </h1>

            {/* Subtitle */}
            <p className="text-gray-400 text-lg">
                Your personal football history expert ⚽
            </p>

            {/* Status badge */}
            <motion.div
                className={`
          inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-full
          ${isConnected
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                        : 'bg-gray-700/50 text-gray-400 border border-gray-600/30'}
        `}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
            >
                <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400 animate-pulse' : 'bg-gray-500'}`} />
                <span className="text-sm font-medium">
                    {isConnected ? 'Session Active' : 'Ready to Connect'}
                </span>
            </motion.div>
        </motion.div>
    )
}

// =============================================================================
// Error Banner
// =============================================================================

function ErrorBanner({ error }: { error: string }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400"
        >
            <p className="flex items-center gap-2">
                <span>⚠️</span>
                <span>{error}</span>
            </p>
        </motion.div>
    )
}

// =============================================================================
// Main Voice Agent Component
// =============================================================================

export function VoiceAgent() {
    // Use the LiveKit hook for all voice functionality
    const {
        isConnected,
        isConnecting,
        error,
        transcript,
        connect,
        disconnect,
    } = useLiveKit()

    return (
        <div className="min-h-screen bg-stadium flex flex-col">
            {/* Main Content */}
            <main className="flex-1 container mx-auto px-4 py-8 max-w-3xl">
                {/* Header */}
                <Header isConnected={isConnected} />

                {/* Error Banner */}
                {error && <ErrorBanner error={error} />}

                {/* Transcript Panel */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mb-8"
                >
                    <TranscriptPanel
                        messages={transcript}
                        isConnected={isConnected}
                    />
                </motion.div>

                {/* Waveform Visualizer */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="mb-8"
                >
                    <WaveformVisualizer isActive={isConnected} />
                </motion.div>

                {/* Control Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                >
                    <ControlButtons
                        isConnected={isConnected}
                        isConnecting={isConnecting}
                        onStart={connect}
                        onEnd={disconnect}
                    />
                    <ControlLabels
                        isConnected={isConnected}
                        isConnecting={isConnecting}
                    />
                </motion.div>
            </main>

            {/* Footer */}
            <footer className="text-center py-6 text-gray-500 text-sm">
                <p>Powered by LiveKit, Deepgram, OpenAI & LlamaIndex</p>
            </footer>
        </div>
    )
}


