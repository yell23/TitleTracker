import React, { useState } from 'react'
import { FileText, Eye, Download, Search, Filter, LayoutGrid, List } from 'lucide-react'
import { Document as DocType } from '../../lib/supabase'
import DocumentPreview from './DocumentPreview'

interface DocumentListProps {
  documents: DocType[]
  isLoading: boolean
}

export default function DocumentList({ documents, isLoading }: DocumentListProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  
  // Preview Modal State
  const [previewDoc, setPreviewDoc] = useState<DocType | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const categories = ['All', ...Array.from(new Set(documents.map(d => d.category).filter(Boolean)))]

  const filteredDocs = documents.filter(doc => {
    const matchesSearch = doc.file_name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCat = selectedCategory === 'All' || doc.category === selectedCategory
    return matchesSearch && matchesCat
  })

  const handlePreview = (doc: DocType) => {
    // In a real app, generate a signed URL from Supabase storage
    // const { data } = await supabase.storage.from('legal-documents').createSignedUrl(doc.file_path, 3600)
    // setPreviewUrl(data.signedUrl)
    setPreviewDoc(doc)
    // Mock URL for UI demonstration
    setPreviewUrl('https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf') 
  }

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'Unknown size'
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  return (
    <div className="space-y-6">
      
      {/* Controls */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="flex flex-1 max-w-md gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-dark-surface border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:ring-2 focus:ring-primary/30 outline-none text-gray-900 dark:text-white"
            />
          </div>
          <select 
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 bg-white dark:bg-dark-surface border border-gray-200 dark:border-dark-border rounded-xl text-sm text-gray-700 dark:text-gray-300 outline-none"
          >
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>
        
        <div className="flex items-center bg-white dark:bg-dark-surface border border-gray-200 dark:border-dark-border rounded-xl p-1">
          <button 
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-gray-100 dark:bg-[#1A1A1A] text-gray-900 dark:text-white shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-gray-100 dark:bg-[#1A1A1A] text-gray-900 dark:text-white shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-40 bg-gray-100 dark:bg-dark-surface animate-pulse rounded-2xl" />)}
        </div>
      ) : filteredDocs.length === 0 ? (
        <div className="bg-white dark:bg-dark-surface rounded-2xl border border-gray-200 dark:border-dark-border p-12 text-center">
          <FileText className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">No documents found</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Try adjusting your search or filter criteria.</p>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredDocs.map(doc => (
            <div key={doc.id} className="bg-white dark:bg-dark-surface border border-gray-200 dark:border-dark-border rounded-2xl p-4 hover:shadow-md hover:border-primary/30 transition-all group flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-blue-500" />
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handlePreview(doc)} className="p-1.5 text-gray-400 hover:text-primary rounded-lg hover:bg-gray-50 dark:hover:bg-white/10" title="Preview">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button className="p-1.5 text-gray-400 hover:text-primary rounded-lg hover:bg-gray-50 dark:hover:bg-white/10" title="Download">
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <h4 className="font-semibold text-gray-900 dark:text-white text-sm line-clamp-2 mb-1" title={doc.file_name}>{doc.file_name}</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">{doc.category}</p>
              
              <div className="mt-auto pt-3 border-t border-gray-100 dark:border-dark-border flex justify-between items-center">
                <span className="text-[10px] text-gray-400">{new Date(doc.created_at).toLocaleDateString()}</span>
                <span className="text-[10px] text-gray-400">{formatFileSize(doc.file_size)}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List View */
        <div className="bg-white dark:bg-dark-surface rounded-2xl border border-gray-200 dark:border-dark-border overflow-hidden">
          <ul className="divide-y divide-gray-100 dark:divide-dark-border">
            {filteredDocs.map(doc => (
              <li key={doc.id} className="p-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors flex items-center justify-between group">
                <div className="flex items-center min-w-0 flex-1 mr-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center flex-shrink-0 mr-4">
                    <FileText className="w-5 h-5 text-blue-500" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-semibold text-gray-900 dark:text-white text-sm truncate">{doc.file_name}</h4>
                    <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mt-0.5 space-x-3">
                      <span>{doc.category}</span>
                      <span>•</span>
                      <span>{new Date(doc.created_at).toLocaleDateString()}</span>
                      <span>•</span>
                      <span>{formatFileSize(doc.file_size)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handlePreview(doc)} className="px-3 py-1.5 text-xs font-medium text-primary bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors flex items-center">
                    <Eye className="w-3.5 h-3.5 mr-1.5" /> Preview
                  </button>
                  <button className="px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 rounded-lg transition-colors flex items-center">
                    <Download className="w-3.5 h-3.5 mr-1.5" /> Download
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Preview Modal */}
      <DocumentPreview 
        document={previewDoc} 
        isOpen={!!previewDoc} 
        onClose={() => setPreviewDoc(null)} 
        fileUrl={previewUrl} 
      />

    </div>
  )
}
