// TanStack DB Setup and Initialization
import { QueryClient } from '@tanstack/react-query'
import { config } from './config'

// Create a single QueryClient instance
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: config.cache.staleTime,
      cacheTime: config.cache.cacheTime,
      refetchOnWindowFocus: config.cache.refetchOnWindowFocus,
      refetchOnReconnect: config.cache.refetchOnReconnect,
      retry: config.errorHandling.maxRetries,
      retryDelay: (attemptIndex) => {
        const delay = config.errorHandling.retryDelay
        return config.errorHandling.exponentialBackoff
          ? Math.pow(2, attemptIndex) * delay
          : delay
      },
    },
    mutations: {
      retry: config.errorHandling.maxRetries,
      retryDelay: config.errorHandling.retryDelay,
    },
  },
})

// Database initialization
export const initializeDatabase = async () => {
  try {
    // Preload any initial data if needed
    console.log('🚀 Initializing TanStack DB...')

    // You can add initial data loading here
    // For example, load featured hotels, popular destinations, etc.

    console.log('✅ TanStack DB initialized successfully')
  } catch (error) {
    console.error('❌ Failed to initialize database:', error)
    throw error
  }
}

// Export for use in React components
export { queryClient as default }
