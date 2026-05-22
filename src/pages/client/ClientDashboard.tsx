import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { MapPin, FileText, MessageSquare, Calendar, ArrowRight, Clock, CheckCircle2 } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useServices } from '../../hooks/useServices'
import { useAppointments } from '../../hooks/useAppointments'
import SkeletonTable from '../../components/ui/SkeletonTable'

export default function ClientDashboard() {
  const { profile, user } = useAuthStore()

  // Fetch real client services
  const { data: services, isLoading } = useServices({
    client_id: user?.id,
    is_archived: false
  })

  // Fetch live upcoming appointments
  const { appointments, isLoading: isLoadingAppointments } = useAppointments({ client_id: user?.id })
  const upcomingAppointments = appointments.filter(a => a.status === 'scheduled').slice(0, 3)

  // Format services with calculated progress and stages
  const activeServices = services?.map(s => {
    const totalStages = s.stages?.length || 0
    const completedStages = s.stages?.filter(stg => stg.status === 'completed').length || 0
    const progress = totalStages > 0 ? Math.round((completedStages / totalStages) * 100) : 0
    const currentStage = s.stages?.find(stg => stg.status === 'active')?.stage_name || 
                        s.stages?.find(stg => stg.status === 'pending')?.stage_name || 
                        'Pending Review'

    return {
      ...s,
      progress,
      current_stage: currentStage
    }
  }) || []

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
          Welcome back, {profile?.full_name?.split(' ')[0] || 'Client'}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">
          Here is the current status of your legal services.
        </p>
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Track Service', icon: MapPin, path: '/client/track', color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' },
          { label: 'My Documents', icon: FileText, path: '/client/documents', color: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400' },
          { label: 'Message Staff', icon: MessageSquare, path: '/client/track', color: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400' },
          { label: 'Appointments', icon: Calendar, path: '/client/appointments', color: 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400' },
        ].map((action, idx) => (
          <Link
            key={idx}
            to={action.path}
            className="flex flex-col items-center justify-center p-6 bg-white dark:bg-dark-surface rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border hover:shadow-md hover:border-primary/30 transition-all group"
          >
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-transform group-hover:scale-110 ${action.color}`}>
              <action.icon className="w-6 h-6" />
            </div>
            <span className="text-sm font-medium text-gray-900 dark:text-white text-center">
              {action.label}
            </span>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content (Active Services) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Active Services</h2>
            <Link to="/client/track" className="text-sm text-primary font-medium hover:underline flex items-center">
              View all <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          <div className="space-y-4">
            {isLoading ? (
              <div className="bg-white dark:bg-dark-surface rounded-2xl p-6 border border-gray-100 dark:border-dark-border">
                <SkeletonTable rows={2} />
              </div>
            ) : activeServices.length === 0 ? (
              <div className="p-8 text-center bg-white dark:bg-dark-surface rounded-2xl border border-gray-100 dark:border-dark-border">
                <p className="text-gray-500 dark:text-gray-400">You don't have any active services right now.</p>
              </div>
            ) : (
              activeServices.map((service, idx) => (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-white dark:bg-dark-surface rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-dark-border"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between mb-6">
                    <div>
                      <div className="flex items-center space-x-3 mb-2">
                        <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full font-mono">
                          {service.tracking_number}
                        </span>
                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          {service.service_type.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                        {service.title}
                      </h3>
                    </div>
                    
                    {service.estimated_completion && (
                      <div className="mt-4 md:mt-0 text-left md:text-right">
                        <p className="text-sm text-gray-500 dark:text-gray-400">Est. Completion</p>
                        <p className="font-semibold text-gray-900 dark:text-white flex items-center md:justify-end mt-1">
                          <Calendar className="w-4 h-4 mr-1.5 text-primary" />
                          {new Date(service.estimated_completion).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex justify-between items-end mb-2">
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Current Stage</p>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white flex items-center">
                          <Clock className="w-4 h-4 mr-1.5 text-blue-500" />
                          {service.current_stage}
                        </p>
                      </div>
                      <span className="text-2xl font-bold text-primary">{service.progress}%</span>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="w-full bg-gray-100 dark:bg-dark-border rounded-full h-2.5 overflow-hidden">
                      <motion.div 
                        className="bg-primary h-2.5 rounded-full" 
                        initial={{ width: 0 }}
                        animate={{ width: `${service.progress}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                      />
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t border-gray-100 dark:border-dark-border flex gap-3">
                    <Link 
                      to={`/client/track?id=${service.id}`}
                      className="flex-1 flex justify-center items-center py-2.5 bg-primary hover:bg-primary-dark text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
                    >
                      Track Details
                    </Link>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* Sidebar (Appointments & Notifications) */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-dark-border">
              <h2 className="font-bold text-gray-900 dark:text-white">Upcoming Appointments</h2>
            </div>
            <div className="p-0">
              {isLoadingAppointments ? (
                <div className="p-6">
                  <div className="animate-pulse flex space-x-4">
                    <div className="rounded-xl bg-gray-200 dark:bg-gray-700 h-12 w-12"></div>
                    <div className="flex-1 space-y-2 py-1">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                    </div>
                  </div>
                </div>
              ) : upcomingAppointments.length === 0 ? (
                <p className="p-6 text-center text-sm text-gray-500 dark:text-gray-400">No upcoming appointments.</p>
              ) : (
                <ul className="divide-y divide-gray-100 dark:divide-dark-border">
                  {upcomingAppointments.map((apt) => {
                    const date = new Date(apt.appointment_date)
                    return (
                      <li key={apt.id} className="p-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                        <div className="flex items-start">
                          <div className="flex-shrink-0 flex flex-col items-center justify-center w-12 h-12 rounded-xl bg-orange-50 dark:bg-orange-900/20 border border-orange-100 dark:border-orange-900/50 text-orange-600 dark:text-orange-400">
                            <span className="text-[10px] font-bold uppercase">{date.toLocaleString('default', { month: 'short' })}</span>
                            <span className="text-lg font-bold leading-none">{date.getDate()}</span>
                          </div>
                          <div className="ml-4 flex-1">
                            <p className="text-sm font-semibold text-gray-900 dark:text-white">{apt.title}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center">
                              <Clock className="w-3.5 h-3.5 mr-1" />
                              {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center">
                              <MapPin className="w-3.5 h-3.5 mr-1" />
                              {apt.location || 'N/A'}
                            </p>
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Recent Notifications Widget */}
          <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-dark-border">
              <h2 className="font-bold text-gray-900 dark:text-white">Recent Updates</h2>
            </div>
            <div className="p-4">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 mt-0.5">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Registry of Deeds stage started</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">2 hours ago</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
