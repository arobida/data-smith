import { useLiveQuery, useLiveSuspenseQuery } from '@tanstack/react-db'
import { hotelCollection } from './collections'
import type { Hotel } from './schema'

// Basic hotel query hooks
export const useHotels = () => {
  return useLiveQuery((q) =>
    q.from({ hotel: hotelCollection }).select(({ hotel }) => ({
      id: hotel.id,
      title: hotel.title,
      type: hotel.type,
      location: hotel.location,
      rating: hotel.rating,
      pricePreview: hotel.pricePreview,
      image: hotel.image,
      tags: hotel.tags,
      amenities: hotel.amenities,
      description: hotel.description,
      createdAt: hotel.createdAt,
      updatedAt: hotel.updatedAt,
    })),
  )
}

export const useHotelsSuspense = () => {
  return useLiveSuspenseQuery((q) =>
    q.from({ hotel: hotelCollection }).select(({ hotel }) => ({
      id: hotel.id,
      title: hotel.title,
      type: hotel.type,
      location: hotel.location,
      rating: hotel.rating,
      pricePreview: hotel.pricePreview,
      image: hotel.image,
      tags: hotel.tags,
      amenities: hotel.amenities,
      description: hotel.description,
      createdAt: hotel.createdAt,
      updatedAt: hotel.updatedAt,
    })),
  )
}

// Get single hotel by ID
export const useHotel = (id: string) => {
  return useLiveQuery((q) =>
    q
      .from({ hotel: hotelCollection })
      .where(({ hotel }) => hotel.id === id)
      .select(({ hotel }) => hotel)
      .single(),
  )
}

export const useHotelSuspense = (id: string) => {
  return useLiveSuspenseQuery((q) =>
    q
      .from({ hotel: hotelCollection })
      .where(({ hotel }) => hotel.id === id)
      .select(({ hotel }) => hotel)
      .single(),
  )
}

// Filtered hotel queries
export const useHotelsByType = (type: Hotel['type']) => {
  return useLiveQuery((q) =>
    q
      .from({ hotel: hotelCollection })
      .where(({ hotel }) => hotel.type === type)
      .select(({ hotel }) => ({
        id: hotel.id,
        title: hotel.title,
        type: hotel.type,
        location: hotel.location,
        rating: hotel.rating,
        pricePreview: hotel.pricePreview,
        image: hotel.image,
        tags: hotel.tags,
        amenities: hotel.amenities,
        description: hotel.description,
      })),
  )
}

export const useHotelsByLocation = (city: string, countryCode?: string) => {
  return useLiveQuery((q) =>
    q
      .from({ hotel: hotelCollection })
      .where(({ hotel }) => {
        const cityMatch =
          hotel.location.city.toLowerCase() === city.toLowerCase()
        const countryMatch =
          !countryCode || hotel.location.countryCode === countryCode
        return cityMatch && countryMatch
      })
      .select(({ hotel }) => ({
        id: hotel.id,
        title: hotel.title,
        type: hotel.type,
        location: hotel.location,
        rating: hotel.rating,
        pricePreview: hotel.pricePreview,
        image: hotel.image,
        tags: hotel.tags,
        amenities: hotel.amenities,
        description: hotel.description,
      })),
  )
}

export const useHotelsByPriceRange = (minPrice: number, maxPrice: number) => {
  return useLiveQuery((q) =>
    q
      .from({ hotel: hotelCollection })
      .where(({ hotel }) => {
        const price = hotel.pricePreview.total
        return price >= minPrice && price <= maxPrice
      })
      .select(({ hotel }) => ({
        id: hotel.id,
        title: hotel.title,
        type: hotel.type,
        location: hotel.location,
        rating: hotel.rating,
        pricePreview: hotel.pricePreview,
        image: hotel.image,
        tags: hotel.tags,
        amenities: hotel.amenities,
        description: hotel.description,
      })),
  )
}

export const useHotelsByRating = (minRating: number) => {
  return useLiveQuery((q) =>
    q
      .from({ hotel: hotelCollection })
      .where(({ hotel }) => hotel.rating && hotel.rating.score >= minRating)
      .select(({ hotel }) => ({
        id: hotel.id,
        title: hotel.title,
        type: hotel.type,
        location: hotel.location,
        rating: hotel.rating,
        pricePreview: hotel.pricePreview,
        image: hotel.image,
        tags: hotel.tags,
        amenities: hotel.amenities,
        description: hotel.description,
      })),
  )
}

export const useHotelsByAmenities = (
  requiredAmenities: Array<keyof Hotel['amenities']>,
) => {
  return useLiveQuery((q) =>
    q
      .from({ hotel: hotelCollection })
      .where(({ hotel }) => {
        if (!hotel.amenities) return false
        return requiredAmenities.every(
          (amenity) => hotel.amenities?.[amenity] === true,
        )
      })
      .select(({ hotel }) => ({
        id: hotel.id,
        title: hotel.title,
        type: hotel.type,
        location: hotel.location,
        rating: hotel.rating,
        pricePreview: hotel.pricePreview,
        image: hotel.image,
        tags: hotel.tags,
        amenities: hotel.amenities,
        description: hotel.description,
      })),
  )
}

// Sorted queries
export const useHotelsSortedByPrice = (ascending = true) => {
  return useLiveQuery((q) =>
    q
      .from({ hotel: hotelCollection })
      .orderBy(
        ({ hotel }) => hotel.pricePreview.total,
        ascending ? 'asc' : 'desc',
      )
      .select(({ hotel }) => ({
        id: hotel.id,
        title: hotel.title,
        type: hotel.type,
        location: hotel.location,
        rating: hotel.rating,
        pricePreview: hotel.pricePreview,
        image: hotel.image,
        tags: hotel.tags,
        amenities: hotel.amenities,
        description: hotel.description,
      })),
  )
}

export const useHotelsSortedByRating = (ascending = false) => {
  return useLiveQuery((q) =>
    q
      .from({ hotel: hotelCollection })
      .where(({ hotel }) => hotel.rating !== null)
      .orderBy(({ hotel }) => hotel.rating.score, ascending ? 'asc' : 'desc')
      .select(({ hotel }) => ({
        id: hotel.id,
        title: hotel.title,
        type: hotel.type,
        location: hotel.location,
        rating: hotel.rating,
        pricePreview: hotel.pricePreview,
        image: hotel.image,
        tags: hotel.tags,
        amenities: hotel.amenities,
        description: hotel.description,
      })),
  )
}

// Complex search query
export const useHotelSearch = (searchParams: {
  query?: string
  type?: Hotel['type']
  city?: string
  countryCode?: string
  minPrice?: number
  maxPrice?: number
  minRating?: number
  amenities?: Array<keyof Hotel['amenities']>
  sortBy?: 'price' | 'rating' | 'name'
  sortOrder?: 'asc' | 'desc'
}) => {
  return useLiveQuery((q) => {
    let query = q.from({ hotel: hotelCollection })

    // Text search in title and description
    if (searchParams.query) {
      const searchLower = searchParams.query.toLowerCase()
      query = query.where(
        ({ hotel }) =>
          hotel.title.toLowerCase().includes(searchLower) ||
          (hotel.description &&
            hotel.description.toLowerCase().includes(searchLower)),
      )
    }

    // Filter by type
    if (searchParams.type) {
      query = query.where(({ hotel }) => hotel.type === searchParams.type)
    }

    // Filter by location
    if (searchParams.city) {
      const cityLower = searchParams.city.toLowerCase()
      query = query.where(({ hotel }) =>
        hotel.location.city.toLowerCase().includes(cityLower),
      )
    }

    if (searchParams.countryCode) {
      query = query.where(
        ({ hotel }) => hotel.location.countryCode === searchParams.countryCode,
      )
    }

    // Filter by price range
    if (
      searchParams.minPrice !== undefined ||
      searchParams.maxPrice !== undefined
    ) {
      query = query.where(({ hotel }) => {
        const price = hotel.pricePreview.total
        const minMatch =
          searchParams.minPrice === undefined || price >= searchParams.minPrice
        const maxMatch =
          searchParams.maxPrice === undefined || price <= searchParams.maxPrice
        return minMatch && maxMatch
      })
    }

    // Filter by rating
    if (searchParams.minRating !== undefined) {
      query = query.where(
        ({ hotel }) =>
          hotel.rating && hotel.rating.score >= searchParams.minRating,
      )
    }

    // Filter by amenities
    if (searchParams.amenities && searchParams.amenities.length > 0) {
      query = query.where(({ hotel }) => {
        if (!hotel.amenities) return false
        return searchParams.amenities!.every(
          (amenity) => hotel.amenities?.[amenity] === true,
        )
      })
    }

    // Sort results
    if (searchParams.sortBy) {
      const order = searchParams.sortOrder || 'asc'
      query = query.orderBy(({ hotel }) => {
        switch (searchParams.sortBy) {
          case 'price':
            return hotel.pricePreview.total
          case 'rating':
            return hotel.rating?.score || 0
          case 'name':
            return hotel.title
          default:
            return hotel.title
        }
      }, order)
    }

    return query.select(({ hotel }) => ({
      id: hotel.id,
      title: hotel.title,
      type: hotel.type,
      location: hotel.location,
      rating: hotel.rating,
      pricePreview: hotel.pricePreview,
      image: hotel.image,
      tags: hotel.tags,
      amenities: hotel.amenities,
      description: hotel.description,
    }))
  })
}

// Pagination hook
export const usePaginatedHotels = (page = 1, pageSize = 20) => {
  return useLiveQuery((q) => {
    const offset = (page - 1) * pageSize

    return q
      .from({ hotel: hotelCollection })
      .offset(offset)
      .limit(pageSize)
      .select(({ hotel }) => ({
        id: hotel.id,
        title: hotel.title,
        type: hotel.type,
        location: hotel.location,
        rating: hotel.rating,
        pricePreview: hotel.pricePreview,
        image: hotel.image,
        tags: hotel.tags,
        amenities: hotel.amenities,
        description: hotel.description,
      }))
  })
}
