import { describe, expect, it, vi } from 'vitest'
import { loadHotelsFromFile } from './file-loader'

describe('loadHotelsFromFile', () => {
  const mockRecords = [
    {
      id: 'h001',
      createdAt: '2025-12-29T12:00:00Z',
      data: {
        id: 'h001_sharon',
        title: 'The Sharon Hotel',
        type: 'hotel',
        location: {
          city: 'Eilat',
          countryCode: 'IL',
          distanceToBeachMinutes: 3,
          coordinates: { lat: 29.5512, lng: 34.9468 },
        },
        rating: { score: 4.2, count: 245 },
        pricePreview: {
          currency: 'ILS',
          nightly: 189,
          total: 189,
          nights: 1,
          includesTax: true,
          notes: 'Price per night for 2 adults',
        },
        image: {
          url: 'https://images.example.com/hotels/eilat-hotel-1.jpg',
          caption: 'The Sharon Hotel - Eilat, Israel',
          width: 800,
          height: 600,
        },
        tags: ['eilat', 'israel', 'sea-view', 'weekend', 'hotel', 'standard'],
        description:
          'The Sharon Hotel is a comfortable hotel located in Eilat, Israel.',
        amenities: {
          freeWifi: true,
          airConditioning: true,
          parking: true,
          tv: true,
          balconyTerrace: false,
          seaView: true,
        },
        details: {
          floorAreaSqft: 350,
          bedrooms: 1,
          bathrooms: 1,
          beds: [{ type: 'queen', count: 1 }],
        },
        policies: {
          checkInWindow: { from: '14:00', to: '23:00' },
          checkOutWindow: { from: '07:00', to: '11:00' },
          cancellationPolicy: 'flexible',
        },
        createdAt: '2025-12-29T12:00:00Z',
        updatedAt: '2025-12-29T12:00:00Z',
      },
    },
  ]

  it('should load and validate hotels from public JSON', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockRecords),
      } as Response),
    ) as any

    const hotels = await loadHotelsFromFile()

    expect(hotels).toHaveLength(1)
    expect(hotels[0]).toMatchObject({
      id: 'h001_sharon',
      title: 'The Sharon Hotel',
      type: 'hotel',
      location: {
        city: 'Eilat',
        countryCode: 'IL',
      },
      rating: { score: 4.2, count: 245 },
      pricePreview: {
        currency: 'ILS',
        nightly: 189,
        total: 189,
        nights: 1,
      },
    })
  })

  it('should unwrap .data property and return only hotel data', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockRecords),
      } as Response),
    ) as any

    const hotels = await loadHotelsFromFile()

    expect(hotels[0]).not.toHaveProperty('data')
    expect(hotels[0]).toHaveProperty('id', 'h001_sharon')
    expect(hotels[0]).toHaveProperty('createdAt')
  })

  it('should return empty array on fetch error', async () => {
    global.fetch = vi.fn(() =>
      Promise.reject(new Error('Network error')),
    ) as any

    const hotels = await loadHotelsFromFile()

    expect(hotels).toEqual([])
  })

  it('should return empty array on fetch error', async () => {
    global.fetch = vi.fn(() =>
      Promise.reject(new Error('Network error')),
    ) as any

    const hotels = await loadHotelsFromFile()

    expect(hotels).toEqual([])
  })

  it('should handle invalid JSON gracefully', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => {
          throw new SyntaxError('Invalid JSON')
        },
      } as Response),
    ) as any

    const hotels = await loadHotelsFromFile()

    expect(hotels).toEqual([])
  })

  it('should filter out invalid hotel records', async () => {
    const recordsWithInvalid = [
      ...mockRecords,
      {
        id: 'invalid',
        createdAt: '2025-12-29T12:00:00Z',
        data: {
          id: 'invalid',
          title: 'Invalid Hotel',
          type: 'hotel',
          location: { city: 'Eilat', countryCode: 'IL' },
          rating: { score: 4.2, count: 245 },
          pricePreview: {
            currency: 'ILS',
            nightly: 189,
            total: 189,
            nights: 1,
            includesTax: true,
          },
          description: 'Missing required fields',
        },
      },
    ]

    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(recordsWithInvalid),
      } as Response),
    ) as any

    const hotels = await loadHotelsFromFile()

    expect(hotels).toHaveLength(1)
    expect(hotels[0].id).toBe('h001_sharon')
  })
})
