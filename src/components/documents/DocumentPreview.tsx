import React, { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Download, ExternalLink } from 'lucide-react'
import { Document as DocType } from '../../lib/supabase'

interface DocumentPreviewProps {
  document: DocType | null
  isOpen: boolean
  onClose: () => void
  fileUrl: string | null
}

export default function DocumentPreview({ document, isOpen, onClose, fileUrl }: DocumentPreviewProps) {
  
  // Prevent scrolling when preview is open
  useEffect(() => {
    if (isOpen) {
      window.document.body.style.overflow = 'hidden'
    } else {
      window.document.body.style.overflow = 'unset'
    }
    return () => { window.document.body.style.overflow = 'unset' }
  }, [isOpen])

  if (!isOpen || !document) return null

  const isImage = document.file_name.toLowerCase().match(/\.(jpg|jpeg|png)$/)
  const isPdf = document.file_name.toLowerCase().endsWith('.pdf')
  
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative w-full max-w-5xl h-[85vh] bg-white dark:bg-dark-surface rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-dark-border"
          >
            {/* Header */}
            <div className="h-16 px-6 border-b border-gray-100 dark:border-dark-border flex items-center justify-between bg-gray-50/50 dark:bg-[#1A1A1A]">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white truncate max-w-md">{document.file_name}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">{document.category} • {new Date(document.created_at).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-2">
                {fileUrl && (
                  <a 
                    href={fileUrl} 
                    download={document.file_name}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center px-3 py-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-white/5 dark:hover:bg-white/10 text-gray-700 dark:text-white text-sm font-medium rounded-lg transition-colors"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </a>
                )}
                <button
                  onClick={onClose}
                  className="p-1.5 text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 transition-colors ml-2"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Viewer Body */}
            <div className="flex-1 bg-gray-100 dark:bg-[#0A0A0A] overflow-hidden flex items-center justify-center p-4">
              {!fileUrl ? (
                <div className="text-gray-500 text-center">
                  <p>Loading document...</p>
                </div>
              ) : isImage ? (
                <img 
                  src={fileUrl} 
                  alt={document.file_name} 
                  className="max-w-full max-h-full object-contain rounded-lg shadow-sm"
                />
              ) : isPdf ? (
                <iframe 
                  src={`${fileUrl}#view=FitH`} 
                  title={document.file_name}
                  className="w-full h-full rounded-lg shadow-sm bg-white"
                />
              ) : (
                <div className="text-center">
                  <div className="w-20 h-20 bg-white dark:bg-dark-surface rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                    <ExternalLink className="w-10 h-10 text-gray-400" />
                  </div>
                  <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Preview Available</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto mb-6">
                    This file type ({document.file_name.split('.').pop()?.toUpperCase()}) cannot be previewed directly in the browser.
                  </p>
                  <a 
                    href={fileUrl} 
                    download={document.file_name}
                    className="inline-flex items-center px-4 py-2 bg-primary hover:bg-primary-dark text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download File Instead
                  </a>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
