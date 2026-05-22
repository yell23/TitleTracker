import React from 'react'
import { DollarSign, FileText, CheckCircle2, Clock, AlertCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import { usePayments } from '../../hooks/usePayments'
import { useAuthStore } from '../../store/authStore'

export default function Payments() {
  const { user } = useAuthStore()
  const { payments, isLoading } = usePayments({ client_id: user?.id })

  const totalBilled = payments.reduce((sum, p) => sum + (p.amount || 0), 0)
  const totalPaid = payments.filter(p => p.status === 'paid').reduce((sum, p) => sum + (p.amount || 0), 0)
  const balanceDue = totalBilled - totalPaid

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6 animate-pulse pb-10">
        <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-2xl"></div>
          <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-2xl"></div>
          <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-2xl"></div>
        </div>
        <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-2xl mt-8"></div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Billing & Payments</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Manage your invoices and track your payment history.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-dark-surface p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-500 dark:text-gray-400 text-sm">Total Billed</h3>
            <div className="p-2 bg-gray-50 dark:bg-white/5 rounded-lg"><FileText className="w-5 h-5 text-gray-500" /></div>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">₱{totalBilled.toLocaleString()}</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-dark-surface p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-500 dark:text-gray-400 text-sm">Total Paid</h3>
            <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg"><CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" /></div>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">₱{totalPaid.toLocaleString()}</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className={`p-6 rounded-2xl shadow-sm border ${balanceDue > 0 ? 'bg-red-50 dark:bg-red-900/10 border-red-100 dark:border-red-900/50' : 'bg-white dark:bg-dark-surface border-gray-100 dark:border-dark-border'}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className={`font-semibold text-sm ${balanceDue > 0 ? 'text-red-700 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'}`}>Balance Due</h3>
            <div className={`p-2 rounded-lg ${balanceDue > 0 ? 'bg-red-100 dark:bg-red-900/30' : 'bg-gray-50 dark:bg-white/5'}`}>
              <DollarSign className={`w-5 h-5 ${balanceDue > 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-500'}`} />
            </div>
          </div>
          <p className={`text-3xl font-bold ${balanceDue > 0 ? 'text-red-700 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
            ₱{balanceDue.toLocaleString()}
          </p>
        </motion.div>
      </div>

      {/* Payment History Table */}
      <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-dark-border">
          <h2 className="font-semibold text-gray-900 dark:text-white">Payment History</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-gray-50/50 dark:bg-white/5 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">Service</th>
                <th className="px-6 py-4 font-semibold text-right">Amount</th>
                <th className="px-6 py-4 font-semibold">Due Date</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Date Paid</th>
                <th className="px-6 py-4 font-semibold">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400 text-sm">
                    No payment records found.
                  </td>
                </tr>
              ) : (
                payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {payment.service_title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 dark:text-white text-right">
                      ₱{payment.amount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {payment.due_date ? new Date(payment.due_date).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {payment.status === 'paid' && <span className="px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 text-xs font-semibold rounded-full flex items-center w-max"><CheckCircle2 className="w-3 h-3 mr-1" /> Paid</span>}
                      {payment.status === 'pending' && <span className="px-3 py-1 bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 text-xs font-semibold rounded-full flex items-center w-max"><Clock className="w-3 h-3 mr-1" /> Pending</span>}
                      {payment.status === 'overdue' && <span className="px-3 py-1 bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 text-xs font-semibold rounded-full flex items-center w-max"><AlertCircle className="w-3 h-3 mr-1" /> Overdue</span>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {payment.payment_date ? new Date(payment.payment_date).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {payment.receipt_url ? (
                        <a 
                          href={payment.receipt_url} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-primary hover:text-primary-dark font-medium flex items-center"
                        >
                          <Download className="w-4 h-4 mr-1" />
                          View Receipt
                        </a>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function Download(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" x2="12" y1="15" y2="3" />
    </svg>
  )
}
