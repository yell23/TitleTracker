import React, { useState } from 'react'
import DocumentList from '../../components/documents/DocumentList'
import DocumentUploader from '../../components/documents/DocumentUploader'
import { Plus } from 'lucide-react'
import { useDocuments } from '../../hooks/useDocuments'
import { useAuthStore } from '../../store/authStore'

export default function MyDocuments() {
  const [showUploader, setShowUploader] = useState(false)
  const { user } = useAuthStore()
  // Client only sees their own documents or public documents for their services
  // Actually, we'll just fetch where uploaded_by is them for now. 
  // In a real scenario we'd query by service_id from their active services.
  const { documents, isLoading } = useDocuments({ uploaded_by: user?.id })

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">My Documents</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">View and upload files for your active services.</p>
        </div>
        <button 
          onClick={() => setShowUploader(!showUploader)}
          className={`flex items-center justify-center px-4 py-2.5 text-sm font-semibold rounded-xl shadow-sm transition-all ${
            showUploader 
              ? 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-[#1A1A1A] dark:text-gray-300 dark:hover:bg-[#2A2A2A]' 
              : 'bg-primary hover:bg-primary-dark text-white'
          }`}
        >
          {showUploader ? 'Cancel Upload' : <><Plus className="w-5 h-5 mr-1.5" /> Submit Document</>}
        </button>
      </div>

      {showUploader && (
        <div className="mb-8">
          <DocumentUploader onUploadComplete={() => setShowUploader(false)} />
        </div>
      )}

      <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-900/50 rounded-2xl p-4 mb-6 flex items-start">
        <p className="text-sm text-blue-800 dark:text-blue-300">
          <strong>Note:</strong> Uploaded documents are submitted for review. Once approved, they will be officially attached to your case file.
        </p>
      </div>

      <DocumentList documents={documents as any} isLoading={isLoading} />
    </div>
  )
}
