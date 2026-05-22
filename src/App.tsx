import React, { Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { queryClient } from './lib/queryClient'
import { Loader2 } from 'lucide-react'

// Auth & Guards
import ProtectedRoute from './components/auth/ProtectedRoute'
import RoleGuard from './components/auth/RoleGuard'

// Layouts
import AdminLayout from './components/layout/AdminLayout'
import ClientLayout from './components/layout/ClientLayout'

// Lazy Load Pages
const Login = React.lazy(() => import('./pages/auth/Login'))
const Register = React.lazy(() => import('./pages/auth/Register'))
const ForgotPassword = React.lazy(() => import('./pages/auth/ForgotPassword'))
const TrackingLookup = React.lazy(() => import('./pages/public/TrackingLookup'))

const Dashboard = React.lazy(() => import('./pages/admin/Dashboard'))
const Services = React.lazy(() => import('./pages/admin/Services'))
const Documents = React.lazy(() => import('./pages/admin/Documents'))
const Reports = React.lazy(() => import('./pages/admin/Reports'))
const Appointments = React.lazy(() => import('./pages/admin/Appointments'))
const Clients = React.lazy(() => import('./pages/admin/Clients'))
const Users = React.lazy(() => import('./pages/admin/Users'))
const Settings = React.lazy(() => import('./pages/admin/Settings'))

const ClientDashboard = React.lazy(() => import('./pages/client/ClientDashboard'))
const MyDocuments = React.lazy(() => import('./pages/client/MyDocuments'))
const ClientAppointments = React.lazy(() => import('./pages/client/Appointments'))
const Payments = React.lazy(() => import('./pages/client/Payments'))
const Profile = React.lazy(() => import('./pages/client/Profile'))
const ClientTrack = React.lazy(() => import('./pages/client/ClientTrack'))

function PageLoader() {
  return (
    <div className="flex-1 flex items-center justify-center min-h-[50vh]">
      <Loader2 className="w-8 h-8 text-primary animate-spin" />
    </div>
  )
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Toaster position="top-right" />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/track" element={<TrackingLookup />} />

            {/* Admin Routes */}
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute>
                  <RoleGuard allowedRoles={['super_admin', 'lawyer', 'staff']}>
                    <AdminLayout />
                  </RoleGuard>
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="services" element={<Services />} />
              <Route path="documents" element={<Documents />} />
              <Route path="appointments" element={<Appointments />} />
              <Route path="reports" element={<Reports />} />
              <Route path="clients" element={<Clients />} />
              <Route path="users" element={<Users />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            {/* Client Routes */}
            <Route 
              path="/client" 
              element={
                <ProtectedRoute>
                  <RoleGuard allowedRoles={['client']}>
                    <ClientLayout />
                  </RoleGuard>
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<ClientDashboard />} />
              <Route path="documents" element={<MyDocuments />} />
              <Route path="appointments" element={<ClientAppointments />} />
              <Route path="payments" element={<Payments />} />
              <Route path="profile" element={<Profile />} />
              <Route path="track" element={<ClientTrack />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
