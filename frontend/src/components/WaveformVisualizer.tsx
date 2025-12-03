/**
 * =============================================================================
 * Waveform Visualizer Component
 * =============================================================================
 * Animated audio waveform that shows when the agent is active.
 * Uses CSS animations for smooth, performant visuals.
 */

import { motion } from 'framer-motion'

// =============================================================================
// Types
// =============================================================================

interface WaveformVisualizerProps {
    isActive: boolean
}

// =============================================================================
// Component
// =============================================================================

export function WaveformVisualizer({ isActive }: WaveformVisualizerProps) {
    // Number of bars in the waveform
    const barCount = 12

    return (
        <div className="flex items-center justify-center h-16 gap-1">
            {Array.from({ length: barCount }).map((_, i) => (
                <motion.div
                    key={i}
                    className={`
            w-1 rounded-full
            ${isActive ? 'bg-gradient-to-t from-green-500 to-green-300' : 'bg-gray-600'}
          `}
                    initial={{ height: 8 }}
                    animate={isActive ? {
                        height: [8, 32, 16, 40, 12, 28, 8],
                    } : { height: 8 }}
                    transition={{
                        duration: 1,
                        repeat: Infinity,
                        repeatType: 'reverse',
                        delay: i * 0.1,
                        ease: 'easeInOut',
                    }}
                />
            ))}
        </div>
    )
}

// =============================================================================
// Circular Visualizer (Alternative)
// =============================================================================

export function CircularVisualizer({ isActive }: WaveformVisualizerProps) {
    return (
        <div className="relative w-32 h-32 flex items-center justify-center">
            {/* Outer ring */}
            <motion.div
                className={`
          absolute inset-0 rounded-full border-2
          ${isActive ? 'border-green-500' : 'border-gray-600'}
        `}
                animate={isActive ? {
                    scale: [1, 1.1, 1],
                    opacity: [1, 0.5, 1],
                } : {}}
                transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                }}
            />

            {/* Middle ring */}
            <motion.div
                className={`
          absolute inset-4 rounded-full border-2
          ${isActive ? 'border-green-400' : 'border-gray-700'}
        `}
                animate={isActive ? {
                    scale: [1, 1.15, 1],
                    opacity: [0.8, 0.4, 0.8],
                } : {}}
                transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: 0.2,
                }}
            />

            {/* Inner ring */}
            <motion.div
                className={`
          absolute inset-8 rounded-full border-2
          ${isActive ? 'border-green-300' : 'border-gray-700'}
        `}
                animate={isActive ? {
                    scale: [1, 1.2, 1],
                    opacity: [0.6, 0.3, 0.6],
                } : {}}
                transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: 0.4,
                }}
            />

            {/* Center icon */}
            <motion.div
                className={`
          w-12 h-12 rounded-full flex items-center justify-center
          ${isActive ? 'bg-green-500' : 'bg-gray-700'}
        `}
                animate={isActive ? { scale: [1, 1.1, 1] } : {}}
                transition={{
                    duration: 0.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                }}
            >
                <span className="text-2xl">🎙️</span>
            </motion.div>
        </div>
    )
}


