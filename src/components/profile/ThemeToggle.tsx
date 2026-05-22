import React, { useEffect, useState } from 'react'
import { Sun, Moon, Laptop } from 'lucide-react'

type Theme = 'light' | 'dark' | 'system'

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => {
    return (localStorage.getItem('theme') as Theme) || 'system'
  })

  useEffect(() => {
    const root = window.document.documentElement
    
    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
      root.classList.remove('light', 'dark')
      root.classList.add(systemTheme)
    } else {
      root.classList.remove('light', 'dark')
      root.classList.add(theme)
    }

    localStorage.setItem('theme', theme)
  }, [theme])

  // Listen for system theme changes if set to system
  useEffect(() => {
    if (theme !== 'system') return
    
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = () => {
      const root = window.document.documentElement
      const systemTheme = mediaQuery.matches ? 'dark' : 'light'
      root.classList.remove('light', 'dark')
      root.classList.add(systemTheme)
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [theme])

  return (
    <div className="space-y-4">
      <div>
        <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">Appearance Theme</h4>
        <p className="text-xs text-gray-500 dark:text-gray-400">Choose how TitleTrack looks to you.</p>
      </div>

      <div className="flex bg-gray-100 dark:bg-[#1A1A1A] p-1 rounded-xl w-max">
        <button
          onClick={() => setTheme('light')}
          className={`flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
            theme === 'light' ? 'bg-white dark:bg-dark-surface text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
          }`}
        >
          <Sun className="w-4 h-4 mr-2" /> Light
        </button>
        <button
          onClick={() => setTheme('dark')}
          className={`flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
            theme === 'dark' ? 'bg-white dark:bg-dark-surface text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
          }`}
        >
          <Moon className="w-4 h-4 mr-2" /> Dark
        </button>
        <button
          onClick={() => setTheme('system')}
          className={`flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
            theme === 'system' ? 'bg-white dark:bg-dark-surface text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
          }`}
        >
          <Laptop className="w-4 h-4 mr-2" /> System
        </button>
      </div>
    </div>
  )
}
