#!/usr/bin/env bun
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

/**
 * Manual JSON Schema extraction that matches the Zod schema structure
 * from src/lib/db/schema.ts
 *
 * This is created manually because zod-to-json-schema doesn't support Zod v4 yet.
 */

const hotelJsonSchema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  $id: 'https://example.com/schemas/hotel-runtime.schema.json',
  title: 'Hotel Collection Schema (Runtime)',
  description:
    'Runtime schema extracted from TanStack DB hotel collection using Zod validation',
  type: 'object',
  additionalProperties: false,

  required: ['id', 'title', 'type', 'location', 'pricePreview'],

  properties: {
    id: {
      type: 'string',
      minLength: 1,
      description: 'Stable unique identifier',
    },

    title: {
      type: 'string',
      minLength: 1,
      description: 'Hotel/accommodation title',
    },

    type: {
      type: 'string',
      enum: [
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
      ],
      description: 'Accommodation type',
    },

    location: {
      type: 'object',
      required: ['city', 'countryCode'],
      additionalProperties: false,
      properties: {
        city: {
          type: 'string',
          minLength: 1,
        },
        countryCode: {
          type: 'string',
          pattern: '^[A-Z]{2}$',
          description: 'ISO 3166-1 alpha-2 country code',
        },
        distanceToBeachMinutes: {
          type: 'integer',
          minimum: 0,
        },
        coordinates: {
          type: 'object',
          additionalProperties: false,
          properties: {
            lat: {
              type: 'number',
              minimum: -90,
              maximum: 90,
            },
            lng: {
              type: 'number',
              minimum: -180,
              maximum: 180,
            },
          },
        },
      },
    },

    rating: {
      type: 'object',
      required: ['score', 'count'],
      additionalProperties: false,
      properties: {
        score: {
          type: 'number',
          minimum: 0,
          maximum: 10,
        },
        count: {
          type: 'integer',
          minimum: 0,
        },
      },
    },

    pricePreview: {
      type: 'object',
      required: ['currency', 'nightly', 'total', 'nights'],
      additionalProperties: false,
      description: 'Price preview for card display',
      properties: {
        currency: {
          type: 'string',
          pattern: '^[A-Z]{3}$',
          description: 'ISO 4217 currency code',
        },
        nightly: {
          type: 'number',
          minimum: 0,
        },
        total: {
          type: 'number',
          minimum: 0,
        },
        nights: {
          type: 'integer',
          minimum: 1,
        },
        includesTax: {
          type: 'boolean',
        },
        notes: {
          type: 'string',
        },
      },
    },

    image: {
      type: 'object',
      required: ['url'],
      additionalProperties: false,
      properties: {
        url: {
          type: 'string',
          format: 'uri',
        },
        caption: {
          type: 'string',
        },
        width: {
          type: 'integer',
          minimum: 1,
        },
        height: {
          type: 'integer',
          minimum: 1,
        },
      },
    },

    tags: {
      type: 'array',
      items: {
        type: 'string',
        minLength: 1,
      },
      uniqueItems: true,
    },

    availability: {
      type: 'object',
      additionalProperties: false,
      properties: {
        checkIn: {
          type: 'string',
          pattern: '^\\d{4}-\\d{2}-\\d{2}$',
          description: 'Check-in date in YYYY-MM-DD format',
        },
        checkOut: {
          type: 'string',
          pattern: '^\\d{4}-\\d{2}-\\d{2}$',
          description: 'Check-out date in YYYY-MM-DD format',
        },
        nights: {
          type: 'integer',
          minimum: 1,
        },
      },
    },

    amenities: {
      type: 'object',
      additionalProperties: false,
      description: 'Available amenities',
      properties: {
        freeWifi: { type: 'boolean' },
        airConditioning: { type: 'boolean' },
        kitchen: { type: 'boolean' },
        parking: { type: 'boolean' },
        petsAllowed: { type: 'boolean' },
        tv: { type: 'boolean' },
        washingMachine: { type: 'boolean' },
        balconyTerrace: { type: 'boolean' },
        seaView: { type: 'boolean' },
      },
    },

    details: {
      type: 'object',
      additionalProperties: false,
      description: 'Structural details',
      properties: {
        floorAreaSqft: {
          type: 'integer',
          minimum: 1,
        },
        bedrooms: {
          type: 'integer',
          minimum: 0,
        },
        bathrooms: {
          type: 'number',
          minimum: 0,
        },
        beds: {
          type: 'array',
          items: {
            type: 'object',
            required: ['type', 'count'],
            additionalProperties: false,
            properties: {
              type: {
                type: 'string',
                enum: [
                  'twin',
                  'full',
                  'queen',
                  'king',
                  'sofa_bed',
                  'bunk',
                  'futon',
                  'crib',
                  'other',
                ],
              },
              count: {
                type: 'integer',
                minimum: 1,
              },
            },
          },
        },
      },
    },

    policies: {
      type: 'object',
      additionalProperties: false,
      properties: {
        smokingAllowed: {
          type: 'boolean',
        },
        petsAllowed: {
          type: 'boolean',
        },
        checkInWindow: {
          type: 'object',
          additionalProperties: false,
          properties: {
            from: {
              type: 'string',
              pattern: '^(?:[01]\\d|2[0-3]):[0-5]\\d$',
              description: 'Time in HH:MM format',
            },
            to: {
              type: 'string',
              pattern: '^(?:[01]\\d|2[0-3]):[0-5]\\d$',
              description: 'Time in HH:MM format',
            },
          },
        },
        checkOutWindow: {
          type: 'object',
          additionalProperties: false,
          properties: {
            from: {
              type: 'string',
              pattern: '^(?:[01]\\d|2[0-3]):[0-5]\\d$',
              description: 'Time in HH:MM format',
            },
            to: {
              type: 'string',
              pattern: '^(?:[01]\\d|2[0-3]):[0-5]\\d$',
              description: 'Time in HH:MM format',
            },
          },
        },
        cancellationPolicy: {
          type: 'string',
          enum: [
            'flexible',
            'moderate',
            'strict',
            'non_refundable',
            'provider_specific',
          ],
        },
      },
    },

    offers: {
      type: 'array',
      description: 'Per-provider bookable offers',
      items: {
        type: 'object',
        required: ['provider', 'url', 'pricing'],
        additionalProperties: false,
        properties: {
          provider: {
            type: 'string',
            minLength: 1,
          },
          url: {
            type: 'string',
            format: 'uri',
          },
          instantBooking: {
            type: 'boolean',
          },
          pricing: {
            type: 'object',
            required: ['currency', 'total', 'nights'],
            additionalProperties: false,
            properties: {
              currency: {
                type: 'string',
                pattern: '^[A-Z]{3}$',
                description: 'ISO 4217 currency code',
              },
              nightly: {
                type: 'number',
                minimum: 0,
              },
              total: {
                type: 'number',
                minimum: 0,
              },
              nights: {
                type: 'integer',
                minimum: 1,
              },
            },
          },
        },
      },
    },

    description: {
      type: 'string',
    },

    createdAt: {
      type: 'string',
      format: 'date-time',
      description: 'ISO 8601 datetime when the hotel was created',
    },

    updatedAt: {
      type: 'string',
      format: 'date-time',
      description: 'ISO 8601 datetime when the hotel was last updated',
    },
  },
}

// Write to file
const outputPath = resolve('./hotel-schema-runtime.json')
writeFileSync(outputPath, JSON.stringify(hotelJsonSchema, null, 2))

const propertiesCount = Object.keys(hotelJsonSchema.properties).length

console.log('✅ Schema extracted successfully!')
console.log(`📄 File: ${outputPath}`)
console.log(`📊 Properties: ${propertiesCount}`)
console.log(
  '📋 Property keys:',
  Object.keys(hotelJsonSchema.properties).join(', '),
)
