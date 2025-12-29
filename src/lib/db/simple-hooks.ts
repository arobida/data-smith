import { useQuery } from '@tanstack/react-query'
import { queryClient } from './setup'
import { loadHotelsFromFile } from './file-loader'
import type { Hotel } from './schema'

// Simple hooks that work with queryCollectionOptions
export const useHotels = () => {
  return useQuery<Array<Hotel>>({
    queryKey: ['hotels', 'file-sync'],
    queryFn: loadHotelsFromFile,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  })
}

export const useHotel = (id: string) => {
  const { data: hotels } = useHotels()

  return useQuery<Hotel | undefined>({
    queryKey: ['hotels', 'file-sync', id],
    queryFn: async () => {
      return hotels?.find((h) => h.id === id)
    },
    enabled: !!id && !!hotels,
  })
}

export const useHotelSearch = (params: {
  query?: string
  city?: string
  minPrice?: number
  maxPrice?: number
  minRating?: number
  amenities?: Array<string>
  sortBy?: 'price' | 'rating'
  sortOrder?: 'asc' | 'desc'
}) => {
  const { data: hotels } = useHotels()

  return useQuery<Array<Hotel>>({
    queryKey: ['hotels', 'search', params],
    queryFn: async () => {
      let data = [...(hotels || [])]

      // Apply filters
      if (params.query) {
        const query = params.query.toLowerCase()
        data = data.filter(
          (h) =>
            h.title.toLowerCase().includes(query) ||
            h.description?.toLowerCase().includes(query)
        )
      }

      if (params.city) {
        data = data.filter(
          (h) => h.location.city.toLowerCase() === params.city?.toLowerCase()
        )
      }

      if (params.minPrice !== undefined && params.minPrice > 0) {
        data = data.filter((h) => h.pricePreview.nightly >= params.minPrice!)
      }

      if (params.maxPrice !== undefined && params.maxPrice < 1000) {
        data = data.filter((h) => h.pricePreview.nightly <= params.maxPrice!)
      }

      if (params.minRating !== undefined && params.minRating > 0) {
        data = data.filter((h) => (h.rating?.score || 0) >= params.minRating!)
      }

      // Apply sorting
      if (params.sortBy === 'price') {
        data.sort((a, b) =>
          params.sortOrder === 'asc'
            ? a.pricePreview.nightly - b.pricePreview.nightly
            : b.pricePreview.nightly - a.pricePreview.nightly
        )
      } else if (params.sortBy === 'rating') {
        data.sort((a, b) =>
          params.sortOrder === 'asc'
            ? (a.rating?.score || 0) - (b.rating?.score || 0)
            : (b.rating?.score || 0) - (a.rating?.score || 0)
        )
      }

      return data
    },
    enabled: !!hotels,
  })
}

export const usePaginatedHotels = (page: number, pageSize: number) => {
  const { data: hotels } = useHotels()

  return useQuery<Array<Hotel>>({
    queryKey: ['hotels', 'paginated', page, pageSize],
    queryFn: async () => {
      const data = hotels || []
      const start = (page - 1) * pageSize
      const end = start + pageSize
      return data.slice(start, end)
    },
    enabled: !!hotels,
  })
}
