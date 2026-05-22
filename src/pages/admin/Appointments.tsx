import React, { useState } from 'react'
import { Plus, Search, Calendar, List, Filter } from 'lucide-react'
import { AnimatePresence } from 'framer-motion'
import AppointmentCalendar from '../../components/appointments/AppointmentCalendar'
import AppointmentForm from '../../components/appointments/AppointmentForm'
import AppointmentDetail from '../../components/appointments/AppointmentDetail'
import { useAppointments, Appointment } from '../../hooks/useAppointments'

export default function Appointments() {
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const { appointments, createAppointment, updateAppointment, rescheduleAppointment, cancelAppointment } = useAppointments()

  const handleCreateOrUpdate = (data: Partial<Appointment>) => {
    if (editingAppointment) {
      updateAppointment(editingAppointment.id, data)
      setEditingAppointment(null)
    } else {
      createAppointment(data)
    }
  }

  const handleDateClick = (date: Date) => {
    // Open form with pre-selected date
    setIsFormOpen(true)
    // Could pass initial date down to form here
  }

  const filteredAppointments = appointments.filter(a => 
    a.client_name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    a.title?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Appointments</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage client meetings, signings, and hearings.</p>
        </div>
        <button 
          onClick={() => { setEditingAppointment(null); setIsFormOpen(true); }}
          className="flex items-center justify-center px-4 py-2.5 bg-primary hover:bg-primary-dark text-white text-sm font-semibold rounded-xl shadow-sm transition-all"
        >
          <Plus className="w-5 h-5 mr-1.5" /> New Appointment
        </button>
      </div>

      {/* Filter Bar */}
      <div className="glass-card-light dark:glass-card-dark p-3 bg-white/70 dark:bg-dark-surface/75 border border-gray-100 dark:border-dark-border rounded-2xl flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="flex space-x-1 bg-gray-100/50 dark:bg-[#1A1A1A] p-1 rounded-xl w-full md:w-auto">
          <button
            onClick={() => setViewMode('calendar')}
            className={`flex-1 md:flex-none flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
              viewMode === 'calendar' ? 'bg-white dark:bg-dark-surface text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
            }`}
          >
            <Calendar className="w-4 h-4 mr-2" /> Calendar
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`flex-1 md:flex-none flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
              viewMode === 'list' ? 'bg-white dark:bg-dark-surface text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
            }`}
          >
            <List className="w-4 h-4 mr-2" /> List
          </button>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search client or title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:ring-2 focus:ring-primary/30 outline-none text-gray-900 dark:text-white"
            />
          </div>
          <button className="p-2 border border-gray-200 dark:border-dark-border rounded-xl text-gray-500 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
            <Filter className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      {viewMode === 'calendar' ? (
        <AppointmentCalendar 
          appointments={filteredAppointments} 
          onSelectAppointment={setSelectedAppointment}
          onDateClick={handleDateClick}
        />
      ) : (
        <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 dark:bg-[#1A1A1A] text-xs font-medium text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-dark-border">
                <th className="px-6 py-4">Date & Time</th>
                <th className="px-6 py-4">Client</th>
                <th className="px-6 py-4">Title</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-border text-sm">
              {filteredAppointments.map(apt => (
                <tr key={apt.id} className="hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                    {new Date(apt.appointment_date).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="px-6 py-4 text-gray-700 dark:text-gray-300">{apt.client_name}</td>
                  <td className="px-6 py-4 text-gray-700 dark:text-gray-300">{apt.title}</td>
                  <td className="px-6 py-4">
                    <span className="capitalize px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded-md text-xs font-semibold">
                      {apt.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => setSelectedAppointment(apt)}
                      className="text-primary hover:text-primary-dark font-medium text-sm"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
              {filteredAppointments.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">No appointments found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modals & Overlays */}
      <AnimatePresence>
        {isFormOpen && (
          <AppointmentForm 
            initialData={editingAppointment}
            onClose={() => { setIsFormOpen(false); setEditingAppointment(null); }}
            onSubmit={handleCreateOrUpdate}
          />
        )}
        
        {selectedAppointment && (
          <AppointmentDetail
            appointment={selectedAppointment}
            onClose={() => setSelectedAppointment(null)}
            onEdit={() => { setEditingAppointment(selectedAppointment); setSelectedAppointment(null); setIsFormOpen(true); }}
            onReschedule={rescheduleAppointment}
            onCancel={cancelAppointment}
          />
        )}
      </AnimatePresence>

    </div>
  )
}
