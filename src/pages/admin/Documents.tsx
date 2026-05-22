import React, { useState } from 'react'
import DocumentList from '../../components/documents/DocumentList'
import DocumentUploader from '../../components/documents/DocumentUploader'
import { Plus } from 'lucide-react'
import { useDocuments } from '../../hooks/useDocuments'

export default function Documents() {
  const [showUploader, setShowUploader] = useState(false)
  const { documents, isLoading } = useDocuments()

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Global Documents</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage all files uploaded across the entire system.</p>
        </div>
        <button 
          onClick={() => setShowUploader(!showUploader)}
          className={`flex items-center justify-center px-4 py-2.5 text-sm font-semibold rounded-xl shadow-sm transition-all ${
            showUploader 
              ? 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-[#1A1A1A] dark:text-gray-300 dark:hover:bg-[#2A2A2A]' 
              : 'bg-primary hover:bg-primary-dark text-white'
          }`}
        >
          {showUploader ? 'Close Uploader' : <><Plus className="w-5 h-5 mr-1.5" /> Upload File</>}
        </button>
      </div>

      {showUploader && (
        <div className="mb-8">
          <DocumentUploader onUploadComplete={() => setShowUploader(false)} />
        </div>
      )}

      <DocumentList documents={documents as any} isLoading={isLoading} />
    </div>
  )
}
