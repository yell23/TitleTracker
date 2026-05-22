import { useEffect, useState } from 'react'
import { supabase, Notification } from '../lib/supabase'
import { useAuthStore } from '../store/authStore'
import { useNotificationStore } from '../store/notificationStore'
import { toast } from 'react-hot-toast'

export function useNotifications() {
  const { user } = useAuthStore()
  const { notifications, unreadCount, setNotifications, addNotification, markAsRead: setRead, markAllAsRead: setAllRead } = useNotificationStore()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!user) return

    const fetchNotifications = async () => {
      setIsLoading(true)
      try {
        const { data, error } = await supabase
          .from('notifications')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(50)

        if (error) throw error
        if (data) setNotifications(data)
      } catch (error) {
        console.error('Error fetching notifications:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchNotifications()

    // Realtime Subscription
    const channel = supabase.channel(`public:notifications:user_id=eq.${user.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` },
        (payload) => {
          const newNotif = payload.new as Notification
          addNotification(newNotif)
          
          // Trigger toast
          toast(newNotif.message, {
            icon: '🔔',
            style: {
              borderRadius: '12px',
              background: '#fff',
              color: '#333',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            },
          })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user, setNotifications, addNotification])

  const markAsRead = async (id: string) => {
    setRead(id)
    try {
      await supabase.from('notifications').update({ is_read: true }).eq('id', id)
    } catch (error) {
      console.error('Error marking as read:', error)
    }
  }

  const markAllAsRead = async () => {
    if (!user) return
    setAllRead()
    try {
      await supabase.from('notifications').update({ is_read: true }).eq('user_id', user.id)
    } catch (error) {
      console.error('Error marking all as read:', error)
    }
  }

  return {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead
  }
}
