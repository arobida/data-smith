# TanStack DB Hotel Schema & Collections

This directory contains a production-ready TanStack DB implementation for a hotel/accommodation booking system.

## 🏗️ Architecture Overview

```
lib/db/
├── schema.ts          # Zod schemas for type-safe data validation
├── collections.ts     # TanStack DB collection configurations
├── hooks.ts          # React hooks for data fetching
├── config.ts         # Database configuration
├── api-adapter.ts    # API integration layer
└── index.ts          # Main exports
```

## 📦 Installation

Make sure you have the required dependencies:

```bash
npm install @tanstack/react-db @tanstack/query-db-collection zod
```

## 🚀 Quick Start

### 1. Basic Usage

```tsx
import { HotelList } from '@/components/HotelList'

function App() {
  return (
    <div>
      <h1>Hotel Booking</h1>
      <HotelList />
    </div>
  )
}
```

### 2. Using Hooks

```tsx
import { useHotels, useHotelSearch } from '@/lib/db'

function HotelSearch() {
  const { data: hotels, isLoading } = useHotels()
  const { data: searchResults } = useHotelSearch({
    query: 'beach resort',
    city: 'Miami',
    minPrice: 100,
    maxPrice: 500,
  })

  if (isLoading) return <div>Loading...</div>

  return (
    <div>
      {hotels?.map((hotel) => (
        <div key={hotel.id}>
          <h3>{hotel.title}</h3>
          <p>
            {hotel.location.city}, {hotel.location.countryCode}
          </p>
          <p>
            {hotel.pricePreview.total} {hotel.pricePreview.currency}
          </p>
        </div>
      ))}
    </div>
  )
}
```

### 3. Manual Operations

```tsx
import { hotelOperations } from '@/lib/db'

// Create a new hotel
const newHotel = await hotelOperations.create({
  id: 'hotel-123',
  title: 'Luxury Beach Resort',
  type: 'resort',
  location: {
    city: 'Miami',
    countryCode: 'US',
    coordinates: { lat: 25.7617, lng: -80.1918 },
  },
  pricePreview: {
    currency: 'USD',
    nightly: 250,
    total: 750,
    nights: 3,
  },
})

// Update a hotel
await hotelOperations.update('hotel-123', (draft) => {
  draft.pricePreview.nightly = 300
  draft.amenities!.pool = true
})

// Delete a hotel
await hotelOperations.delete('hotel-123')
```

## 📋 Schema Overview

### Hotel Schema

The main `Hotel` schema includes:

- **Basic Info**: `id`, `title`, `type`, `description`
- **Location**: `city`, `countryCode`, `coordinates`, `distanceToBeachMinutes`
- **Pricing**: `currency`, `nightly`, `total`, `nights`, `includesTax`
- **Rating**: `score` (0-10), `count`
- **Amenities**: `freeWifi`, `parking`, `kitchen`, `pool`, etc.
- **Details**: `bedrooms`, `bathrooms`, `floorAreaSqft`, `beds`
- **Policies**: `cancellationPolicy`, `checkInWindow`, `checkOutWindow`
- **Offers**: Multiple provider offers with pricing
- **Timestamps**: `createdAt`, `updatedAt`

### Type Safety

All schemas are built with Zod for runtime validation and TypeScript inference:

```tsx
import type { Hotel, Location, Price, Amenities } from '@/lib/db'

// Types are automatically inferred from schemas
const hotel: Hotel = {
  id: 'hotel-123',
  title: 'Beach Resort',
  // ... full type safety
}
```

## 🔍 Available Hooks

### Basic Queries

- `useHotels()` - Get all hotels
- `useHotel(id)` - Get single hotel by ID
- `useHotelsSuspense(id)` - Suspense-enabled versions

### Filtered Queries

- `useHotelsByType(type)` - Filter by accommodation type
- `useHotelsByLocation(city, countryCode)` - Filter by location
- `useHotelsByPriceRange(min, max)` - Filter by price range
- `useHotelsByRating(minRating)` - Filter by minimum rating
- `useHotelsByAmenities(amenities)` - Filter by amenities

### Sorted Queries

- `useHotelsSortedByPrice(ascending)` - Sort by price
- `useHotelsSortedByRating(ascending)` - Sort by rating

### Advanced Queries

- `useHotelSearch(params)` - Complex search with multiple filters
- `usePaginatedHotels(page, pageSize)` - Paginated results

## ⚙️ Configuration

### Environment Variables

```bash
# API Configuration
NEXT_PUBLIC_API_URL=https://api.yourdomain.com

# Database Configuration (optional - defaults provided)
NEXT_PUBLIC_DB_CACHE_TIME=600000
NEXT_PUBLIC_DB_SYNC_INTERVAL=30000
```

### Custom Configuration

```tsx
import { validateConfig } from '@/lib/db/config'

const customConfig = validateConfig({
  api: {
    baseUrl: 'https://custom-api.com',
    timeout: 60000,
  },
  cache: {
    staleTime: 15 * 60 * 1000, // 15 minutes
    refetchOnWindowFocus: false,
  },
})
```

## 🔌 API Integration

The system includes a flexible API adapter that supports:

- REST API integration
- Automatic retry with exponential backoff
- Request/response interceptors
- Error handling
- Mock API for development

### Using the API Adapter

```tsx
import { hotelApi } from '@/lib/db/api-adapter'

// Fetch hotels with filters
const { data: hotels, pagination } = await hotelApi.getAll({
  city: 'New York',
  minPrice: 100,
  maxPrice: 500,
  page: 1,
  pageSize: 20,
})

// Search hotels
const results = await hotelApi.search('beach resort', {
  city: 'Miami',
  minRating: 4.0,
})

// Get hotel statistics
const stats = await hotelApi.getStats()
```

### Custom API Implementation

```tsx
// Override the default API adapter
import { hotelCollection } from '@/lib/db/collections'

const customHotelCollection = createCollection({
  ...hotelCollection.options,
  queryFn: async (ctx) => {
    // Your custom API logic here
    const response = await yourCustomApi.getHotels(ctx.meta)
    return response.data
  },
  onInsert: async ({ transaction }) => {
    // Your custom insert logic
    await yourCustomApi.createHotel(transaction.mutations[0].modified)
  },
})
```

## 🧪 Testing

### Mock Data

The system includes a comprehensive mock API for development and testing:

```tsx
import { mockHotelApi } from '@/lib/db/api-adapter'

// Use mock API in tests
const hotels = await mockHotelApi.getAll({
  city: 'Test City',
  minPrice: 50,
})
```

### Test Utilities

```tsx
import { validateHotel, createHotel } from '@/lib/db/schema'

// Validate hotel data
const result = validateHotel(hotelData)
if (result.success) {
  console.log('Valid hotel:', result.data)
} else {
  console.log('Validation errors:', result.error)
}

// Create hotel with defaults
const hotel = createHotel({
  id: 'test-123',
  title: 'Test Hotel',
  // Other required fields will be validated
})
```

## 🚀 Performance Optimization

### Query Optimization

- Use specific field selection in queries
- Implement pagination for large datasets
- Cache frequently accessed data
- Use background sync for real-time updates

### Bundle Size

- Tree-shake unused exports
- Use dynamic imports for large datasets
- Consider code splitting for different sections

### Memory Management

- Implement proper cleanup in components
- Use pagination to limit in-memory data
- Consider virtual scrolling for large lists

## 🔒 Security Considerations

- All API requests include proper authentication headers
- Input validation through Zod schemas
- Rate limiting and request throttling
- Secure handling of sensitive data (pricing, user info)

## 📚 Best Practices

### Schema Design

- Keep schemas focused and composable
- Use union types for flexible date handling
- Provide helpful validation error messages
- Use transforms for data normalization

### Query Patterns

- Use live queries for reactive data
- Implement proper loading states
- Handle errors gracefully
- Use suspense for better UX

### State Management

- Keep optimistic updates simple
- Handle conflicts gracefully
- Implement proper rollback mechanisms
- Use transactions for complex operations

## 🐛 Troubleshooting

### Common Issues

1. **Schema validation errors**: Check that input data matches schema expectations
2. **TypeScript errors**: Ensure proper type imports and usage
3. **API connection issues**: Verify API configuration and network connectivity
4. **Performance issues**: Check query complexity and data volume

### Debug Mode

Enable debug logging:

```tsx
// Set debug flag
localStorage.setItem('debug_tanstack_db', 'true')

// Check debug output in browser console
```

## 📖 API Reference

See the individual files for detailed API documentation:

- `schema.ts` - Schema definitions and validation
- `collections.ts` - Collection configuration and operations
- `hooks.ts` - React hooks reference
- `config.ts` - Configuration options
- `api-adapter.ts` - API integration methods

## 🤝 Contributing

1. Follow TypeScript best practices
2. Add tests for new features
3. Update documentation
4. Use conventional commits
5. Consider performance implications

## 📄 License

This implementation is provided as-is for educational and production use. Adapt as needed for your specific requirements.
