import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Calendar, Clock, MapPin, User, FileText, Edit, Ban, RefreshCw, CheckCircle, Bell } from 'lucide-react'
import { Appointment } from '../../hooks/useAppointments'

interface AppointmentDetailProps {
  appointment: Appointment
  onClose: () => void
  onEdit: () => void
  onReschedule: (id: string, newDate: string) => void
  onCancel: (id: string, reason: string) => void
}

export default function AppointmentDetail({ appointment, onClose, onEdit, onReschedule, onCancel }: AppointmentDetailProps) {
  const [isRescheduling, setIsRescheduling] = useState(false)
  const [isCancelling, setIsCancelling] = useState(false)
  const [newDate, setNewDate] = useState('')
  const [newTime, setNewTime] = useState('')
  const [cancelReason, setCancelReason] = useState('')

  const d = new Date(appointment.appointment_date)
  const dateStr = d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
  const timeStr = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed': return <span className="px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 rounded-full text-xs font-semibold">Completed</span>
      case 'rescheduled': return <span className="px-3 py-1 bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 rounded-full text-xs font-semibold">Rescheduled</span>
      case 'cancelled': return <span className="px-3 py-1 bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400 rounded-full text-xs font-semibold">Cancelled</span>
      default: return <span className="px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 rounded-full text-xs font-semibold">Scheduled</span>
    }
  }

  const handleRescheduleSubmit = () => {
    if (!newDate || !newTime) return
    const dateTime = new Date(`${newDate}T${newTime}`).toISOString()
    onReschedule(appointment.id, dateTime)
    setIsRescheduling(false)
  }

  const handleCancelSubmit = () => {
    if (cancelReason.length < 10) return
    onCancel(appointment.id, cancelReason)
    setIsCancelling(false)
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
      />
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed inset-y-0 right-0 w-full max-w-md bg-white dark:bg-dark-surface shadow-2xl z-[101] flex flex-col border-l border-gray-100 dark:border-dark-border"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-dark-border shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
              <Calendar className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white leading-tight">Appointment Details</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">ID: {appointment.id}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          
          <div className="flex items-center justify-between">
            {getStatusBadge(appointment.status)}
            <button className="text-primary hover:text-primary-dark text-xs font-semibold flex items-center transition-colors">
              <Bell className="w-3.5 h-3.5 mr-1" /> Send Reminder
            </button>
          </div>

          <div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{appointment.title}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
              <User className="w-4 h-4 mr-2" /> {appointment.client_name}
            </p>
          </div>

          <div className="bg-gray-50 dark:bg-[#1A1A1A] rounded-xl p-4 space-y-4 border border-gray-100 dark:border-dark-border">
            <div className="flex items-start">
              <Calendar className="w-5 h-5 text-gray-400 mr-3 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">{dateStr}</p>
                <p className="text-xs text-gray-500">{timeStr} ({appointment.duration_minutes} mins)</p>
              </div>
            </div>
            <div className="flex items-start">
              <MapPin className="w-5 h-5 text-gray-400 mr-3 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">Location</p>
                <p className="text-xs text-gray-500">{appointment.location}</p>
              </div>
            </div>
            {appointment.assigned_staff_name && (
              <div className="flex items-start">
                <User className="w-5 h-5 text-gray-400 mr-3 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">Assigned To</p>
                  <p className="text-xs text-gray-500">{appointment.assigned_staff_name}</p>
                </div>
              </div>
            )}
          </div>

          {appointment.description && (
            <div>
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2 flex items-center">
                <FileText className="w-4 h-4 mr-2 text-gray-400" /> Description / Agenda
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed bg-gray-50 dark:bg-[#1A1A1A] p-4 rounded-xl border border-gray-100 dark:border-dark-border">
                {appointment.description}
              </p>
            </div>
          )}

          {appointment.internal_notes && (
            <div className="bg-yellow-50 dark:bg-yellow-900/10 p-4 rounded-xl border border-yellow-200 dark:border-yellow-900/30">
              <h4 className="text-sm font-semibold text-yellow-800 dark:text-yellow-500 mb-2">Internal Notes</h4>
              <p className="text-sm text-yellow-700 dark:text-yellow-600/80">{appointment.internal_notes}</p>
            </div>
          )}

          {/* Action Modals inline */}
          <AnimatePresence>
            {isRescheduling && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="pt-4 border-t border-gray-100 dark:border-dark-border mt-4">
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Reschedule Appointment</h4>
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <input type="date" value={newDate} onChange={e => setNewDate(e.target.value)} className="w-full px-3 py-2 bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-dark-border rounded-lg text-sm outline-none" />
                    <input type="time" value={newTime} onChange={e => setNewTime(e.target.value)} className="w-full px-3 py-2 bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-dark-border rounded-lg text-sm outline-none" />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button onClick={() => setIsRescheduling(false)} className="px-3 py-1.5 text-xs font-medium text-gray-500">Cancel</button>
                    <button onClick={handleRescheduleSubmit} disabled={!newDate || !newTime} className="px-3 py-1.5 bg-primary text-white text-xs font-semibold rounded-lg disabled:opacity-50">Confirm</button>
                  </div>
                </div>
              </motion.div>
            )}

            {isCancelling && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="pt-4 border-t border-gray-100 dark:border-dark-border mt-4">
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Cancel Appointment</h4>
                  <textarea 
                    value={cancelReason} 
                    onChange={e => setCancelReason(e.target.value)} 
                    placeholder="Reason for cancellation (required)..." 
                    rows={2} 
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-[#1A1A1A] border border-red-200 dark:border-red-900/50 rounded-lg text-sm outline-none mb-3 resize-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button onClick={() => setIsCancelling(false)} className="px-3 py-1.5 text-xs font-medium text-gray-500">Back</button>
                    <button onClick={handleCancelSubmit} disabled={cancelReason.length < 10} className="px-3 py-1.5 bg-red-500 text-white text-xs font-semibold rounded-lg disabled:opacity-50">Confirm Cancellation</button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Action Buttons */}
        {appointment.status === 'scheduled' && !isRescheduling && !isCancelling && (
          <div className="p-4 border-t border-gray-100 dark:border-dark-border bg-gray-50 dark:bg-[#111] grid grid-cols-2 gap-2 shrink-0">
            <button onClick={onEdit} className="flex items-center justify-center py-2.5 px-4 bg-white dark:bg-dark-surface border border-gray-200 dark:border-dark-border rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 transition-colors">
              <Edit className="w-4 h-4 mr-2" /> Edit
            </button>
            <button onClick={() => setIsRescheduling(true)} className="flex items-center justify-center py-2.5 px-4 bg-white dark:bg-dark-surface border border-gray-200 dark:border-dark-border rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 transition-colors">
              <RefreshCw className="w-4 h-4 mr-2" /> Reschedule
            </button>
            <button className="flex items-center justify-center py-2.5 px-4 bg-green-500 hover:bg-green-600 text-white rounded-xl text-sm font-semibold transition-colors col-span-2">
              <CheckCircle className="w-4 h-4 mr-2" /> Mark as Completed
            </button>
            <button onClick={() => setIsCancelling(true)} className="flex items-center justify-center py-2 px-4 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl text-xs font-semibold transition-colors col-span-2 mt-1">
              <Ban className="w-3.5 h-3.5 mr-1.5" /> Cancel Appointment
            </button>
          </div>
        )}
      </motion.div>
    </>
  )
}
