import React, { useState, useRef } from 'react'
import { Download, FileText, TrendingUp, Users, FolderOpen, Clock, CheckCircle2 } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'
import { useQuery } from '@tanstack/react-query'
import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'
import { supabase } from '../../lib/supabase'
import StaffPerformanceChart from '../../components/reports/StaffPerformanceChart'
import StaffPerformanceTable, { StaffPerformanceData } from '../../components/reports/StaffPerformanceTable'

const COLORS = ['#C8102E', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6']

function useReportsData(dateRange: string) {
  return useQuery({
    queryKey: ['reports-data', dateRange],
    queryFn: async () => {
      // 1. Fetch all paid payments
      const { data: paymentsRes, error: payError } = await supabase
        .from('payments')
        .select('amount, payment_date, status')
        .eq('status', 'paid')

      if (payError) throw payError

      // 2. Fetch all services
      const { data: servicesRes, error: servError } = await supabase
        .from('services')
        .select('*')

      if (servError) throw servError

      // 3. Fetch all staff profiles
      const { data: staffRes, error: staffError } = await supabase
        .from('profiles')
        .select('id, full_name, role, updated_at')
        .in('role', ['super_admin', 'lawyer', 'staff'])

      if (staffError) throw staffError

      // ─── Process Revenue Chart Data (Last 6 Months) ───
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      const monthlyRevenue: Record<string, number> = {}

      // Initialize last 6 months with 0
      for (let i = 5; i >= 0; i--) {
        const d = new Date()
        d.setMonth(d.getMonth() - i)
        const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`
        monthlyRevenue[key] = 0
      }

      paymentsRes?.forEach((p) => {
        if (!p.payment_date) return
        const d = new Date(p.payment_date)
        const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`
        if (key in monthlyRevenue) {
          monthlyRevenue[key] += parseFloat(p.amount) || 0
        }
      })

      const revenueChartData = Object.entries(monthlyRevenue).map(([month, revenue]) => ({
        month: month.split(' ')[0],
        revenue,
      }))

      // ─── Process Services Breakdown ───
      const serviceCounts: Record<string, number> = {}
      servicesRes?.forEach((s) => {
        const name = s.service_type.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())
        serviceCounts[name] = (serviceCounts[name] || 0) + 1
      })

      const servicesChartData = Object.entries(serviceCounts).map(([name, value]) => ({
        name,
        value,
      }))

      // ─── Process Staff Performance Data ───
      const staffPerformanceData: StaffPerformanceData[] = (staffRes || []).map((staff) => {
        // Filter services assigned to this staff member
        const assignedServices = servicesRes?.filter(
          (s) => s.assigned_lawyer_id === staff.id || s.assigned_staff_id === staff.id
        ) || []

        const assigned = assignedServices.length
        const completed = assignedServices.filter((s) => s.status === 'completed').length
        const delayed = assignedServices.filter((s) => s.status === 'delayed').length
        const completionRate = assigned > 0 ? Math.round((completed / assigned) * 100) : 0

        // Calculate average days to complete
        const completedWithDates = assignedServices.filter(
          (s) => s.status === 'completed' && s.created_at && s.actual_completion
        )
        let totalDays = 0
        completedWithDates.forEach((s) => {
          const start = new Date(s.created_at).getTime()
          const end = new Date(s.actual_completion!).getTime()
          totalDays += Math.max(0, (end - start) / (1000 * 60 * 60 * 24))
        })
        const avgDays = completedWithDates.length > 0 ? Math.round(totalDays / completedWithDates.length) : 0

        return {
          id: staff.id,
          full_name: staff.full_name,
          role: staff.role,
          assigned,
          completed,
          delayed,
          completion_rate: completionRate,
          avg_days: avgDays,
          total_actions: assigned * 3, // mock action counts per case
          last_active: staff.updated_at || new Date().toISOString(),
        }
      })

      // ─── Compute Global Metrics ───
      const totalRevenue = paymentsRes?.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0) || 0
      const totalServices = servicesRes?.length || 0
      const completedCases = servicesRes?.filter((s) => s.status === 'completed').length || 0

      // Average completion days globally
      const globalCompleted = servicesRes?.filter((s) => s.status === 'completed' && s.created_at && s.actual_completion) || []
      let globalDays = 0
      globalCompleted.forEach((s) => {
        const start = new Date(s.created_at).getTime()
        const end = new Date(s.actual_completion!).getTime()
        globalDays += Math.max(0, (end - start) / (1000 * 60 * 60 * 24))
      })
      const avgCompletionDays = globalCompleted.length > 0 ? Math.round(globalDays / globalCompleted.length) : 0

      // Find staff highlights
      let mostCompletedStaff = 'N/A'
      let maxCompleted = 0
      let fastestStaff = 'N/A'
      let minAvgDays = 999
      let mostActiveStaff = 'N/A'
      let maxActions = 0

      staffPerformanceData.forEach((s) => {
        if (s.completed > maxCompleted) {
          maxCompleted = s.completed
          mostCompletedStaff = s.full_name
        }
        if (s.completed > 0 && s.avg_days < minAvgDays) {
          minAvgDays = s.avg_days
          fastestStaff = s.full_name
        }
        if (s.total_actions > maxActions) {
          maxActions = s.total_actions
          mostActiveStaff = s.full_name
        }
      })

      return {
        metrics: {
          totalRevenue,
          totalServices,
          completedCases,
          avgCompletion: avgCompletionDays > 0 ? `${avgCompletionDays} Days` : 'N/A',
        },
        revenueChartData,
        servicesChartData,
        staffPerformanceData,
        highlights: {
          mostCompletedStaff,
          maxCompleted,
          fastestStaff,
          fastestDays: minAvgDays !== 999 ? `${minAvgDays}d` : 'N/A',
          mostActiveStaff,
          maxActions,
        },
      }
    },
  })
}

export default function Reports() {
  const [activeTab, setActiveTab] = useState<'overview' | 'revenue' | 'services' | 'staff'>('overview')
  const [dateRange, setDateRange] = useState('this_year')
  const reportRef = useRef<HTMLDivElement>(null)

  const { data, isLoading } = useReportsData(dateRange)

  const handleExportPDF = async () => {
    if (!reportRef.current) return
    const canvas = await html2canvas(reportRef.current, { scale: 2 })
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF('p', 'mm', 'a4')
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
    pdf.save(`TitleTrack_Report_${new Date().toISOString().split('T')[0]}.pdf`)
  }

  const handleExportCSV = () => {
    if (!data?.revenueChartData) return
    const headers = 'Month,Revenue\n'
    const rows = data.revenueChartData.map(d => `${d.month},${d.revenue}`).join('\n')
    const csvContent = "data:text/csv;charset=utf-8," + headers + rows
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", "TitleTrack_Revenue.csv")
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse pb-10">
        <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded-2xl"></div>
          <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded-2xl"></div>
          <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded-2xl"></div>
          <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded-2xl"></div>
        </div>
        <div className="h-[400px] bg-gray-200 dark:bg-gray-700 rounded-2xl mt-8"></div>
      </div>
    )
  }

  const metrics = data?.metrics || { totalRevenue: 0, totalServices: 0, completedCases: 0, avgCompletion: 'N/A' }
  const highlights = data?.highlights || { mostCompletedStaff: 'N/A', maxCompleted: 0, fastestStaff: 'N/A', fastestDays: 'N/A', mostActiveStaff: 'N/A', maxActions: 0 }
  const revenueChartData = data?.revenueChartData || []
  const servicesChartData = data?.servicesChartData || []
  const staffPerformanceData = data?.staffPerformanceData || []

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Analytics & Reports</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Comprehensive overview of firm performance.</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleExportCSV}
            className="flex items-center px-4 py-2 bg-white dark:bg-dark-surface border border-gray-200 dark:border-dark-border rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors shadow-sm"
          >
            <FileText className="w-4 h-4 mr-2" /> Export CSV
          </button>
          <button 
            onClick={handleExportPDF}
            className="flex items-center px-4 py-2 bg-primary hover:bg-primary-dark text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
          >
            <Download className="w-4 h-4 mr-2" /> Export PDF
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass-card-light dark:glass-card-dark p-2 bg-white/70 dark:bg-dark-surface/75 border border-gray-100 dark:border-dark-border rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex space-x-1 bg-gray-100/50 dark:bg-[#1A1A1A] p-1 rounded-xl w-full md:w-auto overflow-x-auto custom-scrollbar">
          {['overview', 'revenue', 'services', 'staff'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-4 py-2 text-sm font-medium rounded-lg capitalize whitespace-nowrap transition-colors ${
                activeTab === tab 
                  ? 'bg-white dark:bg-dark-surface text-gray-900 dark:text-white shadow-sm' 
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              {tab.replace('_', ' ')}
            </button>
          ))}
        </div>
        
        <select 
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value)}
          className="px-4 py-2 bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-dark-border rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 outline-none w-full md:w-auto"
        >
          <option value="this_week">This Week</option>
          <option value="this_month">This Month</option>
          <option value="this_year">This Year</option>
          <option value="all_time">All Time</option>
        </select>
      </div>

      {/* Printable Report Area */}
      <div ref={reportRef} className="space-y-6 bg-transparent">
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Revenue', value: `₱${metrics.totalRevenue.toLocaleString()}`, icon: TrendingUp, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
            { label: 'Total Services', value: metrics.totalServices.toString(), icon: FolderOpen, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
            { label: 'Completed Cases', value: metrics.completedCases.toString(), icon: CheckCircle2, color: 'text-primary', bg: 'bg-primary/10' },
            { label: 'Avg. Completion', value: metrics.avgCompletion, icon: Clock, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
          ].map((stat, i) => (
            <div key={i} className="bg-white dark:bg-dark-surface p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border flex items-center">
              <div className={`p-3 rounded-xl mr-4 ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{stat.label}</p>
                <h4 className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</h4>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Layout (Only show if not staff tab) */}
        {activeTab !== 'staff' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Chart */}
            <div className="bg-white dark:bg-dark-surface p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border">
              <h3 className="font-bold text-gray-900 dark:text-white mb-6">Revenue Overview</h3>
              <div className="h-72">
                {revenueChartData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-gray-500">No revenue data available</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={revenueChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#33333333" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#888' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#888' }} tickFormatter={(val) => `₱${val/1000}k`} />
                      <Tooltip cursor={{ fill: 'rgba(200, 16, 46, 0.05)' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                      <Bar dataKey="revenue" fill="#C8102E" radius={[4, 4, 0, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Services Pie Chart */}
            <div className="bg-white dark:bg-dark-surface p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border flex flex-col">
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">Services Breakdown</h3>
              <div className="flex-1 min-h-[280px]">
                {servicesChartData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-gray-500">No service breakdown data available</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={servicesChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={80}
                        outerRadius={110}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {servicesChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="transparent" />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Staff Performance Tab */}
        {activeTab === 'staff' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white dark:bg-dark-surface p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border border-l-4 border-l-primary flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Most Completed</p>
                  <h4 className="text-lg font-bold text-gray-900 dark:text-white">{highlights.mostCompletedStaff}</h4>
                </div>
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold">{highlights.maxCompleted}</div>
              </div>
              <div className="bg-white dark:bg-dark-surface p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border border-l-4 border-l-green-500 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Fastest Completion</p>
                  <h4 className="text-lg font-bold text-gray-900 dark:text-white">{highlights.fastestStaff}</h4>
                </div>
                <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-bold text-xs">{highlights.fastestDays}</div>
              </div>
              <div className="bg-white dark:bg-dark-surface p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border border-l-4 border-l-blue-500 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Most Active</p>
                  <h4 className="text-lg font-bold text-gray-900 dark:text-white">{highlights.mostActiveStaff}</h4>
                </div>
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-xs">{highlights.maxActions}</div>
              </div>
            </div>

            <StaffPerformanceChart data={staffPerformanceData} />
            
            <StaffPerformanceTable data={staffPerformanceData} />
          </div>
        )}

      </div>
    </div>
  )
}
