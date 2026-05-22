import React, { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  LayoutDashboard, 
  MapPin, 
  FolderOpen, 
  Calendar, 
  CreditCard, 
  User,
  Menu,
  X,
  Scale,
  LogOut,
  ChevronDown
} from 'lucide-react'
import { useUiStore } from '../../store/uiStore'
import { useAuthStore } from '../../store/authStore'
import { useAuth } from '../../hooks/useAuth'
import NotificationBell from '../notifications/NotificationBell'

const NAV_ITEMS = [
  { label: 'My Dashboard', path: '/client/dashboard', icon: LayoutDashboard },
  { label: 'Track Service', path: '/client/track', icon: MapPin },
  { label: 'My Documents', path: '/client/documents', icon: FolderOpen },
  { label: 'Appointments', path: '/client/appointments', icon: Calendar },
  { label: 'Payments', path: '/client/payments', icon: CreditCard },
  { label: 'Profile', path: '/client/profile', icon: User },
]

export default function ClientLayout() {
  const { isSidebarOpen, setSidebarOpen, toggleSidebar } = useUiStore()
  const { profile } = useAuthStore()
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
        className={`fixed inset-y-0 left-0 z-50 w-[260px] flex flex-col transform bg-white dark:bg-[#0D0D0D]/95 border-r border-gray-200 dark:border-primary/15 transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-auto shadow-sm dark:shadow-none dark:backdrop-blur-[20px] ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo Area */}
        <div className="h-16 flex items-center px-6 border-b border-gray-100 dark:border-white/10">
          <Scale className="w-8 h-8 text-primary mr-3" />
          <span className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">TitleTrack</span>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="ml-auto lg:hidden text-gray-400 hover:text-gray-900 dark:hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
          <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Client Portal
          </p>
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname.startsWith(item.path)
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3 rounded-xl transition-all duration-200 group ${
                    isActive
                      ? 'bg-primary/10 text-primary border border-primary/20 dark:shadow-[inset_0_0_12px_rgba(200,16,46,0.1)]'
                      : 'text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5'
                  }`
                }
              >
                <Icon className={`w-5 h-5 mr-3 transition-colors ${isActive ? 'text-primary' : 'text-gray-400 group-hover:text-primary dark:group-hover:text-white'}`} />
                <span className="font-medium text-sm">{item.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="client-sidebar-active-indicator"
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
      </motion.aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Navbar */}
        <header className="h-16 flex items-center justify-between px-4 lg:px-8 bg-white/70 dark:bg-dark-surface/70 backdrop-blur-md border-b border-gray-200 dark:border-dark-border z-30 sticky top-0">
          
          {/* Left side */}
          <div className="flex items-center">
            <button
              onClick={toggleSidebar}
              className="lg:hidden mr-4 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white hidden sm:block">
              Welcome back, {profile?.full_name?.split(' ')[0] || 'Client'}!
            </h2>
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
                <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 text-primary flex items-center justify-center font-semibold text-sm overflow-hidden">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    profile?.full_name?.charAt(0) || 'C'
                  )}
                </div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 hidden md:block max-w-[120px] truncate">
                  {profile?.full_name}
                </span>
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
                    <NavLink 
                      to="/client/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                    >
                      <User className="w-4 h-4 mr-2" />
                      My Profile
                    </NavLink>
                    <div className="border-t border-gray-100 dark:border-dark-border my-1"></div>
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
