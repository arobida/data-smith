import React, { useEffect, useState } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { initializeDatabase, queryClient } from '@/lib/db/setup'

interface DatabaseProviderProps {
  children: React.ReactNode
  enableDevTools?: boolean
}

export const DatabaseProvider: React.FC<DatabaseProviderProps> = ({
  children,
  enableDevTools = process.env.NODE_ENV === 'development',
}) => {
  const [isInitialized, setIsInitialized] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    const init = async () => {
      try {
        await initializeDatabase()
        setIsInitialized(true)
      } catch (err) {
        setError(
          err instanceof Error
            ? err
            : new Error('Failed to initialize database'),
        )
      }
    }

    init()
  }, [])

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-red-800 mb-2">
            Database Error
          </h2>
          <p className="text-red-600 mb-4">{error.message}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Initializing database...</p>
        </div>
      </div>
    )
  }

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {enableDevTools && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  )
}

export default DatabaseProvider
