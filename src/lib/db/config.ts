// Database configuration
export interface DatabaseConfig {
  // API Configuration
  api: {
    baseUrl: string
    timeout: number
    retries: number
  }

  // Cache Configuration
  cache: {
    staleTime: number
    cacheTime: number
    refetchOnWindowFocus: boolean
    refetchOnReconnect: boolean
  }

  // Sync Configuration
  sync: {
    enabled: boolean
    interval: number
    batchSize: number
  }

  // Performance Configuration
  performance: {
    debounceMs: number
    maxConcurrentRequests: number
    enableBackgroundSync: boolean
  }

  // Error Handling
  errorHandling: {
    maxRetries: number
    retryDelay: number
    exponentialBackoff: boolean
  }
}

// Default configuration
export const defaultConfig: DatabaseConfig = {
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api',
    timeout: 30000, // 30 seconds
    retries: 3,
  },

  cache: {
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  },

  sync: {
    enabled: true,
    interval: 30 * 1000, // 30 seconds
    batchSize: 100,
  },

  performance: {
    debounceMs: 300,
    maxConcurrentRequests: 5,
    enableBackgroundSync: true,
  },

  errorHandling: {
    maxRetries: 3,
    retryDelay: 1000, // 1 second
    exponentialBackoff: true,
  },
}

// Environment-specific configurations
export const getConfig = (): DatabaseConfig => {
  const env = process.env.NODE_ENV || 'development'

  switch (env) {
    case 'production':
      return {
        ...defaultConfig,
        api: {
          ...defaultConfig.api,
          baseUrl:
            process.env.NEXT_PUBLIC_API_URL || 'https://api.yourdomain.com',
        },
        cache: {
          ...defaultConfig.cache,
          staleTime: 10 * 60 * 1000, // 10 minutes
          cacheTime: 30 * 60 * 1000, // 30 minutes
        },
        sync: {
          ...defaultConfig.sync,
          interval: 60 * 1000, // 1 minute
        },
      }

    case 'test':
      return {
        ...defaultConfig,
        api: {
          ...defaultConfig.api,
          timeout: 5000, // 5 seconds for tests
          retries: 1,
        },
        cache: {
          ...defaultConfig.cache,
          staleTime: 0,
          cacheTime: 0,
        },
        sync: {
          ...defaultConfig.sync,
          enabled: false,
        },
      }

    case 'development':
    default:
      return defaultConfig
  }
}

// Configuration validation
export const validateConfig = (
  config: Partial<DatabaseConfig>,
): DatabaseConfig => {
  const merged = { ...defaultConfig, ...config }

  // Validate required fields
  if (!merged.api.baseUrl) {
    throw new Error('API base URL is required')
  }

  if (merged.api.timeout <= 0) {
    throw new Error('API timeout must be positive')
  }

  if (merged.cache.staleTime < 0) {
    throw new Error('Cache stale time must be non-negative')
  }

  if (merged.sync.batchSize <= 0) {
    throw new Error('Sync batch size must be positive')
  }

  return merged
}

// Export current configuration
export const config = getConfig()

// Type exports
export type { DatabaseConfig }
