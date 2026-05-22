import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

export interface Service {
  id: string
  tracking_number: string
  client_id: string
  assigned_lawyer_id: string | null
  assigned_staff_id: string | null
  service_type: 'land_title_transfer' | 'deed_of_sale' | 'estate_settlement' | 'tax_declaration_transfer' | 'affidavit_processing' | 'notarial_services' | 'land_registration'
  status: 'pending' | 'in_progress' | 'on_hold' | 'completed' | 'cancelled' | 'delayed'
  title: string
  description: string | null
  property_address: string | null
  estimated_completion: string | null
  actual_completion: string | null
  total_amount: number
  notes: string | null
  is_archived: boolean
  created_at: string
  updated_at: string
  // Joined relation fields
  client?: {
    full_name: string
    email: string
  }
  lawyer?: {
    full_name: string
  }
  staff?: {
    full_name: string
  }
  stages?: ServiceStage[]
}

export interface ServiceStage {
  id: string
  service_id: string
  stage_order: number
  stage_name: string
  description: string | null
  status: 'pending' | 'active' | 'completed' | 'skipped'
  started_at: string | null
  completed_at: string | null
  completed_by: string | null
  remarks: string | null
  created_at: string
}

// Fetch all services (with optional archiving or client filter)
export function useServices(filters?: { is_archived?: boolean; client_id?: string }) {
  return useQuery({
    queryKey: ['services', filters],
    queryFn: async () => {
      let query = supabase
        .from('services')
        .select(`
          *,
          client:profiles!services_client_id_fkey(full_name, email),
          lawyer:profiles!services_assigned_lawyer_id_fkey(full_name),
          staff:profiles!services_assigned_staff_id_fkey(full_name),
          stages:service_stages(*)
        `)
        .order('created_at', { ascending: false })

      if (filters?.is_archived !== undefined) {
        query = query.eq('is_archived', filters.is_archived)
      }
      if (filters?.client_id) {
        query = query.eq('client_id', filters.client_id)
      }

      const { data, error } = await query
      if (error) throw error
      return data as Service[]
    },
  })
}

// Fetch a single service by ID or tracking number
export function useServiceDetails(idOrTracking: string, isTrackingNumber = false) {
  return useQuery({
    queryKey: ['service', idOrTracking],
    queryFn: async () => {
      let query = supabase
        .from('services')
        .select(`
          *,
          client:profiles!services_client_id_fkey(full_name, email),
          lawyer:profiles!services_assigned_lawyer_id_fkey(full_name),
          staff:profiles!services_assigned_staff_id_fkey(full_name)
        `)

      if (isTrackingNumber) {
        query = query.eq('tracking_number', idOrTracking)
      } else {
        query = query.eq('id', idOrTracking)
      }

      const { data, error } = await query
      if (error) throw error
      if (!data || data.length === 0) return null

      // Fetch stages for this service
      const { data: stages, error: stagesError } = await supabase
        .from('service_stages')
        .select('*')
        .eq('service_id', data[0].id)
        .order('stage_order', { ascending: true })

      if (stagesError) throw stagesError

      return {
        ...data[0],
        stages: stages as ServiceStage[],
      } as Service & { stages: ServiceStage[] }
    },
    enabled: !!idOrTracking,
  })
}

// Create new service
export function useCreateService() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (newService: Omit<Service, 'id' | 'tracking_number' | 'is_archived' | 'created_at' | 'updated_at'>) => {
      // Generate tracking number TT-YYYY-XXXXXX
      const year = new Date().getFullYear()
      const rand = Math.floor(100000 + Math.random() * 900000)
      const trackingNumber = `TT-${year}-${rand}`

      const { data, error } = await supabase
        .from('services')
        .insert({
          ...newService,
          tracking_number: trackingNumber,
        })
        .select()
        .single()

      if (error) throw error

      // Create default stages based on service type
      const defaultStages = getDefaultStages(newService.service_type)
      const stagesToInsert = defaultStages.map((stage, idx) => ({
        service_id: data.id,
        stage_order: idx + 1,
        stage_name: stage.name,
        description: stage.desc,
        status: idx === 0 ? 'active' : 'pending',
      }))

      const { error: stagesError } = await supabase
        .from('service_stages')
        .insert(stagesToInsert)

      if (stagesError) throw stagesError

      return data as Service
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] })
    },
  })
}

// Update service
export function useUpdateService() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Service> }) => {
      const { data, error } = await supabase
        .from('services')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data as Service
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['services'] })
      queryClient.invalidateQueries({ queryKey: ['service', data.id] })
      queryClient.invalidateQueries({ queryKey: ['service', data.tracking_number] })
    },
  })
}

// Toggle archive status
export function useArchiveService() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, is_archived }: { id: string; is_archived: boolean }) => {
      const { data, error } = await supabase
        .from('services')
        .update({ is_archived })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data as Service
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['services'] })
      queryClient.invalidateQueries({ queryKey: ['service', data.id] })
    },
  })
}

// Delete service
export function useDeleteService() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('services').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] })
    },
  })
}

// Update stage status
export function useUpdateStage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      stageId,
      status,
      completedBy,
      remarks,
    }: {
      stageId: string
      status: 'pending' | 'active' | 'completed' | 'skipped'
      completedBy?: string | null
      remarks?: string | null
    }) => {
      const updates: any = { status }
      if (status === 'completed') {
        updates.completed_at = new Date().toISOString()
        updates.completed_by = completedBy || null
      } else {
        updates.completed_at = null
        updates.completed_by = null
      }
      if (status === 'active') {
        updates.started_at = new Date().toISOString()
      }
      if (remarks !== undefined) {
        updates.remarks = remarks
      }

      const { data, error } = await supabase
        .from('service_stages')
        .update(updates)
        .eq('id', stageId)
        .select()
        .single()

      if (error) throw error
      return data as ServiceStage
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['service', data.service_id] })
    },
  })
}

// Helper to get default stages for a service type
function getDefaultStages(type: string) {
  switch (type) {
    case 'land_title_transfer':
      return [
        { name: 'Documents Submitted', desc: 'Initial documents received' },
        { name: 'Verification Complete', desc: 'Documents verified' },
        { name: 'BIR Processing', desc: 'BIR processing' },
        { name: 'Assessors Office', desc: 'Assessors Office processing' },
        { name: 'Registry of Deeds', desc: 'Registry of Deeds' },
        { name: 'Ready for Release', desc: 'Document ready for pickup' },
      ]
    case 'deed_of_sale':
      return [
        { name: 'Documents Submitted', desc: 'Initial documents received' },
        { name: 'Draft Review', desc: 'Deed of Sale draft reviewed' },
        { name: 'Client Signing', desc: 'Awaiting client signatures' },
        { name: 'Notarization', desc: 'Document notarized' },
        { name: 'BIR Filing', desc: 'Filed with BIR' },
        { name: 'Ready for Release', desc: 'Ready for release' },
      ]
    case 'estate_settlement':
      return [
        { name: 'Documents Submitted', desc: 'Initial estate documents received' },
        { name: 'Draft Review', desc: 'Review of extrajudicial settlement' },
        { name: 'Heirs Meeting', desc: 'Meeting with heirs for signing' },
        { name: 'Notarization', desc: 'Document notarized' },
        { name: 'BIR eCAR Processing', desc: 'eCAR processing' },
        { name: 'Ready for Release', desc: 'Document released' },
      ]
    default:
      return [
        { name: 'Documents Submitted', desc: 'Initial documents received' },
        { name: 'In Progress', desc: 'Service processing' },
        { name: 'Completed', desc: 'Service completed' },
      ]
  }
}
