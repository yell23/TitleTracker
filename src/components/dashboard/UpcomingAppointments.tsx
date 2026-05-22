import React from 'react'
import { Appointment } from '../../lib/supabase'
import { Calendar, Clock, MapPin } from 'lucide-react'

interface UpcomingAppointmentsProps {
  appointments: Appointment[]
  isLoading: boolean
}

export default function UpcomingAppointments({ appointments, isLoading }: UpcomingAppointmentsProps) {
  if (isLoading) {
    return <div className="p-6 bg-white dark:bg-dark-surface rounded-2xl animate-pulse h-64"></div>
  }

  return (
    <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden h-full">
      <div className="px-6 py-4 border-b border-gray-100 dark:border-dark-border flex justify-between items-center">
        <h3 className="font-semibold text-gray-900 dark:text-white">Upcoming Appointments</h3>
        <button className="text-sm text-primary font-medium hover:text-primary-dark">View calendar</button>
      </div>
      
      <div className="p-0">
        <ul className="divide-y divide-gray-100 dark:divide-dark-border">
          {appointments.length === 0 ? (
            <li className="p-6 text-center text-gray-500 dark:text-gray-400 text-sm">
              No upcoming appointments.
            </li>
          ) : (
            appointments.map((appointment) => {
              const date = new Date(appointment.appointment_date)
              return (
                <li key={appointment.id} className="p-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0 flex flex-col items-center justify-center w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                      <span className="text-xs font-semibold uppercase">{date.toLocaleString('default', { month: 'short' })}</span>
                      <span className="text-lg font-bold leading-none">{date.getDate()}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                        {appointment.title}
                      </p>
                      <div className="mt-1 flex items-center text-xs text-gray-500 dark:text-gray-400 space-x-3">
                        <div className="flex items-center">
                          <Clock className="w-3.5 h-3.5 mr-1" />
                          {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        {appointment.location && (
                          <div className="flex items-center truncate">
                            <MapPin className="w-3.5 h-3.5 mr-1" />
                            <span className="truncate">{appointment.location}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              )
            })
          )}
        </ul>
      </div>
    </div>
  )
}
