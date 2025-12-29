import { z } from 'zod'

// Base definitions for common types
export const currencyCodeSchema = z
  .string()
  .regex(/^[A-Z]{3}$/, 'Must be a valid ISO 4217 currency code')
export const countryCodeSchema = z
  .string()
  .regex(/^[A-Z]{2}$/, 'Must be a valid ISO 3166-1 alpha-2 country code')

// Location schema
export const locationSchema = z.object({
  city: z.string().min(1, 'City is required'),
  countryCode: countryCodeSchema,
  distanceToBeachMinutes: z.number().int().min(0).optional(),
  coordinates: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),
})

// Rating schema
export const ratingSchema = z.object({
  score: z.number().min(0).max(10),
  count: z.number().int().min(0),
})

// Price schema
export const priceSchema = z.object({
  currency: currencyCodeSchema,
  nightly: z.number().min(0),
  total: z.number().min(0),
  nights: z.number().int().min(1),
  includesTax: z.boolean().optional(),
  notes: z.string().optional(),
})

// Image schema
export const imageSchema = z.object({
  url: z.string().url('Must be a valid URL'),
  caption: z.string().optional(),
  width: z.number().int().min(1).optional(),
  height: z.number().int().min(1).optional(),
})

// Amenities schema
export const amenitiesSchema = z.object({
  freeWifi: z.boolean().optional(),
  airConditioning: z.boolean().optional(),
  kitchen: z.boolean().optional(),
  parking: z.boolean().optional(),
  petsAllowed: z.boolean().optional(),
  tv: z.boolean().optional(),
  washingMachine: z.boolean().optional(),
  balconyTerrace: z.boolean().optional(),
  seaView: z.boolean().optional(),
})

// Details schema
export const bedTypeSchema = z.enum([
  'twin',
  'full',
  'queen',
  'king',
  'sofa_bed',
  'bunk',
  'futon',
  'crib',
  'other',
])

export const bedSchema = z.object({
  type: bedTypeSchema,
  count: z.number().int().min(1),
})

export const detailsSchema = z.object({
  floorAreaSqft: z.number().int().min(1).optional(),
  bedrooms: z.number().int().min(0).optional(),
  bathrooms: z.number().min(0).optional(),
  beds: z.array(bedSchema).optional(),
})

// Policies schema
export const timePatternSchema = z
  .string()
  .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, 'Must be in HH:MM format')

export const cancellationPolicySchema = z.enum([
  'flexible',
  'moderate',
  'strict',
  'non_refundable',
  'provider_specific',
])

export const policiesSchema = z.object({
  smokingAllowed: z.boolean().optional(),
  petsAllowed: z.boolean().optional(),
  checkInWindow: z
    .object({
      from: timePatternSchema,
      to: timePatternSchema,
    })
    .optional(),
  checkOutWindow: z
    .object({
      from: timePatternSchema,
      to: timePatternSchema,
    })
    .optional(),
  cancellationPolicy: cancellationPolicySchema.optional(),
})

// Offer schema
export const offerSchema = z.object({
  provider: z.string().min(1, 'Provider name is required'),
  url: z.string().url('Must be a valid URL'),
  instantBooking: z.boolean().optional(),
  pricing: z.object({
    currency: currencyCodeSchema,
    nightly: z.number().min(0).optional(),
    total: z.number().min(0),
    nights: z.number().int().min(1),
  }),
})

// Availability schema
export const availabilitySchema = z.object({
  checkIn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be in YYYY-MM-DD format')
    .optional(),
  checkOut: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be in YYYY-MM-DD format')
    .optional(),
  nights: z.number().int().min(1).optional(),
})

// Accommodation type enum
export const accommodationTypeSchema = z.enum([
  'apartment',
  'entire_home',
  'private_room',
  'hotel',
  'house',
  'studio',
  'guesthouse',
  'bnb',
  'hostel',
  'resort',
  'other',
])

// Main hotel/accommodation schema
export const hotelSchema = z.object({
  id: z.string().min(1, 'ID is required'),
  title: z.string().min(1, 'Title is required'),
  type: accommodationTypeSchema,
  location: locationSchema,
  rating: ratingSchema.optional(),
  pricePreview: priceSchema,
  image: imageSchema.optional(),
  tags: z
    .array(z.string().min(1))
    .refine((tags) => new Set(tags).size === tags.length, {
      message: 'Tags must be unique',
    })
    .optional(),
  availability: availabilitySchema.optional(),
  amenities: amenitiesSchema.optional(),
  details: detailsSchema.optional(),
  policies: policiesSchema.optional(),
  offers: z.array(offerSchema).optional(),
  description: z.string().optional(),

  // Timestamps for tracking
  createdAt: z
    .union([z.string(), z.date()])
    .transform((val) => (typeof val === 'string' ? new Date(val) : val))
    .default(() => new Date()),
  updatedAt: z
    .union([z.string(), z.date()])
    .transform((val) => (typeof val === 'string' ? new Date(val) : val))
    .default(() => new Date()),
})

// Type exports
export type Hotel = z.infer<typeof hotelSchema>
export type Location = z.infer<typeof locationSchema>
export type Rating = z.infer<typeof ratingSchema>
export type Price = z.infer<typeof priceSchema>
export type Image = z.infer<typeof imageSchema>
export type Amenities = z.infer<typeof amenitiesSchema>
export type Details = z.infer<typeof detailsSchema>
export type Policies = z.infer<typeof policiesSchema>
export type Offer = z.infer<typeof offerSchema>
export type Availability = z.infer<typeof availabilitySchema>
export type AccommodationType = z.infer<typeof accommodationTypeSchema>
export type BedType = z.infer<typeof bedTypeSchema>
export type Bed = z.infer<typeof bedSchema>
export type CancellationPolicy = z.infer<typeof cancellationPolicySchema>

// Helper functions for creating hotels
export const createHotel = (data: z.input<typeof hotelSchema>) => {
  return hotelSchema.parse(data)
}

export const createHotelPartial = (
  data: Partial<z.input<typeof hotelSchema>>,
) => {
  return hotelSchema.partial().parse(data)
}

// Validation helpers
export const validateHotel = (data: unknown) => {
  try {
    const hotel = hotelSchema.parse(data)
    return { success: true, data: hotel }
  } catch (error) {
    return { success: false, error }
  }
}

export const validateHotelPartial = (data: unknown) => {
  try {
    const hotel = hotelSchema.partial().parse(data)
    return { success: true, data: hotel }
  } catch (error) {
    return { success: false, error }
  }
}
