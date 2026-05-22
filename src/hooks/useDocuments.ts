import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase, Document } from '../lib/supabase'
import { toast } from 'react-hot-toast'

export function useDocuments(filters?: { service_id?: string; uploaded_by?: string }) {
  const queryClient = useQueryClient()

  // Fetch documents
  const { data: documents = [], isLoading } = useQuery({
    queryKey: ['documents', filters],
    queryFn: async () => {
      let query = supabase
        .from('documents')
        .select(`
          *,
          uploader:profiles!documents_uploaded_by_fkey(full_name, role),
          service:services(tracking_number, title)
        `)
        .order('created_at', { ascending: false })

      if (filters?.service_id) {
        query = query.eq('service_id', filters.service_id)
      }
      if (filters?.uploaded_by) {
        query = query.eq('uploaded_by', filters.uploaded_by)
      }

      const { data, error } = await query

      if (error) throw error

      return data.map((doc: any) => ({
        ...doc,
        uploader_name: doc.uploader?.full_name || 'Unknown',
        uploader_role: doc.uploader?.role || 'user',
        service_title: doc.service?.title,
        service_tracking: doc.service?.tracking_number
      }))
    }
  })

  // Delete Document
  const deleteMutation = useMutation({
    mutationFn: async ({ id, path }: { id: string, path: string }) => {
      // 1. Delete from Storage
      const { error: storageError } = await supabase.storage
        .from('legal-documents')
        .remove([path])
        
      if (storageError) console.warn('Failed to delete from storage, but continuing to delete DB record', storageError)

      // 2. Delete from Database
      const { error: dbError } = await supabase
        .from('documents')
        .delete()
        .eq('id', id)
        
      if (dbError) throw dbError
      return id
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] })
      toast.success('Document deleted')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete document')
    }
  })

  // Update Status
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, reason }: { id: string, status: 'approved' | 'rejected', reason?: string }) => {
      const { data, error } = await supabase
        .from('documents')
        .update({ 
          submission_status: status, 
          rejection_reason: reason,
          reviewed_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single()
        
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] })
      toast.success('Document status updated')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update document status')
    }
  })

  return {
    documents,
    isLoading,
    deleteDocument: (id: string, path: string) => deleteMutation.mutateAsync({ id, path }),
    updateStatus: (id: string, status: 'approved' | 'rejected', reason?: string) => updateStatusMutation.mutateAsync({ id, status, reason })
  }
}
