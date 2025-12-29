import { createCollection } from '@tanstack/react-db'
import { queryCollectionOptions } from '@tanstack/query-db-collection'
import { hotelSchema } from './schema'
import { loadHotelsFromFile } from './file-loader'
import { queryClient } from './setup'
import type { Hotel } from './schema'

// Hotel collection with file-based sync
export const hotelCollection = createCollection(
  queryCollectionOptions({
    queryKey: ['hotels', 'file-sync'],
    queryFn: async () => await loadHotelsFromFile(),
    queryClient: queryClient,
    getKey: (hotel: Hotel) => hotel.id,
    staleTime: 5 * 60 * 1000, // 5 minutes (static file)
    refetchOnWindowFocus: false, // File won't change during session
    retry: 1, // Minimal retry for file loading
  })
)

// Collection utilities for direct manipulation
export const hotelCollectionUtils = hotelCollection.utils

// Helper functions for hotel operations (in-memory only)
export const hotelOperations = {
  // Create a new hotel (in-memory)
  create: async (hotelData: Parameters<typeof hotelSchema.parse>[0]) => {
    const validated = hotelSchema.parse(hotelData)
    hotelCollectionUtils.writeInsert(validated)
    return validated
  },

  // Update a hotel (in-memory)
  update: async (id: string, updates: Partial<Hotel>) => {
    const existing = await hotelOperations.get(id)
    if (!existing) {
      throw new Error(`Hotel ${id} not found`)
    }

    const updated = { ...existing, ...updates, updatedAt: new Date() }
    hotelCollectionUtils.writeUpdate(updated)
    return updated
  },

  // Delete a hotel (in-memory)
  delete: async (id: string) => {
    hotelCollectionUtils.writeDelete(id)
  },

  // Get a single hotel from cache
  get: async (id: string) => {
    const data = queryClient.getQueryData<Array<Hotel>>(['hotels', 'file-sync'])
    return data?.find((h) => h.id === id)
  },

  // Get all hotels from cache
  getAll: async () => {
    const data = queryClient.getQueryData<Array<Hotel>>(['hotels', 'file-sync'])
    return data || []
  },
}

// Utility function for manually refetching data
export const refetchHotels = () => {
  return hotelCollectionUtils.refetch()
}

// Collection utilities - use the hooks for querying instead
export const hotelUtils = {
  // These are deprecated - use the hooks from hooks.ts instead
  // For example: useHotelsByType, useHotelsByLocation, etc.
}
