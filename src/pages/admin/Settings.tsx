import React, { useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import AvatarUploader from '../../components/profile/AvatarUploader'
import ProfileForm from '../../components/profile/ProfileForm'
import PasswordChangeForm from '../../components/profile/PasswordChangeForm'
import ThemeToggle from '../../components/profile/ThemeToggle'
import { Building, Save, Bell } from 'lucide-react'

export default function Settings() {
  const { profile } = useAuthStore()
  const isSuperAdmin = profile?.role === 'super_admin'
  const [activeTab, setActiveTab] = useState<'profile' | 'system' | 'notifications' | 'security'>('profile')

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in pb-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Settings</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Manage your account and system preferences.</p>
      </div>

      <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden flex flex-col md:flex-row min-h-[600px]">
        {/* Sidebar Tabs */}
        <div className="w-full md:w-64 bg-gray-50/50 dark:bg-[#1A1A1A] border-b md:border-b-0 md:border-r border-gray-100 dark:border-dark-border p-4 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-visible">
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center px-4 py-3 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'profile' ? 'bg-white dark:bg-dark-surface text-primary shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5'
            }`}
          >
            My Profile
          </button>
          
          {isSuperAdmin && (
            <button
              onClick={() => setActiveTab('system')}
              className={`flex items-center px-4 py-3 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'system' ? 'bg-white dark:bg-dark-surface text-primary shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5'
              }`}
            >
              System Config
            </button>
          )}

          <button
            onClick={() => setActiveTab('notifications')}
            className={`flex items-center px-4 py-3 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'notifications' ? 'bg-white dark:bg-dark-surface text-primary shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5'
            }`}
          >
            Notifications
          </button>
          
          <button
            onClick={() => setActiveTab('security')}
            className={`flex items-center px-4 py-3 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'security' ? 'bg-white dark:bg-dark-surface text-primary shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5'
            }`}
          >
            Security
          </button>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 p-6 lg:p-8">
          
          {activeTab === 'profile' && (
            <div className="animate-fade-in max-w-2xl">
              <h3 className="font-bold text-gray-900 dark:text-white mb-6">Profile Settings</h3>
              <div className="mb-8 flex justify-center md:justify-start">
                <AvatarUploader />
              </div>
              <ProfileForm />
              
              <div className="mt-8 pt-8 border-t border-gray-100 dark:border-dark-border">
                <ThemeToggle />
              </div>
            </div>
          )}

          {activeTab === 'system' && isSuperAdmin && (
            <div className="animate-fade-in max-w-2xl">
              <h3 className="font-bold text-gray-900 dark:text-white mb-6">System Configuration</h3>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
                    <Building className="w-4 h-4 mr-1.5 text-gray-400" /> Office Name
                  </label>
                  <input type="text" defaultValue="TitleTrack Law Office" className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-dark-border rounded-xl text-sm outline-none text-gray-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Business Address</label>
                  <textarea rows={2} defaultValue="123 Legal Block, Makati City" className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-dark-border rounded-xl text-sm outline-none text-gray-900 dark:text-white resize-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Contact Email</label>
                    <input type="email" defaultValue="admin@titletrack.com" className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-dark-border rounded-xl text-sm outline-none text-gray-900 dark:text-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Contact Phone</label>
                    <input type="tel" defaultValue="+63 917 000 0000" className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-dark-border rounded-xl text-sm outline-none text-gray-900 dark:text-white" />
                  </div>
                </div>
                <div className="pt-4">
                  <button className="flex items-center justify-center px-6 py-2.5 bg-primary hover:bg-primary-dark text-white text-sm font-semibold rounded-xl shadow-sm transition-all">
                    <Save className="w-4 h-4 mr-2" /> Save System Settings
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="animate-fade-in max-w-2xl">
              <h3 className="font-bold text-gray-900 dark:text-white mb-6">Notification Preferences</h3>
              <div className="space-y-4">
                {[
                  { title: 'Email Notifications', desc: 'Receive daily summary of updates via email.' },
                  { title: 'Service Updates', desc: 'Notify me when a service stage is updated.' },
                  { title: 'New Messages', desc: 'Alert me when a client sends a new message.' },
                  { title: 'Document Uploads', desc: 'Notify me when a client uploads a new document.' }
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#1A1A1A] rounded-xl border border-gray-100 dark:border-dark-border">
                    <div className="flex items-start">
                      <Bell className="w-5 h-5 text-gray-400 mr-3 mt-0.5" />
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white text-sm">{item.title}</p>
                        <p className="text-xs text-gray-500">{item.desc}</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 dark:peer-focus:ring-primary/10 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="animate-fade-in max-w-2xl">
              <h3 className="font-bold text-gray-900 dark:text-white mb-6">Security Settings</h3>
              <PasswordChangeForm />
              
              <div className="mt-8 pt-8 border-t border-gray-100 dark:border-dark-border">
                <h4 className="font-bold text-gray-900 dark:text-white mb-4">Active Sessions</h4>
                <div className="p-4 bg-gray-50 dark:bg-[#1A1A1A] rounded-xl border border-gray-100 dark:border-dark-border flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">Windows PC - Chrome</p>
                    <p className="text-xs text-green-500 font-medium mt-0.5">Current Session</p>
                  </div>
                  <button className="text-xs font-semibold text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors">
                    Sign out
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
