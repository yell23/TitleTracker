import React, { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  LayoutDashboard, 
  FolderOpen, 
  Users, 
  FileText, 
  Calendar, 
  BarChart3, 
  Settings, 
  UserCog,
  Search,
  Menu,
  X,
  Scale,
  LogOut,
  ChevronDown,
  BarChart2
} from 'lucide-react'
import { useUiStore } from '../../store/uiStore'
import { useAuthStore } from '../../store/authStore'
import { useAuth } from '../../hooks/useAuth'
import NotificationBell from '../notifications/NotificationBell'

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Services', path: '/admin/services', icon: FolderOpen },
  { label: 'Clients', path: '/admin/clients', icon: Users },
  { label: 'Documents', path: '/admin/documents', icon: FileText },
  { label: 'Appointments', path: '/admin/appointments', icon: Calendar },
  { label: 'Reports', path: '/admin/reports', icon: BarChart2 },
  { label: 'Users', path: '/admin/users', icon: UserCog, roles: ['super_admin'] },
  { label: 'Settings', path: '/admin/settings', icon: Settings },
]

export default function AdminLayout() {
  const { isSidebarOpen, setSidebarOpen, toggleSidebar } = useUiStore()
  const { profile, role } = useAuthStore()
  const { logout } = useAuth()
  const location = useLocation()
  const [dropdownOpen, setDropdownOpen] = React.useState(false)

  // Close sidebar on mobile when route changes
  useEffect(() => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false)
    }
  }, [location.pathname, setSidebarOpen])

  // Prevent scrolling when sidebar is open on mobile
  useEffect(() => {
    if (isSidebarOpen && window.innerWidth < 1024) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
  }, [isSidebarOpen])

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-dark-text flex font-sans">
      
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={`fixed inset-y-0 left-0 z-50 w-[260px] flex flex-col transform bg-[#0D0D0D]/95 backdrop-blur-[20px] border-r border-primary/15 transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-auto ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo Area */}
        <div className="h-16 flex items-center px-6 border-b border-white/10">
          <Scale className="w-8 h-8 text-primary mr-3" />
          <span className="text-xl font-bold text-white tracking-tight">TitleTrack</span>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="ml-auto lg:hidden text-gray-400 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            // Hide items restricted by role
            if (item.roles && !item.roles.includes(role || '')) return null

            const isActive = location.pathname.startsWith(item.path)
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3 rounded-xl transition-all duration-200 group ${
                    isActive
                      ? 'bg-primary/10 text-primary border border-primary/20 shadow-[inset_0_0_12px_rgba(200,16,46,0.1)]'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                <Icon className={`w-5 h-5 mr-3 transition-colors ${isActive ? 'text-primary' : 'text-gray-400 group-hover:text-white'}`} />
                <span className="font-medium text-sm">{item.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active-indicator"
                    className="absolute left-0 w-1 h-8 bg-primary rounded-r-full"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  />
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* User Mini Profile at bottom of sidebar */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center px-4 py-3 rounded-xl bg-white/5 border border-white/10">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 flex-shrink-0">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="Avatar" className="w-full h-full rounded-full object-cover" />
              ) : (
                <span className="text-primary font-bold text-sm">
                  {profile?.full_name?.charAt(0) || 'U'}
                </span>
              )}
            </div>
            <div className="ml-3 overflow-hidden">
              <p className="text-sm font-medium text-white truncate">{profile?.full_name || 'Admin User'}</p>
              <p className="text-xs text-gray-400 capitalize">{role?.replace('_', ' ')}</p>
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Navbar */}
        <header className="h-16 flex items-center justify-between px-4 lg:px-8 bg-white/70 dark:bg-dark-surface/70 backdrop-blur-md border-b border-gray-200 dark:border-dark-border z-30 sticky top-0">
          
          {/* Left side */}
          <div className="flex items-center flex-1">
            <button
              onClick={toggleSidebar}
              className="lg:hidden mr-4 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
            >
              <Menu className="w-6 h-6" />
            </button>
            
            {/* Search Bar */}
            <div className="hidden sm:flex items-center max-w-md w-full relative">
              <Search className="w-5 h-5 absolute left-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search services, tracking numbers..."
                className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-[#1A1A1A] border-none rounded-xl text-sm focus:ring-2 focus:ring-primary/30 outline-none text-gray-900 dark:text-white transition-all"
              />
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            <NotificationBell />

            {/* Profile Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center space-x-2 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-semibold text-sm">
                  {profile?.full_name?.charAt(0) || 'U'}
                </div>
                <ChevronDown className="w-4 h-4 text-gray-500 dark:text-gray-400" />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-48 bg-white dark:bg-dark-surface border border-gray-200 dark:border-dark-border rounded-xl shadow-elevated py-1 overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-gray-100 dark:border-dark-border">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {profile?.full_name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {profile?.email}
                      </p>
                    </div>
                    <button 
                      onClick={() => {
                        setDropdownOpen(false)
                        logout()
                      }}
                      className="w-full flex items-center px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
