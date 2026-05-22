import React, { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { UploadCloud, File as FileIcon, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuthStore } from '../../store/authStore'
import { toast } from 'react-hot-toast'

interface DocumentUploaderProps {
  serviceId?: string
  onUploadComplete?: () => void
}

const CATEGORIES = [
  'ID Document',
  'Property Title',
  'Deed of Sale',
  'Tax Declaration',
  'Affidavit',
  'Receipt / Proof of Payment',
  'Special Power of Attorney',
  'Other'
]

export default function DocumentUploader({ serviceId, onUploadComplete }: DocumentUploaderProps) {
  const [file, setFile] = useState<File | null>(null)
  const [category, setCategory] = useState(CATEGORIES[0])
  const [description, setDescription] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const { user, role } = useAuthStore()

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0])
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    maxSize: 10 * 1024 * 1024, // 10MB
    accept: {
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    multiple: false
  })

  const handleUpload = async () => {
    if (!file || !user) return

    setIsUploading(true)
    setProgress(10) // start

    try {
      // 1. Upload to Supabase Storage
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`
      const filePath = `${user.id}/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('legal-documents')
        .upload(filePath, file, { cacheControl: '3600', upsert: false })

      if (uploadError) throw uploadError

      setProgress(60)

      // 2. Insert metadata to documents table
      const isPublic = role === 'client' ? true : false // If client uploads, it's public to their service. Admin can choose.
      
      const { error: dbError } = await supabase.from('documents').insert({
        service_id: serviceId || null,
        uploaded_by: user.id,
        file_name: file.name,
        file_path: filePath,
        file_size: file.size,
        file_type: file.type,
        category,
        description,
        is_public: isPublic,
        submission_status: role === 'client' ? 'pending' : 'approved'
      })

      if (dbError) throw dbError

      setProgress(100)
      toast.success('Document uploaded successfully!')
      
      // Reset form
      setFile(null)
      setDescription('')
      setCategory(CATEGORIES[0])
      
      if (onUploadComplete) onUploadComplete()

    } catch (error: any) {
      console.error('Upload error:', error)
      toast.error(error.message || 'Failed to upload document')
    } finally {
      setTimeout(() => {
        setIsUploading(false)
        setProgress(0)
      }, 500)
    }
  }

  return (
    <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden">
      <div className="p-6 border-b border-gray-100 dark:border-dark-border">
        <h3 className="font-semibold text-gray-900 dark:text-white">Upload Document</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Upload files related to this service (PDF, JPG, PNG, DOCX up to 10MB)</p>
      </div>
      
      <div className="p-6 flex flex-col md:flex-row gap-6">
        {/* Dropzone */}
        <div className="flex-1">
          {!file ? (
            <div 
              {...getRootProps()} 
              className={`h-full min-h-[200px] border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-6 text-center transition-colors cursor-pointer
                ${isDragActive ? 'border-primary bg-primary/5' : 
                  isDragReject ? 'border-red-500 bg-red-50 dark:bg-red-900/10' : 
                  'border-gray-300 dark:border-gray-600 hover:border-primary hover:bg-gray-50 dark:hover:bg-white/5 bg-gray-50/50 dark:bg-[#1A1A1A]'
                }`}
            >
              <input {...getInputProps()} />
              <div className={`p-4 rounded-full mb-4 ${isDragActive ? 'bg-primary/20' : 'bg-white dark:bg-dark-surface shadow-sm'}`}>
                <UploadCloud className={`w-8 h-8 ${isDragActive ? 'text-primary' : 'text-gray-400 dark:text-gray-500'}`} />
              </div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-1">
                {isDragActive ? 'Drop file here...' : 'Click or drag file to upload'}
              </h4>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                PDF, JPG, PNG, DOCX (max 10MB)
              </p>
            </div>
          ) : (
            <div className="h-full min-h-[200px] border border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-[#1A1A1A] rounded-2xl p-6 relative flex flex-col items-center justify-center text-center">
              <button 
                onClick={() => !isUploading && setFile(null)}
                disabled={isUploading}
                className="absolute top-4 right-4 p-1.5 bg-white dark:bg-dark-surface rounded-full text-gray-400 hover:text-red-500 shadow-sm transition-colors disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
              
              <div className="p-4 rounded-xl bg-white dark:bg-dark-surface shadow-sm mb-4">
                <FileIcon className="w-10 h-10 text-primary" />
              </div>
              <h4 className="font-semibold text-gray-900 dark:text-white truncate max-w-[200px]">{file.name}</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
              
              {isUploading && (
                <div className="w-full max-w-[200px] mt-6">
                  <div className="flex justify-between text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                    <span>Uploading...</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 overflow-hidden">
                    <div 
                      className="bg-primary h-full rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Metadata Form */}
        <div className="flex-1 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Document Category <span className="text-red-500">*</span></label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={isUploading || !file}
              className="w-full px-3 py-2 border border-gray-200 dark:border-dark-border rounded-xl bg-gray-50 dark:bg-[#1A1A1A] text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/30 outline-none disabled:opacity-50"
            >
              {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description / Notes</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isUploading || !file}
              rows={3}
              placeholder="Add details about this document..."
              className="w-full px-3 py-2 border border-gray-200 dark:border-dark-border rounded-xl bg-gray-50 dark:bg-[#1A1A1A] text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/30 outline-none resize-none disabled:opacity-50"
            />
          </div>

          <div className="pt-2">
            <button
              onClick={handleUpload}
              disabled={!file || isUploading}
              className="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-70 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {isUploading ? (
                <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Uploading...</>
              ) : (
                'Confirm & Upload'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
