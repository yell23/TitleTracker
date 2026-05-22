import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export type UserRole = 'super_admin' | 'lawyer' | 'staff' | 'client'
export type ServiceType = 'land_title_transfer' | 'deed_of_sale' | 'estate_settlement' | 'tax_declaration_transfer' | 'affidavit_processing' | 'notarial_services' | 'land_registration'
export type ServiceStatus = 'pending' | 'in_progress' | 'on_hold' | 'completed' | 'cancelled' | 'delayed'
export type StageStatus = 'pending' | 'active' | 'completed' | 'skipped'
export type NotificationType = 'status_update' | 'appointment_reminder' | 'document_uploaded' | 'payment_reminder' | 'missing_requirement' | 'general'
export type AppointmentStatus = 'scheduled' | 'completed' | 'cancelled' | 'rescheduled'
export type PaymentStatus = 'pending' | 'paid' | 'partial' | 'overdue' | 'waived'

// Core types
export interface Profile {
  id: string
  role: UserRole
  full_name: string
  email: string
  phone?: string
  address?: string
  avatar_url?: string
  is_active: boolean
  notification_prefs: Record<string, boolean>
  created_at: string
  updated_at: string
}

export interface Service {
  id: string
  tracking_number: string
  client_id: string
  assigned_lawyer_id?: string
  assigned_staff_id?: string
  service_type: ServiceType
  status: ServiceStatus
  title: string
  description?: string
  property_address?: string
  estimated_completion?: string
  actual_completion?: string
  total_amount: number
  notes?: string
  is_archived: boolean
  created_at: string
  updated_at: string
}

export interface ServiceStage {
  id: string
  service_id: string
  stage_order: number
  stage_name: string
  description?: string
  status: StageStatus
  started_at?: string
  completed_at?: string
  completed_by?: string
  remarks?: string
  created_at: string
}

export interface Document {
  id: string
  service_id?: string
  uploaded_by: string
  file_name: string
  file_path: string
  file_size?: number
  file_type?: string
  category?: string
  description?: string
  is_public: boolean
  submission_status: 'pending' | 'approved' | 'rejected'
  rejection_reason?: string
  reviewed_by?: string
  reviewed_at?: string
  created_at: string
}

export interface Notification {
  id: string
  user_id: string
  service_id?: string
  type: NotificationType
  title: string
  message: string
  is_read: boolean
  action_url?: string
  created_at: string
}

export interface Appointment {
  id: string
  service_id?: string
  client_id: string
  staff_id?: string
  title: string
  description?: string
  appointment_date: string
  duration_minutes: number
  location?: string
  status: AppointmentStatus
  notes?: string
  created_at: string
  updated_at: string
}

export interface Chat {
  id: string
  service_id: string
  sender_id: string
  message: string
  attachment_url?: string
  is_read: boolean
  created_at: string
}

export interface Payment {
  id: string
  service_id: string
  client_id: string
  amount: number
  status: PaymentStatus
  payment_method?: string
  reference_number?: string
  payment_date?: string
  due_date?: string
  notes?: string
  receipt_url?: string
  created_at: string
}

export interface TrackingHistory {
  id: string
  service_id: string
  changed_by: string
  action: string
  old_value?: Record<string, any>
  new_value?: Record<string, any>
  notes?: string
  created_at: string
}

export interface OfficeSettings {
  id: string
  key: string
  value?: string
  updated_by?: string
  updated_at: string
}
