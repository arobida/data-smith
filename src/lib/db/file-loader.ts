import {  hotelSchema } from './schema'
import type {Hotel} from './schema';

interface FileRecord {
  id: string
  createdAt: string
  data: unknown
}

/**
 * Loads hotels from the static JSON file and transforms them for use
 * in the Collection. Unwraps the .data property and validates each hotel.
 */
export async function loadHotelsFromFile(): Promise<Array<Hotel>> {
  let records: Array<FileRecord> = []

  try {
    const response = await fetch('/fake-data/hotels.json')
    if (!response.ok) {
      throw new Error(`Failed to fetch hotels: ${response.statusText}`)
    }
    records = await response.json()
  } catch (error) {
    console.error('Failed to load hotels from file:', error)

    // Provide helpful error messages
    if (error instanceof SyntaxError) {
      throw new Error('Hotels data file contains invalid JSON')
    }

    // Return empty array for missing file (graceful degradation)
    console.warn('Hotels data file not found, returning empty array')
    return []
  }

  const hotels: Array<Hotel> = []
  const errors: Array<{ id: string; error: unknown }> = []

  for (const record of records) {
    try {
      // Extract hotel data from wrapper
      const hotelData = record.data

      // Validate with Zod schema
      const validated = hotelSchema.parse(hotelData)
      hotels.push(validated)
    } catch (error) {
      errors.push({ id: record.id, error })
      console.warn(`Failed to parse hotel ${record.id}:`, error)
    }
  }

  if (errors.length > 0) {
    console.warn(
      `Loaded ${hotels.length} hotels with ${errors.length} validation errors`,
    )
  }

  return hotels
}
