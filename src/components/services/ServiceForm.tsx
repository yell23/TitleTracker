import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronRight, ChevronLeft, Loader2, Save } from 'lucide-react'
import { ServiceType } from '../../lib/supabase'
import { useProfiles } from '../../hooks/useProfiles'
import { useCreateService } from '../../hooks/useServices'
import { toast } from 'react-hot-toast'

interface ServiceFormProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

const SERVICE_TYPES: { value: ServiceType; label: string }[] = [
  { value: 'land_title_transfer', label: 'Land Title Transfer' },
  { value: 'deed_of_sale', label: 'Deed of Sale' },
  { value: 'estate_settlement', label: 'Estate Settlement' },
  { value: 'tax_declaration_transfer', label: 'Tax Declaration Transfer' },
  { value: 'affidavit_processing', label: 'Affidavit Processing' },
  { value: 'notarial_services', label: 'Notarial Services' },
  { value: 'land_registration', label: 'Land Registration' },
]

export default function ServiceForm({ isOpen, onClose, onSuccess }: ServiceFormProps) {
  const [step, setStep] = useState(1)
  
  // Queries & Mutations
  const { data: clients, isLoading: isLoadingClients } = useProfiles(['client'])
  const createService = useCreateService()

  // Form State
  const [clientId, setClientId] = useState('')
  const [serviceType, setServiceType] = useState<ServiceType>('land_title_transfer')
  const [title, setTitle] = useState('')
  const [propertyAddress, setPropertyAddress] = useState('')
  const [estimatedCompletion, setEstimatedCompletion] = useState('')
  const [totalAmount, setTotalAmount] = useState('0')
  const [notes, setNotes] = useState('')

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      await createService.mutateAsync({
        client_id: clientId,
        service_type: serviceType,
        title,
        description: null,
        property_address: propertyAddress || null,
        estimated_completion: estimatedCompletion || null,
        actual_completion: null,
        total_amount: parseFloat(totalAmount) || 0,
        notes: notes || null,
        status: 'pending',
        assigned_lawyer_id: null,
        assigned_staff_id: null
      })

      toast.success(`Service created successfully!`)
      onSuccess()
      onClose()
      
      // Reset form
      setStep(1)
      setClientId('')
      setTitle('')
      setPropertyAddress('')
      setEstimatedCompletion('')
      setTotalAmount('0')
      setNotes('')
    } catch (error: any) {
      toast.error(error.message || 'Failed to create service')
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-2xl bg-white dark:bg-dark-surface rounded-2xl shadow-elevated overflow-hidden flex flex-col max-h-full border border-gray-100 dark:border-dark-border"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-dark-border flex items-center justify-between bg-gray-50/50 dark:bg-white/5">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Create New Service</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="bg-gray-100 dark:bg-dark-border h-1 w-full">
          <motion.div
            className="h-full bg-primary"
            initial={{ width: '33.33%' }}
            animate={{ width: `${(step / 3) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          <form id="service-form" onSubmit={handleSubmit}>
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-5"
                >
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Client & Service Details</h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select Client <span className="text-red-500">*</span></label>
                    {isLoadingClients ? (
                      <div className="text-sm text-gray-500 dark:text-gray-400">Loading clients...</div>
                    ) : (
                      <select
                        required
                        value={clientId}
                        onChange={(e) => setClientId(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 dark:border-dark-border rounded-xl bg-white dark:bg-[#1A1A1A] text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/30 outline-none"
                      >
                        <option value="">-- Choose a client --</option>
                        {clients?.map(c => (
                          <option key={c.id} value={c.id}>{c.full_name}</option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Service Type <span className="text-red-500">*</span></label>
                    <select
                      required
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value as ServiceType)}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-dark-border rounded-xl bg-white dark:bg-[#1A1A1A] text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/30 outline-none"
                    >
                      {SERVICE_TYPES.map(type => (
                        <option key={type.value} value={type.value}>{type.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Service Title <span className="text-red-500">*</span></label>
                    <input
                      required
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Land Title Transfer for Makati Property"
                      className="w-full px-3 py-2 border border-gray-200 dark:border-dark-border rounded-xl bg-white dark:bg-[#1A1A1A] text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/30 outline-none"
                    />
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-5"
                >
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Property & Timeline</h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Property Address</label>
                    <textarea
                      value={propertyAddress}
                      onChange={(e) => setPropertyAddress(e.target.value)}
                      rows={3}
                      placeholder="Full address of the property involved"
                      className="w-full px-3 py-2 border border-gray-200 dark:border-dark-border rounded-xl bg-white dark:bg-[#1A1A1A] text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/30 outline-none resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Estimated Completion</label>
                      <input
                        type="date"
                        value={estimatedCompletion}
                        onChange={(e) => setEstimatedCompletion(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 dark:border-dark-border rounded-xl bg-white dark:bg-[#1A1A1A] text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/30 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Total Amount (₱)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={totalAmount}
                        onChange={(e) => setTotalAmount(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 dark:border-dark-border rounded-xl bg-white dark:bg-[#1A1A1A] text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/30 outline-none"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-5"
                >
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Final Details & Notes</h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Internal Notes</label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={5}
                      placeholder="Any specific instructions or notes for the staff..."
                      className="w-full px-3 py-2 border border-gray-200 dark:border-dark-border rounded-xl bg-white dark:bg-[#1A1A1A] text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/30 outline-none resize-none"
                    />
                  </div>
                  
                  <div className="bg-primary-50 dark:bg-primary/10 border border-primary/20 rounded-xl p-4 mt-4">
                    <p className="text-sm text-primary dark:text-primary-light">
                      Submitting this form will automatically generate a tracking number and create the default stages based on the selected service type.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 dark:border-dark-border flex items-center justify-between bg-gray-50/50 dark:bg-white/5">
          <button
            type="button"
            onClick={() => step > 1 ? setStep(step - 1) : onClose()}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
            disabled={createService.isPending}
          >
            {step === 1 ? 'Cancel' : 'Back'}
          </button>
          
          <div className="flex gap-2">
            {step < 3 ? (
              <button
                type="button"
                onClick={() => {
                  if (step === 1 && (!clientId || !title)) {
                    toast.error('Please fill in all required fields.')
                    return
                  }
                  setStep(step + 1)
                }}
                className="flex items-center px-4 py-2 bg-primary hover:bg-primary-dark text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
              >
                Next <ChevronLeft className="w-4 h-4 ml-1 rotate-180" />
              </button>
            ) : (
              <button
                type="submit"
                form="service-form"
                disabled={createService.isPending}
                className="flex items-center px-4 py-2 bg-primary hover:bg-primary-dark text-white text-sm font-semibold rounded-xl transition-colors shadow-sm disabled:opacity-70"
              >
                {createService.isPending ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
                ) : (
                  <><Save className="w-4 h-4 mr-2" /> Create Service</>
                )}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
