import React, { useState, useEffect } from 'react'
import { Lock, Eye, EyeOff, Save } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { toast } from 'react-hot-toast'

export default function PasswordChangeForm() {
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const [strength, setStrength] = useState({ score: 0, text: 'Weak', color: 'bg-red-500', width: '33%' })

  useEffect(() => {
    const calcStrength = (pwd: string) => {
      let score = 0
      if (pwd.length >= 8) score++
      if (/[A-Z]/.test(pwd)) score++
      if (/\d/.test(pwd)) score++
      if (/[!@#$%^&*]/.test(pwd)) score++

      if (score < 3) return { score, text: 'Weak', color: 'bg-red-500', width: '33%' }
      if (score === 3) return { score, text: 'Fair', color: 'bg-yellow-500', width: '66%' }
      return { score, text: 'Strong', color: 'bg-green-500', width: '100%' }
    }

    if (formData.newPassword) {
      setStrength(calcStrength(formData.newPassword))
    } else {
      setStrength({ score: 0, text: '', color: 'bg-gray-200', width: '0%' })
    }
  }, [formData.newPassword])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.newPassword !== formData.confirmPassword) {
      toast.error('New passwords do not match')
      return
    }

    if (strength.score < 3) {
      toast.error('Please choose a stronger password')
      return
    }

    setIsSaving(true)
    try {
      // Mock save
      await new Promise(resolve => setTimeout(resolve, 800))
      
      /* REAL SUPABASE LOGIC
      const { error } = await supabase.auth.updateUser({
        password: formData.newPassword
      })
      if (error) throw error
      */

      toast.success('Password updated successfully')
      setFormData({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (error: any) {
      toast.error(error.message || 'Failed to update password')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Current Password</label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            required
            type={showCurrent ? 'text' : 'password'}
            value={formData.currentPassword}
            onChange={e => setFormData({ ...formData, currentPassword: e.target.value })}
            className="w-full pl-10 pr-10 py-2.5 bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:ring-2 focus:ring-primary/30 outline-none text-gray-900 dark:text-white"
          />
          <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
            {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">New Password</label>
        <div className="relative mb-2">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            required
            type={showNew ? 'text' : 'password'}
            value={formData.newPassword}
            onChange={e => setFormData({ ...formData, newPassword: e.target.value })}
            className="w-full pl-10 pr-10 py-2.5 bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:ring-2 focus:ring-primary/30 outline-none text-gray-900 dark:text-white"
          />
          <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
            {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        
        {/* Strength Indicator */}
        {formData.newPassword && (
          <div className="space-y-1">
            <div className="h-1.5 w-full bg-gray-200 dark:bg-dark-border rounded-full overflow-hidden flex">
              <div 
                className={`h-full transition-all duration-300 ${strength.color}`} 
                style={{ width: strength.width }} 
              />
            </div>
            <p className={`text-xs font-medium ${strength.color.replace('bg-', 'text-')}`}>
              {strength.text} Password
            </p>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Confirm New Password</label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            required
            type={showNew ? 'text' : 'password'}
            value={formData.confirmPassword}
            onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:ring-2 focus:ring-primary/30 outline-none text-gray-900 dark:text-white"
          />
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={isSaving || formData.newPassword !== formData.confirmPassword || strength.score < 3}
          className="flex items-center justify-center px-6 py-2.5 bg-primary hover:bg-primary-dark text-white text-sm font-semibold rounded-xl shadow-sm transition-all disabled:opacity-50"
        >
          <Save className="w-4 h-4 mr-2" />
          {isSaving ? 'Updating...' : 'Update Password'}
        </button>
      </div>
    </form>
  )
}
