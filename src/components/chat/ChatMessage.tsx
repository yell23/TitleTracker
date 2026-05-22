import React from 'react'
import { Chat } from '../../lib/supabase'

interface ChatMessageProps {
  message: Chat
  isOwn: boolean
}

export default function ChatMessage({ message, isOwn }: ChatMessageProps) {
  const timeString = new Date(message.created_at).toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit' 
  })

  return (
    <div className={`flex w-full mb-4 ${isOwn ? 'justify-end' : 'justify-start'}`}>
      <div 
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
          isOwn 
            ? 'bg-primary text-white rounded-br-sm' 
            : 'bg-gray-100 dark:bg-dark-border text-gray-900 dark:text-white rounded-bl-sm'
        }`}
      >
        <p className="text-sm whitespace-pre-wrap break-words">{message.message}</p>
        
        {message.attachment_url && (
          <div className="mt-2">
            <a 
              href={message.attachment_url} 
              target="_blank" 
              rel="noopener noreferrer"
              className={`text-xs underline ${isOwn ? 'text-primary-100' : 'text-primary'}`}
            >
              View Attachment
            </a>
          </div>
        )}
        
        <span className={`text-[10px] mt-1 block text-right ${isOwn ? 'text-primary-100' : 'text-gray-500 dark:text-gray-400'}`}>
          {timeString}
        </span>
      </div>
    </div>
  )
}
