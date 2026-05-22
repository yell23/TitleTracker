import { useEffect, useState } from 'react'
import { supabase, Chat } from '../lib/supabase'
import { useAuthStore } from '../store/authStore'
import { toast } from 'react-hot-toast'

export function useChat(serviceId: string) {
  const [messages, setMessages] = useState<Chat[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const { user } = useAuthStore()

  // Initial fetch
  useEffect(() => {
    if (!serviceId) return

    const fetchMessages = async () => {
      setIsLoading(true)
      try {
        const { data, error } = await supabase
          .from('chats')
          .select('*')
          .eq('service_id', serviceId)
          .order('created_at', { ascending: true })

        if (error) throw error
        setMessages(data || [])
      } catch (error: any) {
        console.error('Error fetching chats:', error)
        toast.error('Failed to load messages')
      } finally {
        setIsLoading(false)
      }
    }

    fetchMessages()

    // Realtime subscription
    const channel = supabase.channel(`public:chats:service_id=eq.${serviceId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chats',
          filter: `service_id=eq.${serviceId}`
        },
        (payload) => {
          const newMessage = payload.new as Chat
          setMessages((prev) => [...prev, newMessage])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [serviceId])

  const sendMessage = async (messageText: string, attachmentUrl?: string) => {
    if (!user || (!messageText.trim() && !attachmentUrl)) return

    setIsSending(true)
    try {
      const { error } = await supabase.from('chats').insert({
        service_id: serviceId,
        sender_id: user.id,
        message: messageText.trim(),
        attachment_url: attachmentUrl,
        is_read: false
      })

      if (error) throw error
      // Note: We don't append to state here because the realtime subscription will do it
    } catch (error: any) {
      console.error('Error sending message:', error)
      toast.error('Failed to send message')
    } finally {
      setIsSending(false)
    }
  }

  return {
    messages,
    isLoading,
    isSending,
    sendMessage
  }
}
