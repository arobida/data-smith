import { config } from './config'
import { hotelSchema } from './schema'
import type { Hotel } from './schema'

// API Response types
interface ApiResponse<T> {
  data: T
  success: boolean
  message?: string
  error?: string
}

interface PaginatedResponse<T> {
  data: Array<T>
  pagination: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
  success: boolean
  message?: string
}

// API Error class
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

// Request interceptor for adding auth headers, etc.
const requestInterceptor = (request: Request): Request => {
  const token = localStorage.getItem('auth_token')

  if (token) {
    request.headers.set('Authorization', `Bearer ${token}`)
  }

  // Add request ID for tracking
  request.headers.set('X-Request-ID', crypto.randomUUID())

  return request
}

// Response interceptor for error handling, etc.
const responseInterceptor = async (response: Response): Promise<Response> => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new ApiError(
      errorData.message || `HTTP ${response.status}: ${response.statusText}`,
      response.status,
      errorData.code,
    )
  }

  return response
}

// Retry logic with exponential backoff
const fetchWithRetry = async (
  url: string,
  options: RequestInit,
  retries = config.errorHandling.maxRetries,
): Promise<Response> => {
  try {
    const request = new Request(url, options)
    const interceptedRequest = requestInterceptor(request)
    const response = await fetch(interceptedRequest)
    return await responseInterceptor(response)
  } catch (error) {
    if (retries > 0 && error instanceof ApiError && error.status >= 500) {
      const delay = config.errorHandling.exponentialBackoff
        ? Math.pow(2, config.errorHandling.maxRetries - retries) *
          config.errorHandling.retryDelay
        : config.errorHandling.retryDelay

      await new Promise((resolve) => setTimeout(resolve, delay))
      return fetchWithRetry(url, options, retries - 1)
    }
    throw error
  }
}

// Hotel API adapter
export const hotelApi = {
  // Get all hotels with optional filters and pagination
  async getAll(filters?: {
    city?: string
    countryCode?: string
    type?: string
    minPrice?: number
    maxPrice?: number
    minRating?: number
    amenities?: Array<string>
    page?: number
    pageSize?: number
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
  }): Promise<PaginatedResponse<Hotel>> {
    const url = new URL(`${config.api.baseUrl}/hotels`)

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (Array.isArray(value)) {
            value.forEach((v) => url.searchParams.append(key, String(v)))
          } else {
            url.searchParams.set(key, String(value))
          }
        }
      })
    }

    const response = await fetchWithRetry(url.toString(), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    const result: PaginatedResponse<any> = await response.json()

    // Validate and transform each hotel
    const validatedHotels = result.data.map((hotelData) =>
      hotelSchema.parse(hotelData),
    )

    return {
      ...result,
      data: validatedHotels,
    }
  },

  // Get single hotel by ID
  async getById(id: string): Promise<ApiResponse<Hotel>> {
    const response = await fetchWithRetry(
      `${config.api.baseUrl}/hotels/${id}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      },
    )

    const result: ApiResponse<any> = await response.json()

    // Validate and transform the hotel
    const validatedHotel = hotelSchema.parse(result.data)

    return {
      ...result,
      data: validatedHotel,
    }
  },

  // Create new hotel
  async create(hotel: Partial<Hotel>): Promise<ApiResponse<Hotel>> {
    // Serialize dates for API
    const serializedHotel = {
      ...hotel,
      createdAt:
        hotel.createdAt instanceof Date
          ? hotel.createdAt.toISOString()
          : hotel.createdAt,
      updatedAt:
        hotel.updatedAt instanceof Date
          ? hotel.updatedAt.toISOString()
          : hotel.updatedAt,
      availability: hotel.availability
        ? {
            ...hotel.availability,
            checkIn: hotel.availability.checkIn,
            checkOut: hotel.availability.checkOut,
          }
        : undefined,
    }

    const response = await fetchWithRetry(`${config.api.baseUrl}/hotels`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(serializedHotel),
    })

    const result: ApiResponse<any> = await response.json()

    // Validate and transform the created hotel
    const validatedHotel = hotelSchema.parse(result.data)

    return {
      ...result,
      data: validatedHotel,
    }
  },

  // Update hotel
  async update(
    id: string,
    updates: Partial<Hotel>,
  ): Promise<ApiResponse<Hotel>> {
    // Serialize dates for API
    const serializedUpdates = {
      ...updates,
      updatedAt: new Date().toISOString(),
      createdAt:
        updates.createdAt instanceof Date
          ? updates.createdAt.toISOString()
          : updates.createdAt,
      availability: updates.availability
        ? {
            ...updates.availability,
            checkIn: updates.availability.checkIn,
            checkOut: updates.availability.checkOut,
          }
        : undefined,
    }

    const response = await fetchWithRetry(
      `${config.api.baseUrl}/hotels/${id}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(serializedUpdates),
      },
    )

    const result: ApiResponse<any> = await response.json()

    // Validate and transform the updated hotel
    const validatedHotel = hotelSchema.parse(result.data)

    return {
      ...result,
      data: validatedHotel,
    }
  },

  // Delete hotel
  async delete(id: string): Promise<ApiResponse<void>> {
    const response = await fetchWithRetry(
      `${config.api.baseUrl}/hotels/${id}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      },
    )

    return await response.json()
  },

  // Bulk operations
  async bulkCreate(
    hotels: Array<Partial<Hotel>>,
  ): Promise<ApiResponse<Array<Hotel>>> {
    const serializedHotels = hotels.map((hotel) => ({
      ...hotel,
      createdAt:
        hotel.createdAt instanceof Date
          ? hotel.createdAt.toISOString()
          : hotel.createdAt,
      updatedAt:
        hotel.updatedAt instanceof Date
          ? hotel.updatedAt.toISOString()
          : hotel.updatedAt,
      availability: hotel.availability
        ? {
            ...hotel.availability,
            checkIn: hotel.availability.checkIn,
            checkOut: hotel.availability.checkOut,
          }
        : undefined,
    }))

    const response = await fetchWithRetry(`${config.api.baseUrl}/hotels/bulk`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ hotels: serializedHotels }),
    })

    const result: ApiResponse<Array<any>> = await response.json()

    // Validate and transform each hotel
    const validatedHotels = result.data.map((hotelData) =>
      hotelSchema.parse(hotelData),
    )

    return {
      ...result,
      data: validatedHotels,
    }
  },

  // Search hotels
  async search(
    query: string,
    filters?: {
      city?: string
      countryCode?: string
      type?: string
      minPrice?: number
      maxPrice?: number
      minRating?: number
      amenities?: Array<string>
    },
  ): Promise<PaginatedResponse<Hotel>> {
    const url = new URL(`${config.api.baseUrl}/hotels/search`)
    url.searchParams.set('q', query)

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (Array.isArray(value)) {
            value.forEach((v) => url.searchParams.append(key, String(v)))
          } else {
            url.searchParams.set(key, String(value))
          }
        }
      })
    }

    const response = await fetchWithRetry(url.toString(), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    const result: PaginatedResponse<any> = await response.json()

    // Validate and transform each hotel
    const validatedHotels = result.data.map((hotelData) =>
      hotelSchema.parse(hotelData),
    )

    return {
      ...result,
      data: validatedHotels,
    }
  },

  // Get hotel statistics
  async getStats(): Promise<
    ApiResponse<{
      total: number
      byType: Record<string, number>
      byCountry: Record<string, number>
      averagePrice: number
      averageRating: number
    }>
  > {
    const response = await fetchWithRetry(
      `${config.api.baseUrl}/hotels/stats`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      },
    )

    return await response.json()
  },
}

// Mock API adapter for development/testing
export const mockHotelApi = {
  async getAll(filters?: any): Promise<PaginatedResponse<Hotel>> {
    // Generate mock data based on filters
    const mockHotels: Array<Hotel> = Array.from({ length: 50 }, (_, i) => ({
      id: `hotel-${i + 1}`,
      title: `Luxury Hotel ${i + 1}`,
      type: ['hotel', 'apartment', 'resort', 'bnb'][i % 4] as Hotel['type'],
      location: {
        city: ['New York', 'London', 'Paris', 'Tokyo', 'Sydney'][i % 5],
        countryCode: ['US', 'GB', 'FR', 'JP', 'AU'][i % 5],
        coordinates: {
          lat: 40.7128 + (Math.random() - 0.5) * 10,
          lng: -74.006 + (Math.random() - 0.5) * 10,
        },
      },
      rating: {
        score: 3.5 + Math.random() * 2.5,
        count: Math.floor(Math.random() * 500) + 10,
      },
      pricePreview: {
        currency: 'USD',
        nightly: 50 + Math.random() * 200,
        total: (50 + Math.random() * 200) * 3,
        nights: 3,
      },
      description: `A beautiful hotel with excellent amenities and service.`,
      amenities: {
        freeWifi: Math.random() > 0.3,
        airConditioning: Math.random() > 0.4,
        kitchen: Math.random() > 0.6,
        parking: Math.random() > 0.5,
        petsAllowed: Math.random() > 0.7,
        tv: Math.random() > 0.2,
        washingMachine: Math.random() > 0.6,
        balconyTerrace: Math.random() > 0.4,
        seaView: Math.random() > 0.8,
      },
      tags: ['luxury', 'family-friendly', 'business', 'romantic'].slice(
        0,
        Math.floor(Math.random() * 3) + 1,
      ),
      createdAt: new Date(),
      updatedAt: new Date(),
    }))

    // Apply filters
    let filtered = mockHotels

    if (filters?.city) {
      filtered = filtered.filter((h) =>
        h.location.city.toLowerCase().includes(filters.city.toLowerCase()),
      )
    }

    if (filters?.type) {
      filtered = filtered.filter((h) => h.type === filters.type)
    }

    if (filters?.minPrice !== undefined) {
      filtered = filtered.filter(
        (h) => h.pricePreview.total >= filters.minPrice,
      )
    }

    if (filters?.maxPrice !== undefined) {
      filtered = filtered.filter(
        (h) => h.pricePreview.total <= filters.maxPrice,
      )
    }

    if (filters?.minRating !== undefined) {
      filtered = filtered.filter((h) => h.rating.score >= filters.minRating)
    }

    // Pagination
    const page = filters?.page || 1
    const pageSize = filters?.pageSize || 20
    const start = (page - 1) * pageSize
    const end = start + pageSize
    const paginated = filtered.slice(start, end)

    return {
      data: paginated,
      pagination: {
        page,
        pageSize,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / pageSize),
      },
      success: true,
    }
  },

  async getById(id: string): Promise<ApiResponse<Hotel>> {
    const all = await this.getAll()
    const hotel = all.data.find((h) => h.id === id)

    if (!hotel) {
      throw new ApiError('Hotel not found', 404)
    }

    return {
      data: hotel,
      success: true,
    }
  },

  async create(hotel: Partial<Hotel>): Promise<ApiResponse<Hotel>> {
    const newHotel: Hotel = {
      ...(hotel as Hotel),
      id: `hotel-${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    return {
      data: newHotel,
      success: true,
    }
  },

  async update(
    id: string,
    updates: Partial<Hotel>,
  ): Promise<ApiResponse<Hotel>> {
    const existing = await this.getById(id)
    const updated: Hotel = {
      ...existing.data,
      ...updates,
      updatedAt: new Date(),
    }

    return {
      data: updated,
      success: true,
    }
  },

  async delete(id: string): Promise<ApiResponse<void>> {
    return {
      data: undefined,
      success: true,
    }
  },

  async search(
    query: string,
    filters?: any,
  ): Promise<PaginatedResponse<Hotel>> {
    const all = await this.getAll(filters)
    const filtered = all.data.filter(
      (h) =>
        h.title.toLowerCase().includes(query.toLowerCase()) ||
        (h.description &&
          h.description.toLowerCase().includes(query.toLowerCase())),
    )

    return {
      ...all,
      data: filtered,
    }
  },
}

// Export the appropriate API adapter based on environment
export const api =
  process.env.NODE_ENV === 'development' ? mockHotelApi : hotelApi
