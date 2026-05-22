import React, { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Camera, Loader2 } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useAuthStore } from '../../store/authStore'
import { supabase } from '../../lib/supabase'

export default function AvatarUploader() {
  const { user, profile, setProfile } = useAuthStore()
  const [isUploading, setIsUploading] = useState(false)
  const [preview, setPreview] = useState<string | null>(profile?.avatar_url || null)

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (!file || !user) return

    // Show preview immediately
    const objectUrl = URL.createObjectURL(file)
    setPreview(objectUrl)
    setIsUploading(true)

    try {
      // Mock upload for now
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      /* REAL SUPABASE LOGIC
      const fileExt = file.name.split('.').pop()
      const filePath = `profile-avatars/${user.id}/avatar.${fileExt}`
      
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true })

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath)

      await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', user.id)
      if (profile) setProfile({ ...profile, avatar_url: publicUrl })
      */

      toast.success('Profile picture updated successfully')
    } catch (error) {
      toast.error('Failed to upload image')
      setPreview(profile?.avatar_url || null) // Revert on failure
    } finally {
      setIsUploading(false)
    }
  }, [user, profile, setProfile])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/jpeg': ['.jpeg', '.jpg'], 'image/png': ['.png'] },
    maxSize: 2097152, // 2MB
    multiple: false
  })

  return (
    <div className="flex flex-col items-center">
      <div 
        {...getRootProps()} 
        className={`relative w-32 h-32 rounded-full border-4 border-white dark:border-dark-surface shadow-xl flex items-center justify-center overflow-hidden cursor-pointer group transition-all ${
          isDragActive ? 'border-primary scale-105' : 'hover:border-primary/50 hover:scale-105'
        }`}
      >
        <input {...getInputProps()} />
        
        {preview ? (
          <img src={preview} alt="Avatar" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-tr from-primary to-primary-light flex items-center justify-center text-white text-4xl font-bold">
            {profile?.full_name?.charAt(0) || user?.email?.charAt(0) || 'U'}
          </div>
        )}

        <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          {isUploading ? (
            <Loader2 className="w-6 h-6 text-white animate-spin" />
          ) : (
            <>
              <Camera className="w-6 h-6 text-white mb-1" />
              <span className="text-[10px] text-white font-medium">Change</span>
            </>
          )}
        </div>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-3 text-center">
        Allowed *.jpeg, *.jpg, *.png<br/>
        Max size of 2MB
      </p>
    </div>
  )
}
