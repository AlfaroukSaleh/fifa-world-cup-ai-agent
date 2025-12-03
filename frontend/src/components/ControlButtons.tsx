/**
 * =============================================================================
 * Control Buttons Component
 * =============================================================================
 * Start and End buttons for the voice agent session.
 * Features glowing effects and smooth animations.
 */

import { motion } from 'framer-motion'

// =============================================================================
// Types
// =============================================================================

interface ControlButtonsProps {
    isConnected: boolean
    isConnecting: boolean
    onStart: () => void
    onEnd: () => void
}

// =============================================================================
// Icons
// =============================================================================

function MicrophoneIcon() {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-8 h-8"
        >
            <path d="M8.25 4.5a3.75 3.75 0 117.5 0v8.25a3.75 3.75 0 11-7.5 0V4.5z" />
            <path d="M6 10.5a.75.75 0 01.75.75v1.5a5.25 5.25 0 1010.5 0v-1.5a.75.75 0 011.5 0v1.5a6.751 6.751 0 01-6 6.709v2.291h3a.75.75 0 010 1.5h-7.5a.75.75 0 010-1.5h3v-2.291a6.751 6.751 0 01-6-6.709v-1.5A.75.75 0 016 10.5z" />
        </svg>
    )
}

function StopIcon() {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-8 h-8"
        >
            <path
                fillRule="evenodd"
                d="M4.5 7.5a3 3 0 013-3h9a3 3 0 013 3v9a3 3 0 01-3 3h-9a3 3 0 01-3-3v-9z"
                clipRule="evenodd"
            />
        </svg>
    )
}

// =============================================================================
// Component
// =============================================================================

export function ControlButtons({
    isConnected,
    isConnecting,
    onStart,
    onEnd
}: ControlButtonsProps) {
    return (
        <div className="flex items-center justify-center gap-6">
            {/* Start Button */}
            <motion.button
                onClick={onStart}
                disabled={isConnected || isConnecting}
                className={`
          relative w-20 h-20 rounded-full flex items-center justify-center
          text-white font-semibold transition-all duration-300
          disabled:opacity-50 disabled:cursor-not-allowed
          ${!isConnected && !isConnecting ? 'btn-glow-green' : 'bg-gray-700'}
        `}
                whileHover={!isConnected && !isConnecting ? { scale: 1.05 } : {}}
                whileTap={!isConnected && !isConnecting ? { scale: 0.95 } : {}}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
            >
                {/* Pulse ring when connecting */}
                {isConnecting && (
                    <span className="absolute inset-0 rounded-full bg-green-500 pulse-ring" />
                )}

                <MicrophoneIcon />
            </motion.button>

            {/* End Button */}
            <motion.button
                onClick={onEnd}
                disabled={!isConnected}
                className={`
          relative w-20 h-20 rounded-full flex items-center justify-center
          text-white font-semibold transition-all duration-300
          disabled:opacity-50 disabled:cursor-not-allowed
          ${isConnected ? 'btn-glow-red' : 'bg-gray-700'}
        `}
                whileHover={isConnected ? { scale: 1.05 } : {}}
                whileTap={isConnected ? { scale: 0.95 } : {}}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
            >
                <StopIcon />
            </motion.button>
        </div>
    )
}

// =============================================================================
// Button Labels (shown below buttons)
// =============================================================================

export function ControlLabels({ isConnected, isConnecting }: { isConnected: boolean, isConnecting: boolean }) {
    return (
        <div className="flex items-center justify-center gap-6 mt-4">
            <div className="w-20 text-center">
                <span className="text-sm text-gray-400">
                    {isConnecting ? 'Connecting...' : 'Start'}
                </span>
            </div>
            <div className="w-20 text-center">
                <span className="text-sm text-gray-400">
                    {isConnected ? 'End Call' : 'End'}
                </span>
            </div>
        </div>
    )
}


