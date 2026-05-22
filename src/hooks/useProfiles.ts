import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

export interface Profile {
  id: string
  role: 'super_admin' | 'lawyer' | 'staff' | 'client'
  full_name: string
  email: string
  phone: string | null
  address: string | null
  avatar_url: string | null
  is_active: boolean
  created_at: string
}

// Fetch all profiles, optionally filtering by an array of roles
export function useProfiles(roles?: ('super_admin' | 'lawyer' | 'staff' | 'client')[]) {
  return useQuery({
    queryKey: ['profiles', roles],
    queryFn: async () => {
      let query = supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (roles && roles.length > 0) {
        query = query.in('role', roles)
      }

      const { data, error } = await query

      if (error) throw error
      return data as Profile[]
    },
  })
}

// Update a specific profile
export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string
      updates: Partial<Profile>
    }) => {
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data as Profile
    },
    onSuccess: (data) => {
      // Invalidate both generic profiles query and specific user profile queries
      queryClient.invalidateQueries({ queryKey: ['profiles'] })
      queryClient.invalidateQueries({ queryKey: ['profile', data.id] })
    },
  })
}

// Super Admin only: change role or active status
export function useManageUserAccess() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      role,
      is_active,
    }: {
      id: string
      role?: 'super_admin' | 'lawyer' | 'staff' | 'client'
      is_active?: boolean
    }) => {
      const updates: any = {}
      if (role !== undefined) updates.role = role
      if (is_active !== undefined) updates.is_active = is_active

      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data as Profile
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profiles'] })
    },
  })
}
