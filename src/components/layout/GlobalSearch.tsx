import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, FolderOpen, User, FileText, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

interface SearchResult {
  id: string
  title: string
  subtitle: string
  type: 'service' | 'client' | 'document'
  url: string
}

export default function GlobalSearch() {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  // Toggle on Cmd/Ctrl + K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setIsOpen((prev) => !prev)
      }
      
      if (e.key === 'Escape') {
        setIsOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100)
      setQuery('')
      setSelectedIndex(0)
    }
  }, [isOpen])

  // Mock results based on query
  const getResults = (): SearchResult[] => {
    if (!query) return []
    const q = query.toLowerCase()
    
    // Simulate finding results
    const results: SearchResult[] = []
    
    if ('tt-2026'.includes(q) || 'land'.includes(q)) {
      results.push({ id: '1', title: 'TT-2026-847291', subtitle: 'Land Title Transfer for Makati Property', type: 'service', url: '/admin/services' })
    }
    
    if ('juan'.includes(q) || 'cruz'.includes(q)) {
      results.push({ id: '2', title: 'Juan Dela Cruz', subtitle: 'Client • juan@example.com', type: 'client', url: '/admin/clients' })
    }
    
    if ('deed'.includes(q) || 'sale'.includes(q)) {
      results.push({ id: '3', title: 'Deed_of_Sale.pdf', subtitle: 'Document • TT-2026-847291', type: 'document', url: '/admin/documents' })
    }
    
    return results
  }

  const results = getResults()

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return

      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : prev))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : 0))
      } else if (e.key === 'Enter') {
        e.preventDefault()
        if (results.length > 0 && results[selectedIndex]) {
          navigate(results[selectedIndex].url)
          setIsOpen(false)
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, results, selectedIndex, navigate])

  const getIcon = (type: string) => {
    switch (type) {
      case 'service': return <FolderOpen className="w-5 h-5 text-blue-500" />
      case 'client': return <User className="w-5 h-5 text-green-500" />
      case 'document': return <FileText className="w-5 h-5 text-purple-500" />
      default: return <Search className="w-5 h-5 text-gray-500" />
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-start justify-center pt-[15vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-2xl bg-white/90 dark:bg-[#111]/90 backdrop-blur-xl rounded-2xl shadow-elevated overflow-hidden border border-gray-200 dark:border-white/10"
          >
            {/* Input Area */}
            <div className="relative border-b border-gray-100 dark:border-white/10 flex items-center px-4">
              <Search className="w-6 h-6 text-primary absolute left-4" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setSelectedIndex(0)
                }}
                placeholder="Search services, clients, or documents..."
                className="w-full bg-transparent border-none focus:ring-0 text-lg py-5 pl-10 pr-12 text-gray-900 dark:text-white outline-none"
              />
              <button 
                onClick={() => setIsOpen(false)}
                className="absolute right-4 p-1 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Results Area */}
            {query && (
              <div className="max-h-[60vh] overflow-y-auto p-2">
                {results.length > 0 ? (
                  <div className="space-y-1">
                    {results.map((result, index) => (
                      <div
                        key={result.id}
                        onMouseEnter={() => setSelectedIndex(index)}
                        onClick={() => {
                          navigate(result.url)
                          setIsOpen(false)
                        }}
                        className={`flex items-center px-4 py-3 rounded-xl cursor-pointer transition-colors ${
                          index === selectedIndex 
                            ? 'bg-primary/10 dark:bg-primary/20' 
                            : 'hover:bg-gray-50 dark:hover:bg-white/5'
                        }`}
                      >
                        <div className={`p-2 rounded-lg mr-4 ${index === selectedIndex ? 'bg-white dark:bg-dark-surface shadow-sm' : 'bg-gray-100 dark:bg-white/5'}`}>
                          {getIcon(result.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className={`text-sm font-semibold truncate ${index === selectedIndex ? 'text-primary' : 'text-gray-900 dark:text-white'}`}>
                            {result.title}
                          </h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            {result.subtitle}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-14 text-center">
                    <p className="text-gray-500 dark:text-gray-400 text-sm">No results found for "{query}"</p>
                  </div>
                )}
              </div>
            )}
            
            {/* Footer */}
            <div className="px-4 py-3 border-t border-gray-100 dark:border-white/10 bg-gray-50/50 dark:bg-white/5 flex items-center justify-between text-[10px] text-gray-500 dark:text-gray-400">
              <div className="flex items-center space-x-4">
                <span className="flex items-center"><kbd className="px-1.5 py-0.5 rounded bg-gray-200 dark:bg-white/10 mr-1">↑</kbd><kbd className="px-1.5 py-0.5 rounded bg-gray-200 dark:bg-white/10 mr-1">↓</kbd> to navigate</span>
                <span className="flex items-center"><kbd className="px-1.5 py-0.5 rounded bg-gray-200 dark:bg-white/10 mr-1">Enter</kbd> to select</span>
                <span className="flex items-center"><kbd className="px-1.5 py-0.5 rounded bg-gray-200 dark:bg-white/10 mr-1">Esc</kbd> to close</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
