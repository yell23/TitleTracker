import React, { useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import AvatarUploader from '../../components/profile/AvatarUploader'
import ProfileForm from '../../components/profile/ProfileForm'
import PasswordChangeForm from '../../components/profile/PasswordChangeForm'
import ThemeToggle from '../../components/profile/ThemeToggle'

export default function Profile() {
  const { profile } = useAuthStore()
  const [activeTab, setActiveTab] = useState<'personal' | 'security' | 'preferences'>('personal')

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in pb-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">My Profile</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Manage your personal information and preferences.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left Column - Avatar & Summary */}
        <div className="lg:w-1/3">
          <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border p-6 text-center">
            <AvatarUploader />
            <h3 className="mt-4 text-lg font-bold text-gray-900 dark:text-white">{profile?.full_name || 'TitleTrack Client'}</h3>
            <span className="inline-block px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-semibold capitalize mt-2">
              {profile?.role.replace('_', ' ') || 'Client'}
            </span>
            <p className="text-xs text-gray-500 mt-4 pt-4 border-t border-gray-100 dark:border-dark-border">
              Member since {new Date().getFullYear()}
            </p>
          </div>
        </div>

        {/* Right Column - Tabs & Forms */}
        <div className="lg:w-2/3">
          <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-gray-100 dark:border-dark-border bg-gray-50/50 dark:bg-[#1A1A1A]">
              <button
                onClick={() => setActiveTab('personal')}
                className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                  activeTab === 'personal' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
                }`}
              >
                Personal Info
              </button>
              <button
                onClick={() => setActiveTab('security')}
                className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                  activeTab === 'security' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
                }`}
              >
                Security
              </button>
              <button
                onClick={() => setActiveTab('preferences')}
                className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                  activeTab === 'preferences' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
                }`}
              >
                Preferences
              </button>
            </div>

            {/* Tab Content */}
            <div className="p-6">
              {activeTab === 'personal' && (
                <div className="space-y-4 animate-fade-in">
                  <h3 className="font-bold text-gray-900 dark:text-white mb-4">Personal Information</h3>
                  <ProfileForm />
                </div>
              )}

              {activeTab === 'security' && (
                <div className="space-y-4 animate-fade-in">
                  <h3 className="font-bold text-gray-900 dark:text-white mb-4">Change Password</h3>
                  <PasswordChangeForm />
                </div>
              )}

              {activeTab === 'preferences' && (
                <div className="space-y-4 animate-fade-in">
                  <ThemeToggle />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
