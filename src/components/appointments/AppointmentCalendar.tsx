import React, { useState } from 'react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, isToday } from 'date-fns'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react'
import { Appointment } from '../../hooks/useAppointments'

interface AppointmentCalendarProps {
  appointments: Appointment[]
  onSelectAppointment: (appointment: Appointment) => void
  onDateClick: (date: Date) => void
}

export default function AppointmentCalendar({ appointments, onSelectAppointment, onDateClick }: AppointmentCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(monthStart)
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd })

  // Fill empty days at start of month to align with weekday columns
  const startDayOfWeek = monthStart.getDay() // 0 = Sunday
  const emptyDaysStart = Array.from({ length: startDayOfWeek }, (_, i) => i)

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1))
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1))
  const goToToday = () => setCurrentDate(new Date())

  const getAppointmentsForDay = (date: Date) => {
    return appointments.filter(a => isSameDay(new Date(a.appointment_date), date))
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-900/50'
      case 'rescheduled': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-900/50'
      case 'cancelled': return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400 border-gray-200 dark:border-gray-700'
      default: return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-900/50' // scheduled
    }
  }

  return (
    <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden">
      
      {/* Calendar Header */}
      <div className="px-6 py-4 flex items-center justify-between border-b border-gray-100 dark:border-dark-border bg-gray-50/50 dark:bg-[#1A1A1A]">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white capitalize">
          {format(currentDate, 'MMMM yyyy')}
        </h3>
        <div className="flex items-center space-x-2">
          <button 
            onClick={goToToday}
            className="px-3 py-1.5 text-xs font-semibold text-gray-600 dark:text-gray-300 bg-white dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 transition-colors mr-2"
          >
            Today
          </button>
          <button onClick={prevMonth} className="p-1.5 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-white/10 rounded-lg transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button onClick={nextMonth} className="p-1.5 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-white/10 rounded-lg transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Weekday Names */}
      <div className="grid grid-cols-7 border-b border-gray-100 dark:border-dark-border bg-gray-50 dark:bg-[#1A1A1A]/50">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="px-2 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 bg-gray-200 dark:bg-dark-border gap-px">
        {emptyDaysStart.map(i => (
          <div key={`empty-${i}`} className="bg-white dark:bg-dark-surface min-h-[120px] opacity-50" />
        ))}
        
        {daysInMonth.map(date => {
          const dayAppointments = getAppointmentsForDay(date)
          const isCurrentDay = isToday(date)
          
          return (
            <div 
              key={date.toString()} 
              onClick={() => onDateClick(date)}
              className={`bg-white dark:bg-dark-surface min-h-[120px] p-2 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors cursor-pointer group flex flex-col`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`text-xs font-semibold w-7 h-7 flex items-center justify-center rounded-full ${
                  isCurrentDay ? 'bg-primary text-white shadow-sm' : 'text-gray-700 dark:text-gray-300'
                }`}>
                  {format(date, 'd')}
                </span>
                <button className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-primary transition-all">
                  <CalendarIcon className="w-3 h-3" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-1 custom-scrollbar">
                {dayAppointments.slice(0, 3).map(apt => (
                  <div
                    key={apt.id}
                    onClick={(e) => {
                      e.stopPropagation()
                      onSelectAppointment(apt)
                    }}
                    className={`text-[10px] px-1.5 py-1 rounded truncate border ${getStatusColor(apt.status)} cursor-pointer font-medium hover:brightness-95 transition-all`}
                    title={`${apt.title} - ${apt.client_name}`}
                  >
                    {format(new Date(apt.appointment_date), 'HH:mm')} {apt.title}
                  </div>
                ))}
                {dayAppointments.length > 3 && (
                  <div className="text-[10px] text-gray-500 font-medium px-1">
                    +{dayAppointments.length - 3} more
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
