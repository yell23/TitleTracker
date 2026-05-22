import React from 'react'
import { Users, FolderOpen, Clock, CheckCircle2, DollarSign, AlertCircle } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { supabase, Service, Appointment, TrackingHistory } from '../../lib/supabase'
import StatsCard from '../../components/dashboard/StatsCard'
import RecentServices from '../../components/dashboard/RecentServices'
import ActivityFeed from '../../components/dashboard/ActivityFeed'
import DelayWarning from '../../components/dashboard/DelayWarning'
import UpcomingAppointments from '../../components/dashboard/UpcomingAppointments'
import ServiceChart from '../../components/dashboard/ServiceChart'

// ─── Live Stats Query ──────────────────────────────────────
function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      // Run all count queries concurrently
      const [
        clientsRes,
        activeServicesRes,
        pendingServicesRes,
        completedMonthRes,
        delayedServicesRes,
        revenueRes,
      ] = await Promise.all([
        // Total clients
        supabase
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'client'),
        // Active services (not archived, status in_progress)
        supabase
          .from('services')
          .select('id', { count: 'exact', head: true })
          .eq('is_archived', false)
          .in('status', ['in_progress', 'pending']),
        // Pending cases
        supabase
          .from('services')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'pending')
          .eq('is_archived', false),
        // Completed this month
        supabase
          .from('services')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'completed')
          .gte('updated_at', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()),
        // Delayed services
        supabase
          .from('services')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'delayed'),
        // Total revenue (sum of total_amount from all services)
        supabase
          .from('payments')
          .select('amount')
          .eq('status', 'paid'),
      ])

      // Calculate total revenue from paid payments
      const totalRevenue = revenueRes.data?.reduce((sum: number, p: any) => sum + (parseFloat(p.amount) || 0), 0) || 0

      return {
        totalClients: clientsRes.count || 0,
        activeServices: activeServicesRes.count || 0,
        pendingCases: pendingServicesRes.count || 0,
        completedMonth: completedMonthRes.count || 0,
        delayedServices: delayedServicesRes.count || 0,
        totalRevenue,
      }
    },
    refetchInterval: 30000, // refresh every 30 seconds
  })
}

// ─── Recent Services Query ──────────────────────────────────
function useRecentServices() {
  return useQuery({
    queryKey: ['dashboard-recent-services'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('is_archived', false)
        .order('created_at', { ascending: false })
        .limit(5)

      if (error) throw error
      return (data || []) as Service[]
    },
  })
}

// ─── Upcoming Appointments Query ────────────────────────────
function useUpcomingAppointments() {
  return useQuery({
    queryKey: ['dashboard-upcoming-appointments'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .eq('status', 'scheduled')
        .gte('appointment_date', new Date().toISOString())
        .order('appointment_date', { ascending: true })
        .limit(5)

      if (error) throw error
      return (data || []) as Appointment[]
    },
  })
}

// ─── Activity Feed Query ────────────────────────────────────
function useRecentActivity() {
  return useQuery({
    queryKey: ['dashboard-activity'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tracking_history')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(8)

      if (error) throw error
      return (data || []) as TrackingHistory[]
    },
  })
}

// ─── Delayed Services Query ─────────────────────────────────
function useDelayedServices() {
  return useQuery({
    queryKey: ['dashboard-delayed-services'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('status', 'delayed')
        .eq('is_archived', false)
        .order('estimated_completion', { ascending: true })

      if (error) throw error
      return (data || []) as Service[]
    },
  })
}

// ─── Chart Data Query (last 6 months) ──────────────────────
function useServiceChartData() {
  return useQuery({
    queryKey: ['dashboard-chart'],
    queryFn: async () => {
      // Get services created in the last 6 months
      const sixMonthsAgo = new Date()
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5)
      sixMonthsAgo.setDate(1)
      sixMonthsAgo.setHours(0, 0, 0, 0)

      const { data, error } = await supabase
        .from('services')
        .select('created_at')
        .gte('created_at', sixMonthsAgo.toISOString())
        .order('created_at', { ascending: true })

      if (error) throw error

      // Group by month
      const monthCounts: Record<string, number> = {}
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

      // Initialize the last 6 months with 0
      for (let i = 5; i >= 0; i--) {
        const d = new Date()
        d.setMonth(d.getMonth() - i)
        const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`
        monthCounts[key] = 0
      }

      // Count services per month
      data?.forEach((s: any) => {
        const d = new Date(s.created_at)
        const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`
        if (key in monthCounts) {
          monthCounts[key]++
        }
      })

      return Object.entries(monthCounts).map(([month, count]) => ({
        month: month.split(' ')[0], // Just show month name
        count,
      }))
    },
  })
}

// ─── Main Dashboard Component ──────────────────────────────
export default function Dashboard() {
  const { data: stats, isLoading: isLoadingStats } = useDashboardStats()
  const { data: recentServices, isLoading: isLoadingRecent } = useRecentServices()
  const { data: upcomingAppointments, isLoading: isLoadingAppointments } = useUpcomingAppointments()
  const { data: activities, isLoading: isLoadingActivity } = useRecentActivity()
  const { data: delayedServices, isLoading: isLoadingDelayed } = useDelayedServices()
  const { data: chartData, isLoading: isLoadingChart } = useServiceChartData()

  const isLoading = isLoadingStats

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Dashboard Overview</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Track and manage all your firm's legal services in real time.</p>
      </div>

      <DelayWarning delayedServices={delayedServices || []} isLoading={isLoadingDelayed} />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatsCard
          title="Total Clients"
          value={isLoading ? '...' : stats?.totalClients || 0}
          icon={Users}
          delay={0.1}
        />
        <StatsCard
          title="Active Services"
          value={isLoading ? '...' : stats?.activeServices || 0}
          icon={FolderOpen}
          delay={0.2}
        />
        <StatsCard
          title="Pending Cases"
          value={isLoading ? '...' : stats?.pendingCases || 0}
          icon={Clock}
          delay={0.3}
        />
        <StatsCard
          title="Completed (Month)"
          value={isLoading ? '...' : stats?.completedMonth || 0}
          icon={CheckCircle2}
          delay={0.4}
        />
        <StatsCard
          title="Total Revenue"
          value={isLoading ? '...' : `₱${(stats?.totalRevenue || 0).toLocaleString()}`}
          icon={DollarSign}
          delay={0.5}
        />
        <StatsCard
          title="Delayed Services"
          value={isLoading ? '...' : stats?.delayedServices || 0}
          icon={AlertCircle}
          trend={stats?.delayedServices ? 'Needs attention' : undefined}
          trendUp={false}
          delay={0.6}
        />
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (Span 2) */}
        <div className="lg:col-span-2 space-y-6">
          <ServiceChart data={chartData || []} isLoading={isLoadingChart} />
          <RecentServices services={recentServices || []} isLoading={isLoadingRecent} />
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <UpcomingAppointments appointments={upcomingAppointments || []} isLoading={isLoadingAppointments} />
          <ActivityFeed activities={activities || []} isLoading={isLoadingActivity} />
        </div>
      </div>
    </div>
  )
}
