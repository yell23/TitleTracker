import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, X, AlertCircle } from 'lucide-react'
import { Document as DocType, supabase } from '../../lib/supabase'
import { toast } from 'react-hot-toast'

interface SubmissionReviewerProps {
  document: DocType
  onReviewComplete: () => void
}

export default function SubmissionReviewer({ document, onReviewComplete }: SubmissionReviewerProps) {
  const [isRejecting, setIsRejecting] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  const handleApprove = async () => {
    setIsProcessing(true)
    try {
      // Mock logic
      await new Promise(resolve => setTimeout(resolve, 800))
      
      /* REAL SUPABASE CALL:
      // 1. Update document status
      await supabase.from('documents').update({ submission_status: 'approved' }).eq('id', document.id)
      
      // 2. Insert into tracking_history
      await supabase.from('tracking_history').insert({
        service_id: document.service_id,
        action: 'Document Approved',
        description: `Approved document: ${document.file_name}`,
        performed_by: user.id
      })
      
      // 3. Optional: Notify client
      */

      toast.success('Document approved successfully')
      onReviewComplete()
    } catch (error) {
      toast.error('Failed to approve document')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a reason for rejection')
      return
    }

    setIsProcessing(true)
    try {
      // Mock logic
      await new Promise(resolve => setTimeout(resolve, 800))

      /* REAL SUPABASE CALL:
      // 1. Update document status
      await supabase.from('documents').update({ submission_status: 'rejected' }).eq('id', document.id)
      
      // 2. Set service on_hold
      await supabase.from('services').update({ status: 'delayed' }).eq('id', document.service_id)
      
      // 3. Insert into tracking_history
      await supabase.from('tracking_history').insert({
        service_id: document.service_id,
        action: 'Document Rejected',
        description: `Rejected ${document.file_name}. Reason: ${rejectReason}`,
        performed_by: user.id
      })
      */

      toast.success('Document rejected')
      onReviewComplete()
    } catch (error) {
      toast.error('Failed to reject document')
    } finally {
      setIsProcessing(false)
      setIsRejecting(false)
    }
  }

  if (document.submission_status !== 'pending') {
    return null // Only show for pending documents
  }

  return (
    <div className="bg-white dark:bg-dark-surface border border-gray-200 dark:border-dark-border rounded-xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="font-semibold text-gray-900 dark:text-white text-sm flex items-center">
            <AlertCircle className="w-4 h-4 mr-1.5 text-amber-500" />
            Review Required
          </h4>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            This document needs administrative approval.
          </p>
        </div>
        
        {!isRejecting && (
          <div className="flex gap-2">
            <button
              onClick={() => setIsRejecting(true)}
              disabled={isProcessing}
              className="px-3 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400 text-xs font-semibold rounded-lg transition-colors border border-red-100 dark:border-red-900/50 flex items-center"
            >
              <X className="w-3.5 h-3.5 mr-1" />
              Reject
            </button>
            <button
              onClick={handleApprove}
              disabled={isProcessing}
              className="px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm flex items-center disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5 mr-1" />
              Approve
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isRejecting && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="pt-3 border-t border-gray-100 dark:border-dark-border">
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Reason for Rejection <span className="text-red-500">*</span></label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={2}
                placeholder="Explain why this document is not acceptable..."
                className="w-full px-3 py-2 border border-gray-200 dark:border-dark-border rounded-lg bg-gray-50 dark:bg-[#1A1A1A] text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500/30 outline-none resize-none mb-3"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => {
                    setIsRejecting(false)
                    setRejectReason('')
                  }}
                  disabled={isProcessing}
                  className="px-3 py-1.5 text-xs font-medium text-gray-500 hover:text-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReject}
                  disabled={isProcessing || !rejectReason.trim()}
                  className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm flex items-center disabled:opacity-50"
                >
                  <X className="w-3.5 h-3.5 mr-1" />
                  Confirm Rejection
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
