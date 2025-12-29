// Main database exports
export { hotelCollection, hotelOperations, hotelUtils } from './collections'
export * from './schema'
// Use simplified hooks that work with file-based sync
export * from './simple-hooks'

// Re-export commonly used types
export type {
  Hotel,
  Location,
  Rating,
  Price,
  Image,
  Amenities,
  Details,
  Policies,
  Offer,
  Availability,
  AccommodationType,
  BedType,
  Bed,
  CancellationPolicy,
} from './schema'

// Utility functions for working with the database
export const db = {
  // Collection access
  get hotels() {
    return hotelCollection
  },

  // Operations
  get operations() {
    return {
      hotels: hotelOperations,
    }
  },

  // Utilities
  get utils() {
    return {
      hotels: hotelUtils,
    }
  },
}

// Default export for convenience
export default db
