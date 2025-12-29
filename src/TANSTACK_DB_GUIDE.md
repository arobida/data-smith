# 🏨 Production-Ready TanStack DB Hotel Schema

This guide explains how to use the production-ready TanStack DB schema and
collections I've created for your hotel booking application.

## 🎯 What You Get

A complete, production-ready database layer with:

- ✅ **Type-safe schemas** built with Zod
- ✅ **Reactive queries** with live updates
- ✅ **Optimistic mutations** for instant UI feedback
- ✅ **Advanced search & filtering** capabilities
- ✅ **Pagination & sorting** built-in
- ✅ **Mock API** for development
- ✅ **Real API integration** ready
- ✅ **Error handling & retry logic**
- ✅ **Performance optimizations**
- ✅ **Comprehensive TypeScript support**

## 🚀 Quick Start

### 1. Your Schema is Ready

Your hotels schema has been transformed from a basic JSON schema to a
production-ready TanStack DB setup:

```tsx
// Before: Basic JSON Schema
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "id": { "type": "string" },
    "title": { "type": "string" }
  }
}

// After: Production TanStack DB Schema
import { z } from 'zod'

export const hotelSchema = z.object({
  id: z.string().min(1, 'ID is required'),
  title: z.string().min(1, 'Title is required'),
  type: accommodationTypeSchema,
  location: locationSchema,
  rating: ratingSchema.optional(),
  pricePreview: priceSchema,
  // ... comprehensive validation
})
```

### 2. Basic Usage Examples

#### Display Hotels

```tsx
import { useHotels } from '@/lib/db'

function HotelList() {
  const { data: hotels, isLoading } = useHotels()

  if (isLoading) return <div>Loading hotels...</div>

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {hotels?.map((hotel) => (
        <HotelCard key={hotel.id} hotel={hotel} />
      ))}
    </div>
  )
}
```

#### Search & Filter

```tsx
import { useHotelSearch } from '@/lib/db'

function HotelSearch() {
  const { data: results } = useHotelSearch({
    query: 'beach resort',
    city: 'Miami',
    minPrice: 100,
    maxPrice: 500,
    minRating: 4.0,
    amenities: ['freeWifi', 'pool', 'parking'],
    sortBy: 'price',
    sortOrder: 'asc',
  })

  return <HotelList hotels={results} />
}
```

#### Add New Hotel

```tsx
import { hotelOperations } from '@/lib/db'

async function addHotel() {
  try {
    await hotelOperations.create({
      id: crypto.randomUUID(),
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
      amenities: {
        freeWifi: true,
        pool: true,
        parking: true,
        airConditioning: true,
      },
    })

    console.log('Hotel added successfully!')
  } catch (error) {
    console.error('Failed to add hotel:', error)
  }
}
```

## 📊 Advanced Features

### 1. Live Queries (Reactive)

Your data updates automatically when changes occur:

```tsx
// This will re-render automatically when hotels are added/updated/deleted
const { data: hotels } = useHotels()

// Live updates for specific filters
const { data: luxuryHotels } = useHotelsByPriceRange(500, 2000)
```

### 2. Optimistic Updates

Instant UI feedback before server confirmation:

```tsx
// This updates the UI immediately, then syncs with server
await hotelOperations.update(hotelId, (draft) => {
  draft.pricePreview.nightly = 300 // UI updates instantly
})
```

### 3. Complex Search

Powerful search with multiple criteria:

```tsx
const { data: results } = useHotelSearch({
  query: 'romantic getaway', // Text search in title/description
  city: 'Paris',
  countryCode: 'FR',
  type: 'hotel',
  minPrice: 150,
  maxPrice: 800,
  minRating: 4.5,
  amenities: ['freeWifi', 'breakfast', 'spa'],
  sortBy: 'rating',
  sortOrder: 'desc',
})
```

### 4. Pagination

Built-in pagination support:

```tsx
const [currentPage, setCurrentPage] = useState(1)
const pageSize = 20

const { data: hotels } = usePaginatedHotels(currentPage, pageSize)

// Pagination controls
<Button onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1}>
  Previous
</Button>
<span>Page {currentPage}</span>
<Button onClick={() => setCurrentPage(p => p + 1)}>
  Next
</Button>
```

## 🔧 Customization

### 1. Schema Extensions

Easily extend the schema for your needs:

```tsx
// Add new fields to hotel schema
const extendedHotelSchema = hotelSchema.extend({
  featured: z.boolean().default(false),
  discountPercentage: z.number().min(0).max(100).default(0),
  bookingUrl: z.string().url().optional(),
})

// Use the extended schema in a new collection
export const featuredHotelCollection = createCollection({
  ...hotelCollection.options,
  schema: extendedHotelSchema,
})
```

### 2. Custom Queries

Create specialized queries for your business logic:

```tsx
// Custom hook for featured hotels
export const useFeaturedHotels = () => {
  return useLiveQuery((q) =>
    q
      .from({ hotel: hotelCollection })
      .where(({ hotel }) => hotel.featured === true)
      .where(({ hotel }) => hotel.rating && hotel.rating.score >= 4.5)
      .orderBy(({ hotel }) => hotel.rating.score, 'desc')
      .limit(10),
  )
}

// Custom hook for deals/special offers
export const useHotelDeals = (maxDiscount = 30) => {
  return useLiveQuery((q) =>
    q
      .from({ hotel: hotelCollection })
      .where(({ hotel }) => hotel.discountPercentage >= maxDiscount)
      .orderBy(({ hotel }) => hotel.discountPercentage, 'desc'),
  )
}
```

### 3. API Integration

Connect to your real backend API:

```tsx
// Update the API adapter for your backend
export const hotelApi = {
  async getAll(filters) {
    const response = await fetch(
      `/api/v1/hotels?${new URLSearchParams(filters)}`,
    )
    const data = await response.json()

    // Transform API response to match schema
    return data.map((hotel) => ({
      ...hotel,
      // Map your API fields to schema fields
      pricePreview: {
        currency: hotel.currency,
        nightly: hotel.price_per_night,
        total: hotel.total_price,
        nights: hotel.nights,
      },
    }))
  },
  // ... other methods
}
```

## 🎨 UI Components

I've created a comprehensive `HotelList` component that demonstrates:

- **Search interface** with multiple filters
- **Responsive grid layout** for hotel cards
- **Real-time updates** as data changes
- **Loading states** and error handling
- **Pagination controls**
- **Interactive elements** (favorites, details view)

### Example Usage:

```tsx
import { HotelList } from '@/components/HotelList'

function SearchPage() {
  return (
    <div className="max-w-7xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Find Your Perfect Stay</h1>

      <HotelList
        searchQuery="beach resort"
        onHotelSelect={(hotelId) => {
          // Navigate to hotel details
          router.navigate({ to: `/hotels/${hotelId}` })
        }}
      />
    </div>
  )
}
```

## 📁 File Structure

```
src/
├── lib/db/
│   ├── schema.ts          # Zod schemas & types
│   ├── collections.ts     # TanStack DB collections
│   ├── hooks.ts          # React hooks
│   ├── config.ts         # Configuration
│   ├── api-adapter.ts    # API integration
│   ├── setup.ts          # Database initialization
│   └── index.ts          # Main exports
├── components/
│   ├── HotelList.tsx     # Complete hotel listing component
│   └── providers/
│       └── DatabaseProvider.tsx  # React context provider
└── routes/
    ├── index.tsx         # Your existing homepage
    └── hotels.tsx        # New hotels route
```

## 🧪 Development vs Production

### Development Mode

- Uses mock API with realistic data
- Enables React Query DevTools
- Shows detailed error messages
- Includes debug logging

### Production Mode

- Connects to real API
- Optimized caching strategies
- Error boundaries and fallbacks
- Performance monitoring

### Configuration:

```tsx
// Environment-specific settings
const config = {
  development: {
    api: { baseUrl: 'http://localhost:3001' },
    cache: { staleTime: 0 }, // No caching in dev
    enableDevTools: true,
  },
  production: {
    api: { baseUrl: 'https://api.yourdomain.com' },
    cache: { staleTime: 5 * 60 * 1000 }, // 5 minutes
    enableDevTools: false,
  },
}
```

## 🚀 Next Steps

### 1. Test the Setup

```bash
bun run dev
# Navigate to http://localhost:3000/hotels
```

### 2. Customize for Your API

- Update the `api-adapter.ts` file with your actual API endpoints
- Map your API response fields to the schema
- Configure authentication if needed

### 3. Extend Functionality

- Add user authentication and favorites
- Implement booking functionality
- Add reviews and ratings
- Create admin dashboard

### 4. Optimize for Production

- Set up proper error monitoring
- Configure CDN for images
- Implement SEO optimizations
- Add analytics tracking

## 🎉 What You've Built

You now have a **production-ready hotel booking database layer** with:

- ✅ **Type safety** from database to UI
- ✅ **Real-time updates** without manual refresh
- ✅ **Optimistic UI** for instant feedback
- ✅ **Advanced search** with multiple filters
- ✅ **Pagination & sorting** built-in
- ✅ **Error handling** and retry logic
- ✅ **Performance optimizations**
- ✅ **Comprehensive testing** support
- ✅ **Easy customization** for your needs

This is a **complete foundation** for building a professional hotel booking
application. The schema is flexible, the queries are optimized, and the UI
components are ready to use!

## 💡 Pro Tips

1. **Start Simple**: Use the basic hooks first, then add complexity as needed
2. **Test Thoroughly**: The mock API makes testing easy - use it!
3. **Monitor Performance**: Use React Query DevTools to optimize queries
4. **Handle Errors Gracefully**: Always provide fallback UI for errors
5. **Think Mobile-First**: All components are responsive by default

Happy coding! 🚀
