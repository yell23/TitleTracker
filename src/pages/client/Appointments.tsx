import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Calendar, Clock, MapPin, User, Download, ChevronDown, ChevronUp } from 'lucide-react'
import { useAppointments } from '../../hooks/useAppointments'
import { useAuthStore } from '../../store/authStore'
import SkeletonTable from '../../components/ui/SkeletonTable'

export default function Appointments() {
  const { user } = useAuthStore()
  const { appointments, isLoading } = useAppointments({ client_id: user?.id })
  const [showPast, setShowPast] = useState(false)

  const upcoming = appointments.filter(a => a.status === 'scheduled')
  const past = appointments.filter(a => a.status !== 'scheduled')

  const downloadICS = (apt: any) => {
    const startDate = new Date(apt.appointment_date)
    const endDate = new Date(startDate.getTime() + (apt.duration_minutes || 60) * 60000)
    
    // Format to YYYYMMDDTHHMMSSZ
    const formatDate = (date: Date) => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
    
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `DTSTART:${formatDate(startDate)}`,
      `DTEND:${formatDate(endDate)}`,
      `SUMMARY:${apt.title} - TitleTrack`,
      `DESCRIPTION:Service: ${apt.service_title || 'N/A'}\\nStaff: ${apt.assigned_staff_name || 'N/A'}`,
      `LOCATION:${apt.location || 'N/A'}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\n')

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' })
    const link = document.createElement('a')
    link.href = window.URL.createObjectURL(blob)
    link.download = `${apt.title.replace(/\s+/g, '_')}.ics`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6 pb-10">
        <SkeletonTable rows={3} columns={1} />
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in pb-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">My Appointments</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">View your scheduled meetings and past appointments.</p>
      </div>

      {/* Upcoming Appointments */}
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-8 mb-4">Upcoming Meetings</h2>
      
      {upcoming.length === 0 ? (
        <div className="bg-white dark:bg-dark-surface rounded-2xl p-8 text-center border border-gray-100 dark:border-dark-border shadow-sm">
          <Calendar className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400 font-medium">You have no upcoming appointments.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {upcoming.map((apt) => {
            const date = new Date(apt.appointment_date)
            return (
              <div key={apt.id} className="bg-white dark:bg-dark-surface rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-dark-border flex flex-col justify-between">
                <div className="flex items-start mb-4">
                  <div className="flex-shrink-0 flex flex-col items-center justify-center w-14 h-14 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                    <span className="text-xs font-bold uppercase tracking-wider">{date.toLocaleString('default', { month: 'short' })}</span>
                    <span className="text-xl font-extrabold leading-none">{date.getDate()}</span>
                  </div>
                  <div className="ml-4 flex-1">
                    <h3 className="font-bold text-gray-900 dark:text-white text-lg">{apt.title}</h3>
                    <p className="text-xs font-medium text-primary bg-primary/10 inline-block px-2 py-0.5 rounded-full mt-1 mb-2">
                      {apt.service_title || 'General'}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                    <Clock className="w-4 h-4 mr-2 text-gray-400" />
                    <span>{date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({apt.duration_minutes} mins)</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                    <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                    <span>{apt.location || 'N/A'}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                    <User className="w-4 h-4 mr-2 text-gray-400" />
                    <span>{apt.assigned_staff_name || 'TBA'}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 dark:border-dark-border">
                  <button
                    onClick={() => downloadICS(apt)}
                    className="w-full flex justify-center items-center py-2 bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 text-gray-700 dark:text-gray-200 text-sm font-semibold rounded-xl transition-colors border border-gray-200 dark:border-dark-border"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Add to Calendar
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Past Appointments */}
      {past.length > 0 && (
        <div className="mt-8">
          <button 
            onClick={() => setShowPast(!showPast)}
            className="flex items-center justify-between w-full py-3 px-4 bg-white dark:bg-dark-surface border border-gray-100 dark:border-dark-border rounded-xl shadow-sm font-semibold text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
          >
            <span>Past Appointments ({past.length})</span>
            {showPast ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
          </button>

          <AnimatePresence>
            {showPast && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden mt-2"
              >
                <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden">
                  <ul className="divide-y divide-gray-100 dark:divide-dark-border">
                    {past.map(apt => (
                      <li key={apt.id} className="p-4 sm:px-6 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 dark:text-white">{apt.title}</h4>
                            <div className="flex flex-col sm:flex-row sm:items-center mt-1 text-sm text-gray-500 dark:text-gray-400 sm:space-x-4">
                              <span>{new Date(apt.appointment_date).toLocaleDateString()}</span>
                              <span className="hidden sm:inline">•</span>
                              <span>{apt.service_title || 'General'}</span>
                            </div>
                          </div>
                          <div>
                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full 
                              \${apt.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'}`}>
                              {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
