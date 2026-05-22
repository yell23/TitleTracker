import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Search, Scale, ShieldCheck, ArrowLeft, Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import TrackingTimeline from '../../components/services/TrackingTimeline'
import { ServiceStage, supabase } from '../../lib/supabase'
import { toast } from 'react-hot-toast'

export default function TrackingLookup() {
  const [trackingNumber, setTrackingNumber] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [foundService, setFoundService] = useState<{ id: string, title: string, tracking_number: string } | null>(null)
  
  // Stages from database
  const [stages, setStages] = useState<ServiceStage[]>([])

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    const queryNumber = trackingNumber.trim()
    if (!queryNumber) return

    setIsSearching(true)
    setFoundService(null)
    setStages([])
    
    try {
      // 1. Query the service by tracking number
      const { data: service, error: serviceError } = await supabase
        .from('services')
        .select('id, title, tracking_number')
        .eq('tracking_number', queryNumber)
        .maybeSingle()

      if (serviceError) {
        toast.error('Error looking up case')
        setIsSearching(false)
        return
      }

      if (!service) {
        toast.error('Tracking number not found')
        setIsSearching(false)
        return
      }

      // 2. Query stages associated with the found service
      const { data: serviceStages, error: stagesError } = await supabase
        .from('service_stages')
        .select('*')
        .eq('service_id', service.id)
        .order('stage_order', { ascending: true })

      if (stagesError) {
        toast.error('Failed to load tracking stages')
        setIsSearching(false)
        return
      }

      setFoundService(service)
      setStages((serviceStages || []) as any)
    } catch (err: any) {
      console.error(err)
      toast.error('An unexpected error occurred')
    } finally {
      setIsSearching(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg font-sans selection:bg-primary/20">
      
      {/* Navbar */}
      <nav className="h-20 bg-white/80 dark:bg-dark-surface/80 backdrop-blur-md border-b border-gray-100 dark:border-dark-border sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-full flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center mr-3 shadow-card">
              <Scale className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">TitleTrack</span>
          </div>
          <Link 
            to="/login"
            className="text-sm font-semibold text-primary hover:text-primary-dark transition-colors"
          >
            Client Login
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-12 md:py-20">
        
        {!foundService ? (
          <div className="max-w-2xl mx-auto text-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="inline-flex items-center px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-semibold mb-2">
                <ShieldCheck className="w-4 h-4 mr-2" /> 
                Secure Public Tracker
              </div>
              
              <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight leading-tight">
                Track your legal documents in <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-light">real time.</span>
              </h1>
              
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Enter your tracking number below to see the exact status of your case. No account required.
              </p>

              <form onSubmit={handleSearch} className="mt-8 relative max-w-xl mx-auto group">
                <div className="absolute inset-0 bg-primary/20 rounded-2xl blur-xl group-hover:bg-primary/30 transition-colors duration-300" />
                <div className="relative flex items-center bg-white dark:bg-dark-surface rounded-2xl shadow-elevated p-2 border border-gray-100 dark:border-dark-border">
                  <Search className="w-6 h-6 text-gray-400 ml-4 flex-shrink-0" />
                  <input 
                    type="text" 
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value.toUpperCase())}
                    placeholder="TT-2026-XXXXXX"
                    className="flex-1 bg-transparent border-none focus:ring-0 text-lg px-4 text-gray-900 dark:text-white font-mono placeholder-gray-400 outline-none w-full"
                    required
                  />
                  <button 
                    type="submit"
                    disabled={isSearching}
                    className="px-6 py-3 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl transition-colors shadow-sm disabled:opacity-70 flex items-center justify-center min-w-[120px]"
                  >
                    {isSearching ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Track Now'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto"
          >
            <button 
              onClick={() => setFoundService(null)}
              className="flex items-center text-sm font-medium text-gray-500 hover:text-primary transition-colors mb-6"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to search
            </button>

            <div className="mb-8">
              <div className="flex items-center space-x-3 mb-2">
                <span className="px-3 py-1 bg-primary/10 text-primary text-sm font-bold rounded-full font-mono">
                  {foundService.tracking_number}
                </span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                {foundService.title}
              </h1>
              <p className="text-gray-500 dark:text-gray-400 mt-2">
                Viewing public tracking information. For full details and to send messages, please <Link to="/login" className="text-primary hover:underline">log in</Link>.
              </p>
            </div>

            <TrackingTimeline serviceId={foundService.id} stages={stages} />
            
          </motion.div>
        )}
        
      </main>
    </div>
  )
}
