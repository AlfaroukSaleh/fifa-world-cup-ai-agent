/**
 * =============================================================================
 * Transcript Panel Component
 * =============================================================================
 * Displays the conversation transcript between the user and the AI agent.
 * Features:
 * - Agent messages on the left (green accent)
 * - User messages on the right (blue accent)
 * - Auto-scroll to latest message
 * - Timestamps on messages
 */

import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { TranscriptMessage } from '../hooks/useLiveKit'

// =============================================================================
// Types
// =============================================================================

interface TranscriptPanelProps {
    messages: TranscriptMessage[]
    isConnected: boolean
}

// =============================================================================
// Message Component
// =============================================================================

function Message({ message }: { message: TranscriptMessage }) {
    const isAgent = message.speaker === 'agent'

    // Format timestamp
    const timeString = message.timestamp.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
    })

    return (
        <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.2 }}
            className={`flex ${isAgent ? 'justify-start' : 'justify-end'}`}
        >
            <div
                className={`
          max-w-[80%] p-4 rounded-2xl
          ${isAgent ? 'message-agent rounded-tl-sm' : 'message-user rounded-tr-sm'}
          ${!message.isFinal ? 'opacity-70' : ''}
        `}
            >
                {/* Speaker label */}
                <div className={`flex items-center gap-2 mb-1 ${isAgent ? '' : 'justify-end'}`}>
                    <span className={`text-xs font-medium ${isAgent ? 'text-green-400' : 'text-blue-400'}`}>
                        {isAgent ? '🤖 Agent' : '👤 You'}
                    </span>
                    <span className="text-xs text-gray-500">{timeString}</span>
                </div>

                {/* Message text */}
                <p className="text-gray-100 leading-relaxed">
                    {message.text}
                    {!message.isFinal && (
                        <span className="ml-1 inline-block">
                            <span className="animate-pulse">●</span>
                        </span>
                    )}
                </p>
            </div>
        </motion.div>
    )
}

// =============================================================================
// Empty State
// =============================================================================

function EmptyState({ isConnected }: { isConnected: boolean }) {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center px-8">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-6xl mb-4"
            >
                ⚽
            </motion.div>
            <h3 className="text-xl font-display font-semibold text-gray-200 mb-2">
                {isConnected ? 'Listening...' : 'Ready to Talk World Cup?'}
            </h3>
            <p className="text-gray-400 max-w-sm">
                {isConnected
                    ? 'The agent is ready. Start speaking!'
                    : 'Click the Start button to begin your conversation with the World Cup expert.'}
            </p>
        </div>
    )
}

// =============================================================================
// Main Component
// =============================================================================

export function TranscriptPanel({ messages, isConnected }: TranscriptPanelProps) {
    const scrollRef = useRef<HTMLDivElement>(null)

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    return (
        <div className="glass-card h-[500px] flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-white/10">
                <div className="flex items-center justify-between">
                    <h2 className="font-display font-semibold text-lg text-gray-100">
                        Conversation
                    </h2>
                    <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`} />
                        <span className="text-sm text-gray-400">
                            {isConnected ? 'Live' : 'Offline'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Messages Container */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 space-y-4"
            >
                {messages.length === 0 ? (
                    <EmptyState isConnected={isConnected} />
                ) : (
                    <AnimatePresence>
                        {messages.map((message) => (
                            <Message key={message.id} message={message} />
                        ))}
                    </AnimatePresence>
                )}
            </div>
        </div>
    )
}


