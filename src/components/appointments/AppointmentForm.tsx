import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Calendar, Clock, MapPin, User, FileText, AlignLeft } from 'lucide-react'
import { Appointment } from '../../hooks/useAppointments'

interface AppointmentFormProps {
  initialData?: Appointment | null
  onClose: () => void
  onSubmit: (data: Partial<Appointment>) => void
}

export default function AppointmentForm({ initialData, onClose, onSubmit }: AppointmentFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    client_name: '',
    date: '',
    time: '',
    duration_minutes: 60,
    location: 'Main Office',
    description: '',
    internal_notes: '',
  })

  useEffect(() => {
    if (initialData) {
      const d = new Date(initialData.appointment_date)
      setFormData({
        title: initialData.title,
        client_name: initialData.client_name,
        date: d.toISOString().split('T')[0],
        time: d.toTimeString().slice(0, 5),
        duration_minutes: initialData.duration_minutes,
        location: initialData.location,
        description: initialData.description,
        internal_notes: initialData.internal_notes || '',
      })
    } else {
      // Default to tomorrow 9 AM
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      setFormData(prev => ({
        ...prev,
        date: tomorrow.toISOString().split('T')[0],
        time: '09:00'
      }))
    }
  }, [initialData])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Combine date and time
    const dateTime = new Date(`${formData.date}T${formData.time}`).toISOString()
    
    onSubmit({
      title: formData.title,
      client_name: formData.client_name || 'Walk-in Client',
      appointment_date: dateTime,
      duration_minutes: formData.duration_minutes,
      location: formData.location,
      description: formData.description,
      internal_notes: formData.internal_notes,
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-2xl bg-white dark:bg-dark-surface rounded-2xl shadow-elevated overflow-hidden border border-gray-100 dark:border-dark-border flex flex-col max-h-[90vh]"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-dark-border bg-gray-50/50 dark:bg-[#1A1A1A] shrink-0">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-primary" />
            {initialData ? 'Edit Appointment' : 'New Appointment'}
          </h2>
          <button onClick={onClose} className="p-2 text-gray-400 hover:bg-gray-200 dark:hover:bg-white/10 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 custom-scrollbar">
          <form id="appointment-form" onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
                  <FileText className="w-4 h-4 mr-1.5 text-gray-400" /> Title <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  required
                  type="text"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Document Signing"
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:ring-2 focus:ring-primary/30 outline-none text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
                  <User className="w-4 h-4 mr-1.5 text-gray-400" /> Client Name <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  required
                  type="text"
                  value={formData.client_name}
                  onChange={e => setFormData({ ...formData, client_name: e.target.value })}
                  placeholder="Search or type name..."
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:ring-2 focus:ring-primary/30 outline-none text-gray-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
                  <Calendar className="w-4 h-4 mr-1.5 text-gray-400" /> Date <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  required
                  type="date"
                  value={formData.date}
                  onChange={e => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:ring-2 focus:ring-primary/30 outline-none text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
                  <Clock className="w-4 h-4 mr-1.5 text-gray-400" /> Time <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  required
                  type="time"
                  value={formData.time}
                  onChange={e => setFormData({ ...formData, time: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:ring-2 focus:ring-primary/30 outline-none text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Duration</label>
                <select
                  value={formData.duration_minutes}
                  onChange={e => setFormData({ ...formData, duration_minutes: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:ring-2 focus:ring-primary/30 outline-none text-gray-900 dark:text-white"
                >
                  <option value={15}>15 Minutes</option>
                  <option value={30}>30 Minutes</option>
                  <option value={60}>1 Hour</option>
                  <option value={90}>1.5 Hours</option>
                  <option value={120}>2 Hours</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
                <MapPin className="w-4 h-4 mr-1.5 text-gray-400" /> Location
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={e => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:ring-2 focus:ring-primary/30 outline-none text-gray-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
                <AlignLeft className="w-4 h-4 mr-1.5 text-gray-400" /> Description / Agenda
              </label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                placeholder="What is this appointment about?"
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:ring-2 focus:ring-primary/30 outline-none text-gray-900 dark:text-white resize-none"
              />
            </div>
            
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-900/30 rounded-xl">
              <label className="block text-sm font-medium text-yellow-800 dark:text-yellow-500 mb-1">Internal Notes (Not visible to client)</label>
              <textarea
                rows={2}
                value={formData.internal_notes}
                onChange={e => setFormData({ ...formData, internal_notes: e.target.value })}
                placeholder="Private notes for staff..."
                className="w-full px-3 py-2 bg-white/50 dark:bg-[#1A1A1A]/50 border border-yellow-200 dark:border-yellow-900/50 rounded-lg text-sm focus:ring-2 focus:ring-yellow-500/30 outline-none text-gray-900 dark:text-white resize-none"
              />
            </div>
          </form>
        </div>

        <div className="p-4 border-t border-gray-100 dark:border-dark-border bg-gray-50 dark:bg-[#111] flex justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="appointment-form"
            className="px-6 py-2.5 bg-primary hover:bg-primary-dark text-white text-sm font-semibold rounded-xl shadow-sm transition-all flex items-center"
          >
            {initialData ? 'Save Changes' : 'Schedule Appointment'}
          </button>
        </div>
      </motion.div>
    </div>
  )
}
