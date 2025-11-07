import { useAuth } from '../contexts/AuthContext'

export function Login() {
  const { signInWithGitHub, loading } = useAuth()

  return (
    <div className='h-screen flex items-center justify-center'>
      <div className='bg-white rounded shadow p-6 mds-4 w-full lg:w-3/4 lg:max-w-lg text-center'>
        <h1 className='text-2xl font-bold mb-4'>React Bills Tracker</h1>
        <p className='mb-6'>Sign in with GitHub to manage your bills</p>
        <button
          onClick={signInWithGitHub}
          disabled={loading}
          className='bg-gray-800 hover:bg-gray-900 text-white font-bold py-2 px-4 rounded disabled:opacity-50'>
          {loading ? 'Loading...' : 'Sign in with GitHub'}
        </button>
      </div>
    </div>
  )
}