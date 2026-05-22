import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { toast } from 'react-hot-toast'

export interface Appointment {
  id: string
  service_id?: string
  client_id: string
  client_name?: string
  title: string
  description?: string
  appointment_date: string // ISO
  duration_minutes: number
  assigned_staff_id?: string
  assigned_staff_name?: string
  location: string
  status: 'scheduled' | 'completed' | 'rescheduled' | 'cancelled'
  notes?: string
}

export function useAppointments(filters?: { client_id?: string }) {
  const queryClient = useQueryClient()

  // Fetch appointments
  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ['appointments', filters],
    queryFn: async () => {
      let query = supabase
        .from('appointments')
        .select(`
          *,
          client:profiles!appointments_client_id_fkey(full_name),
          staff:profiles!appointments_staff_id_fkey(full_name),
          service:services(title, service_type)
        `)
        .order('appointment_date', { ascending: true })

      if (filters?.client_id) {
        query = query.eq('client_id', filters.client_id)
      }

      const { data, error } = await query

      if (error) throw error

      // Map to expected format
      return (data || []).map((apt: any) => ({
        ...apt,
        client_name: apt.client?.full_name || 'Unknown Client',
        assigned_staff_name: apt.staff?.full_name || 'Unassigned',
        service_title: apt.service?.title,
        service_type: apt.service?.service_type
      }))
    }
  })

  // Create
  const createMutation = useMutation({
    mutationFn: async (newAppt: Partial<Appointment>) => {
      const { data, error } = await supabase
        .from('appointments')
        .insert([newAppt])
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-upcoming-appointments'] })
      toast.success('Appointment scheduled successfully')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to schedule appointment')
    }
  })

  // Update
  const updateMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string, updates: Partial<Appointment> }) => {
      const { data, error } = await supabase
        .from('appointments')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-upcoming-appointments'] })
      toast.success('Appointment updated successfully')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update appointment')
    }
  })

  // Helper wrappers to match existing API
  const createAppointment = (data: Partial<Appointment>) => createMutation.mutateAsync(data)
  const updateAppointment = (id: string, data: Partial<Appointment>) => updateMutation.mutateAsync({ id, updates: data })
  
  const cancelAppointment = (id: string, reason: string) => updateMutation.mutateAsync({ 
    id, 
    updates: { status: 'cancelled', notes: reason } 
  })
  
  const rescheduleAppointment = (id: string, newDate: string) => updateMutation.mutateAsync({ 
    id, 
    updates: { status: 'rescheduled', appointment_date: newDate } 
  })

  return {
    appointments,
    isLoading,
    createAppointment,
    updateAppointment,
    cancelAppointment,
    rescheduleAppointment
  }
}
