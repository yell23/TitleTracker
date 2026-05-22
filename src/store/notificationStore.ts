import { create } from 'zustand'
import { Notification as NotificationType } from '../lib/supabase'

interface NotificationState {
  notifications: NotificationType[]
  unreadCount: number
  setNotifications: (notifications: NotificationType[]) => void
  addNotification: (notification: NotificationType) => void
  markAsRead: (id: string) => void
  markAllAsRead: () => void
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],
  unreadCount: 0,
  
  setNotifications: (notifications) => set({
    notifications,
    unreadCount: notifications.filter(n => !n.is_read).length
  }),
  
  addNotification: (notification) => set((state) => {
    // Check if already exists to prevent duplicates
    if (state.notifications.some(n => n.id === notification.id)) return state
    
    const newNotifications = [notification, ...state.notifications]
    return {
      notifications: newNotifications,
      unreadCount: state.unreadCount + (notification.is_read ? 0 : 1)
    }
  }),
  
  markAsRead: (id) => set((state) => {
    const newNotifications = state.notifications.map(n => 
      n.id === id ? { ...n, is_read: true } : n
    )
    return {
      notifications: newNotifications,
      unreadCount: newNotifications.filter(n => !n.is_read).length
    }
  }),
  
  markAllAsRead: () => set((state) => ({
    notifications: state.notifications.map(n => ({ ...n, is_read: true })),
    unreadCount: 0
  }))
}))
