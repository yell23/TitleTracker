import React, { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, MessageSquare, Loader2 } from 'lucide-react'
import { useChat } from '../../hooks/useChat'
import { useAuthStore } from '../../store/authStore'
import ChatMessage from './ChatMessage'
import ChatInput from './ChatInput'

interface ChatWindowProps {
  isOpen: boolean
  onClose: () => void
  serviceId: string
  trackingNumber: string
}

export default function ChatWindow({ isOpen, onClose, serviceId, trackingNumber }: ChatWindowProps) {
  const { messages, isLoading, isSending, sendMessage } = useChat(serviceId)
  const { user } = useAuthStore()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    if (isOpen) {
      scrollToBottom()
    }
  }, [messages, isOpen])

  // Prevent scrolling of body when chat is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => { document.body.style.overflow = 'unset' }
  }, [isOpen])

  const handleSendMessage = async (text: string, file?: File | null) => {
    // In a real app, you would upload the file to Supabase Storage first,
    // get the public URL, and pass it here. For now, we simulate.
    let attachmentUrl = undefined
    if (file) {
      attachmentUrl = URL.createObjectURL(file) // Mock URL
    }
    await sendMessage(text, attachmentUrl)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-[100] backdrop-blur-sm"
          />

          {/* Slide-in Window */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 z-[101] w-full max-w-md bg-white dark:bg-dark-surface shadow-2xl flex flex-col border-l border-gray-100 dark:border-dark-border"
          >
            {/* Header */}
            <div className="h-16 flex items-center justify-between px-6 border-b border-gray-100 dark:border-dark-border bg-gray-50/50 dark:bg-white/5">
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mr-3">
                  <MessageSquare className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">Messages</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">{trackingNumber}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 bg-gray-50/30 dark:bg-[#111]">
              {isLoading ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400">
                  <Loader2 className="w-8 h-8 animate-spin mb-2 text-primary/50" />
                  <p className="text-sm">Loading messages...</p>
                </div>
              ) : messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400">
                  <MessageSquare className="w-12 h-12 mb-3 text-gray-300 dark:text-gray-600" />
                  <p className="text-sm text-center px-4">
                    No messages yet.<br/>Send a message to start the conversation.
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  {messages.map((msg) => (
                    <ChatMessage 
                      key={msg.id} 
                      message={msg} 
                      isOwn={msg.sender_id === user?.id} 
                    />
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            {/* Input Area */}
            <ChatInput onSendMessage={handleSendMessage} isSending={isSending} />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
