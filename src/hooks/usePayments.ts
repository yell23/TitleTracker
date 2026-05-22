import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

export function usePayments(filters?: { client_id?: string }) {
  // Fetch payments
  const { data: payments = [], isLoading } = useQuery({
    queryKey: ['payments', filters],
    queryFn: async () => {
      let query = supabase
        .from('payments')
        .select(`
          *,
          service:services(title)
        `)
        .order('due_date', { ascending: false })

      if (filters?.client_id) {
        query = query.eq('client_id', filters.client_id)
      }

      const { data, error } = await query

      if (error) throw error

      return (data || []).map((pay: any) => ({
        ...pay,
        service_title: pay.service?.title || 'Unknown Service'
      }))
    }
  })

  return {
    payments,
    isLoading
  }
}
