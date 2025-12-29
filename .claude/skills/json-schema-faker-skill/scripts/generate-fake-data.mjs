#!/usr/bin/env node

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import Ajv from 'ajv'
import jsf from 'json-schema-faker'
import * as Faker from '@faker-js/faker'

// Suppress AJV format warnings
const ajv = new Ajv({ strict: false })

// Register faker with json-schema-faker
jsf.extend('faker', () => Faker.faker)

// Enhanced faker with custom generators
setupFakerCustomizations()

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Parse command line arguments
const args = process.argv.slice(2)
if (args.length < 1) {
  console.error('Usage: generate-fake-data.mjs <schema-file> [count]')
  console.error('  schema-file: Path to JSON schema file')
  console.error('  count: Number of records to generate (1-50, default: 10)')
  process.exit(1)
}

const schemaPath = args[0]
const count = Math.min(Math.max(parseInt(args[1]) || 10, 1), 50)

// Read and parse schema
let schema
try {
  const schemaContent = fs.readFileSync(schemaPath, 'utf-8')
  schema = JSON.parse(schemaContent)
} catch (error) {
  console.error(`ERROR: Failed to read or parse schema: ${error.message}`)
  process.exit(1)
}

function setupFakerCustomizations() {
  const faker = Faker.faker

  // Add custom methods for common realistic patterns
  faker.currency = {
    code: () => {
      const currencies = [
        'USD',
        'EUR',
        'GBP',
        'JPY',
        'AUD',
        'CAD',
        'CHF',
        'CNY',
        'INR',
        'ILS',
        'SGD',
        'HKD',
        'NZD',
        'SEK',
        'NOK',
        'DKK',
        'CZK',
        'HUF',
        'PLN',
        'RON',
      ]
      return faker.helpers.arrayElement(currencies)
    },
  }

  faker.location = faker.location || {}
  faker.location.countryCode = () => {
    const countries = [
      'US',
      'GB',
      'CA',
      'AU',
      'DE',
      'FR',
      'IT',
      'ES',
      'NL',
      'BE',
      'CH',
      'AT',
      'SE',
      'NO',
      'DK',
      'FI',
      'PL',
      'CZ',
      'IE',
      'JP',
      'CN',
      'IN',
      'BR',
      'MX',
      'IL',
      'SG',
      'HK',
      'NZ',
      'KR',
      'RU',
      'ZA',
      'TR',
      'GR',
      'PT',
      'CY',
    ]
    return faker.helpers.arrayElement(countries)
  }

  faker.time = faker.time || {}
  faker.time.timeString = () => {
    const hour = String(faker.number.int({ min: 0, max: 23 })).padStart(2, '0')
    const minute = String(faker.number.int({ min: 0, max: 59 })).padStart(
      2,
      '0',
    )
    return `${hour}:${minute}`
  }

  faker.accommodation = {
    title: () => {
      const prefixes = [
        'Cozy',
        'Stunning',
        'Beautiful',
        'Modern',
        'Charming',
        'Luxurious',
        'Spacious',
        'Bright',
      ]
      const types = [
        'Apartment',
        'Suite',
        'Loft',
        'Retreat',
        'Villa',
        'House',
        'Studio',
        'Penthouse',
        'Cottage',
      ]
      const locations = [
        'with Ocean View',
        'near Beach',
        'in Downtown',
        'by the Park',
        'with Garden',
        'with Terrace',
      ]
      return `${faker.helpers.arrayElement(prefixes)} ${faker.helpers.arrayElement(types)} ${faker.helpers.maybeNull(() => faker.helpers.arrayElement(locations), 0.6) || ''}`.trim()
    },

    description: () => {
      const amenities = [
        'WiFi',
        'A/C',
        'Kitchen',
        'Parking',
        'TV',
        'Balcony',
        'Garden',
      ]
      const selected = faker.helpers
        .shuffle(amenities)
        .slice(0, faker.number.int({ min: 2, max: 5 }))
      return `Comfortable accommodation featuring ${selected.join(', ')}. Ideal for families and business travelers.`
    },
  }
}

// Enhanced generation function
function generateRealisticRecord(schema) {
  try {
    const record = jsf.generate(schema)

    // Apply realistic constraints to numbers
    applyRealisticConstraints(record, schema)

    return record
  } catch (error) {
    return null
  }
}

function applyRealisticConstraints(obj, schema) {
  if (!obj || !schema || typeof obj !== 'object') return

  const props = schema.properties || {}

  for (const [key, value] of Object.entries(obj)) {
    const propSchema = props[key]

    if (!propSchema) continue

    // Handle numeric constraints
    if (propSchema.type === 'number' || propSchema.type === 'integer') {
      if (
        key.toLowerCase().includes('price') ||
        key.toLowerCase().includes('nightly') ||
        key.toLowerCase().includes('total')
      ) {
        // Price fields: 20-500
        obj[key] = Math.round((Math.random() * 480 + 20) * 100) / 100
      } else if (
        key.toLowerCase().includes('rating') ||
        key.toLowerCase().includes('score')
      ) {
        // Ratings: 0-10
        obj[key] = Math.round(Math.random() * 100) / 10
      } else if (key.toLowerCase().includes('count')) {
        // Review counts: 0-200
        obj[key] = Math.floor(Math.random() * 200)
      } else if (
        key.toLowerCase().includes('bedrooms') ||
        key.toLowerCase().includes('bathrooms')
      ) {
        // Bedrooms/bathrooms: 1-5
        obj[key] =
          propSchema.type === 'integer'
            ? Math.floor(Math.random() * 4 + 1)
            : Math.random() * 3 + 0.5
      } else if (
        key.toLowerCase().includes('sqft') ||
        key.toLowerCase().includes('area')
      ) {
        // Square footage: 300-2000
        obj[key] = Math.floor(Math.random() * 1700 + 300)
      } else if (key.toLowerCase().includes('distance')) {
        // Distance in minutes: 0-60
        obj[key] = Math.floor(Math.random() * 60)
      } else if (key.toLowerCase().includes('nights')) {
        // Nights: 1-14
        obj[key] = Math.floor(Math.random() * 13 + 1)
      }
    }

    // Recursive for nested objects
    if (typeof value === 'object' && !Array.isArray(value)) {
      applyRealisticConstraints(value, propSchema)
    } else if (Array.isArray(value)) {
      value.forEach((item, idx) => {
        if (typeof item === 'object') {
          const itemSchema = propSchema.items || {}
          applyRealisticConstraints(item, itemSchema)
        }
      })
    }
  }
}

// Generate records
const records = []
const validate = ajv.compile(schema)

try {
  let successCount = 0
  let attemptCount = 0
  const maxAttempts = count * 3 // Allow more attempts

  while (successCount < count && attemptCount < maxAttempts) {
    const record = generateRealisticRecord(schema)
    attemptCount++

    if (record && validate(record)) {
      records.push(record)
      successCount++
    }
  }

  if (records.length === 0) {
    console.error('ERROR: Failed to generate any valid records from schema')
    process.exit(1)
  }

  // Only output valid JSON to stdout
  console.log(JSON.stringify(records, null, 2))
} catch (error) {
  console.error(`ERROR: ${error.message}`)
  process.exit(1)
}
