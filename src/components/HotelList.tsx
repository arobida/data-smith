import React, { useCallback, useState } from 'react'
import { Car, Coffee, Dumbbell, MapPin, Star, Wifi } from 'lucide-react'
import { HOTEL_IMAGE_FALLBACK } from './hotel-image-fallback'
import {
  hotelOperations,
  useHotelSearch,
  useHotels,
  usePaginatedHotels,
} from '@/lib/db'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface HotelListProps {
  searchQuery?: string
  onHotelSelect?: (hotelId: string) => void
  fallbackHotels?: Array<any> | null // Hotels from fallback generation
}

export const HotelList: React.FC<HotelListProps> = ({
  searchQuery = '',
  onHotelSelect,
  fallbackHotels = null,
}) => {
  // Basic hotel data
  const { data: hotels, isLoading: isLoadingHotels } = useHotels()

  // Search functionality
  const [searchParams, setSearchParams] = useState({
    query: searchQuery,
    city: '',
    minPrice: 0,
    maxPrice: 1000,
    minRating: 0,
    amenities: [] as Array<string>,
    sortBy: 'price' as const,
    sortOrder: 'asc' as const,
  })

  const { data: searchResults, isLoading: isSearching } =
    useHotelSearch(searchParams)

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10
  const { data: paginatedHotels, isLoading: isLoadingPaginated } =
    usePaginatedHotels(currentPage, pageSize)

  // Use fallback hotels if provided, otherwise use regular data
  const displayHotels = fallbackHotels
    ? fallbackHotels.map((h) => h.data) // Extract data from wrapper
    : searchQuery || searchParams.city || searchParams.minPrice > 0
      ? searchResults
      : paginatedHotels

  const isLoading =
    !fallbackHotels && (isLoadingHotels || isSearching || isLoadingPaginated)

  const handleSearchChange = useCallback(
    (field: keyof typeof searchParams, value: any) => {
      setSearchParams((prev) => ({ ...prev, [field]: value }))
      setCurrentPage(1) // Reset to first page when searching
    },
    [],
  )

  const handleHotelAction = useCallback(
    async (action: string, hotelId: string) => {
      try {
        switch (action) {
          case 'delete':
            if (confirm('Are you sure you want to delete this hotel?')) {
              await hotelOperations.delete(hotelId)
            }
            break
          case 'toggle-favorite':
            // This would require extending the schema to include a favorite field
            console.log('Toggle favorite for hotel:', hotelId)
            break
          default:
            if (onHotelSelect) {
              onHotelSelect(hotelId)
            }
        }
      } catch (error) {
        console.error(`Failed to ${action} hotel:`, error)
        alert(`Failed to ${action} hotel. Please try again.`)
      }
    },
    [onHotelSelect],
  )

  const getAmenityIcon = (amenity: string) => {
    switch (amenity) {
      case 'freeWifi':
        return <Wifi className="w-4 h-4" />
      case 'parking':
        return <Car className="w-4 h-4" />
      case 'gym':
        return <Dumbbell className="w-4 h-4" />
      case 'breakfast':
        return <Coffee className="w-4 h-4" />
      default:
        return null
    }
  }

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(price)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading hotels...</p>
        </div>
      </div>
    )
  }

  if (!displayHotels || displayHotels.length === 0) {
    return (
      <div className="text-center p-8">
        <p className="text-gray-600 mb-4">
          No hotels found matching your criteria.
        </p>
        <Button
          variant="outline"
          onClick={() =>
            setSearchParams({
              query: '',
              city: '',
              minPrice: 0,
              maxPrice: 1000,
              minRating: 0,
              amenities: [],
              sortBy: 'price',
              sortOrder: 'asc',
            })
          }
        >
          Clear Filters
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Search Controls */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search
            </label>
            <Input
              placeholder="Search hotels..."
              value={searchParams.query}
              onChange={(e) => handleSearchChange('query', e.target.value)}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              City
            </label>
            <Input
              placeholder="Enter city name"
              value={searchParams.city}
              onChange={(e) => handleSearchChange('city', e.target.value)}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Min Price
            </label>
            <Input
              type="number"
              placeholder="0"
              value={searchParams.minPrice}
              onChange={(e) =>
                handleSearchChange('minPrice', Number(e.target.value))
              }
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Max Price
            </label>
            <Input
              type="number"
              placeholder="1000"
              value={searchParams.maxPrice}
              onChange={(e) =>
                handleSearchChange('maxPrice', Number(e.target.value))
              }
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Min Rating
            </label>
            <Input
              type="number"
              placeholder="0"
              min="0"
              max="10"
              step="0.1"
              value={searchParams.minRating}
              onChange={(e) =>
                handleSearchChange('minRating', Number(e.target.value))
              }
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sort By
            </label>
            <select
              value={`${searchParams.sortBy}-${searchParams.sortOrder}`}
              onChange={(e) => {
                const [sortBy, sortOrder] = e.target.value.split('-')
                handleSearchChange('sortBy', sortBy)
                handleSearchChange('sortOrder', sortOrder)
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Rating: High to Low</option>
              <option value="rating-asc">Rating: Low to High</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="name-desc">Name: Z to A</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="text-sm text-gray-600">
        Showing {displayHotels.length} hotel
        {displayHotels.length !== 1 ? 's' : ''}
      </div>

      {/* Hotel Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayHotels.map((hotel) => (
          <Card
            key={hotel.id}
            className="hover:shadow-lg transition-shadow cursor-pointer"
          >
            <CardHeader className="p-4">
              <div className="flex justify-between items-start mb-2">
                <CardTitle className="text-lg line-clamp-2">
                  {hotel.title}
                </CardTitle>
                <Badge variant="secondary">{hotel.type}</Badge>
              </div>

              <div className="flex items-center text-sm text-gray-600 mb-2">
                <MapPin className="w-4 h-4 mr-1" />
                <span>
                  {hotel.location.city}, {hotel.location.countryCode}
                </span>
              </div>

              {hotel.rating && (
                <div className="flex items-center mb-2">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span className="text-sm font-medium ml-1">
                    {hotel.rating.score.toFixed(1)}
                  </span>
                  <span className="text-sm text-gray-500 ml-1">
                    ({hotel.rating.count} reviews)
                  </span>
                </div>
              )}
            </CardHeader>

            <CardContent className="p-4 pt-0">
              {hotel.image && (
                <div className="mb-4">
                  <img
                    src={hotel.image.url}
                    alt={hotel.image.caption || hotel.title}
                    className="w-full h-48 object-cover rounded-lg"
                    onError={(e) => {
                      e.currentTarget.src = HOTEL_IMAGE_FALLBACK
                    }}
                  />
                </div>
              )}

              <div className="mb-4">
                <div className="text-2xl font-bold text-blue-600">
                  {formatPrice(
                    hotel.pricePreview.total,
                    hotel.pricePreview.currency,
                  )}
                </div>
                <div className="text-sm text-gray-600">
                  {hotel.pricePreview.nights} nights •{' '}
                  {formatPrice(
                    hotel.pricePreview.nightly,
                    hotel.pricePreview.currency,
                  )}{' '}
                  per night
                </div>
              </div>

              {hotel.description && (
                <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                  {hotel.description}
                </p>
              )}

              {hotel.amenities &&
                Object.entries(hotel.amenities)
                  .filter(([_, value]) => value === true)
                  .slice(0, 4)
                  .map(([amenity]) => (
                    <Badge
                      key={amenity}
                      variant="outline"
                      className="mr-2 mb-2"
                    >
                      {amenity
                        .replace(/([A-Z])/g, ' $1')
                        .replace(/^./, (str) => str.toUpperCase())}
                    </Badge>
                  ))}

              {hotel.tags && hotel.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-4">
                  {hotel.tags.slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {hotel.tags.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{hotel.tags.length - 3} more
                    </Badge>
                  )}
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  onClick={() => handleHotelAction('view', hotel.id)}
                  className="flex-1"
                  variant="default"
                >
                  View Details
                </Button>
                <Button
                  onClick={() => handleHotelAction('toggle-favorite', hotel.id)}
                  variant="outline"
                  size="icon"
                >
                  ♡
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      {!searchQuery &&
        !searchParams.city &&
        searchParams.minPrice === 0 &&
        searchParams.maxPrice === 1000 && (
          <div className="flex justify-center items-center gap-4 mt-8">
            <Button
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              variant="outline"
            >
              Previous
            </Button>

            <span className="text-sm text-gray-600">Page {currentPage}</span>

            <Button
              onClick={() => setCurrentPage((prev) => prev + 1)}
              disabled={displayHotels.length < pageSize}
              variant="outline"
            >
              Next
            </Button>
          </div>
        )}
    </div>
  )
}

// Example usage component
export const HotelListExample: React.FC = () => {
  const [selectedHotelId, setSelectedHotelId] = useState<string | null>(null)

  return (
    <div className="max-w-7xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        Find Your Perfect Stay
      </h1>

      <HotelList onHotelSelect={setSelectedHotelId} />

      {selectedHotelId && (
        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
          <p className="text-blue-800">Selected hotel ID: {selectedHotelId}</p>
        </div>
      )}
    </div>
  )
}
