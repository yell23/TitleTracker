import React, { useState, useRef, useEffect } from 'react'
import { Send, Paperclip, X } from 'lucide-react'
import { useDropzone } from 'react-dropzone'

interface ChatInputProps {
  onSendMessage: (message: string, file?: File | null) => Promise<void>
  isSending: boolean
}

export default function ChatInput({ onSendMessage, isSending }: ChatInputProps) {
  const [message, setMessage] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        setFile(acceptedFiles[0])
      }
    },
    maxSize: 5 * 1024 * 1024, // 5MB
    multiple: false
  })

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`
    }
  }, [message])

  const handleSend = async () => {
    if ((!message.trim() && !file) || isSending) return
    await onSendMessage(message, file)
    setMessage('')
    setFile(null)
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="border-t border-gray-100 dark:border-dark-border p-4 bg-white dark:bg-dark-surface">
      {file && (
        <div className="mb-3 flex items-center justify-between p-2 bg-gray-50 dark:bg-[#1A1A1A] rounded-lg border border-gray-200 dark:border-dark-border">
          <div className="flex items-center overflow-hidden">
            <Paperclip className="w-4 h-4 text-gray-500 mr-2 flex-shrink-0" />
            <span className="text-sm text-gray-700 dark:text-gray-300 truncate">{file.name}</span>
          </div>
          <button 
            onClick={() => setFile(null)}
            className="text-gray-400 hover:text-red-500 transition-colors ml-2"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className={`relative flex items-end gap-2 p-2 rounded-xl border transition-colors ${
        isDragActive ? 'border-primary bg-primary/5' : 'border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-[#1A1A1A]'
      }`}>
        <div {...getRootProps()} className="cursor-pointer p-2 text-gray-400 hover:text-primary transition-colors flex-shrink-0">
          <input {...getInputProps()} />
          <Paperclip className="w-5 h-5" />
        </div>
        
        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="flex-1 max-h-[120px] bg-transparent border-none focus:ring-0 resize-none py-2 text-sm text-gray-900 dark:text-white outline-none"
          rows={1}
        />
        
        <button
          onClick={handleSend}
          disabled={(!message.trim() && !file) || isSending}
          className="p-2 mb-0.5 rounded-lg bg-primary text-white hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
      <p className="text-[10px] text-gray-400 mt-2 text-center">
        Press Enter to send, Shift + Enter for new line. Max file size: 5MB.
      </p>
    </div>
  )
}
