import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export function AuthCallback() {
  const navigate = useNavigate()

  useEffect(() => {
    const handleAuthCallback = async () => {
      // Wait a moment for Supabase to process the callback
      await new Promise((resolve) => setTimeout(resolve, 500))

      const { data, error } = await supabase.auth.getSession()
      if (error) {
        console.error('Auth error:', error)
        navigate('/')
        return
      }
      if (data.session) {
        navigate('/')
      } else {
        navigate('/')
      }
    }

    handleAuthCallback()
  }, [navigate])

  return (
    <div className='h-screen flex items-center justify-center'>
      <div className='text-center'>
        <p>Completing sign in...</p>
      </div>
    </div>
  )
}