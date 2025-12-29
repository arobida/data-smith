#!/usr/bin/env bun
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { $ } from 'bun'

const query = process.argv[2]

if (!query) {
  console.error('Error: Please provide a query argument')
  console.error('Usage: bun make-fakes.sh.ts "your query here"')
  process.exit(1)
}

// Construct prompt that returns JSON only
const prompt = `Generate fake hotel data for this query: ${query}. Return ONLY a JSON array of hotel objects matching the schema in hotel-schema-runtime.json. Each hotel should have: id, createdAt, and data fields. Make the hotels realistic and relevant to the query. Return raw JSON with no markdown formatting.`

try {
  // Call Claude agent to generate hotel data
  console.log('Generating hotels for:', query)
  const result = await $`claude -p ${prompt} --output-format text`.text()

  // Extract JSON from response (handle various formats)
  let jsonStr = result.trim()

  // Remove markdown code blocks
  if (jsonStr.includes('```')) {
    const match = jsonStr.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/)
    if (match) {
      jsonStr = match[1].trim()
    }
  }

  // Try to find JSON array or object in the response
  const jsonArrayMatch = jsonStr.match(/\[[\s\S]*\]/)
  const jsonObjectMatch = jsonStr.match(/\{[\s\S]*\}/)

  if (jsonArrayMatch) {
    jsonStr = jsonArrayMatch[0]
  } else if (jsonObjectMatch) {
    jsonStr = jsonObjectMatch[0]
  }

  // Parse the generated hotels
  const newHotels = JSON.parse(jsonStr)
  const hotelsArray = Array.isArray(newHotels) ? newHotels : [newHotels]

  console.log(`Generated ${hotelsArray.length} hotel(s)`)

  // Read existing hotels
  const hotelsPath = join(process.cwd(), 'public/fake-data/hotels.json')
  let existingHotels = []

  try {
    const existingContent = readFileSync(hotelsPath, 'utf-8')
    existingHotels = JSON.parse(existingContent)
  } catch (err) {
    console.log('No existing hotels file, creating new one')
    existingHotels = []
  }

  // Append new hotels
  const updatedHotels = [...existingHotels, ...hotelsArray]

  // Write back to file
  writeFileSync(
    hotelsPath,
    JSON.stringify(updatedHotels, null, 2) + '\n',
    'utf-8',
  )

  console.log(
    `✓ Successfully added ${hotelsArray.length} hotel(s) to ${hotelsPath}`,
  )
  console.log(`Total hotels: ${updatedHotels.length}`)
} catch (error) {
  console.error('Error generating hotels:', error)
  process.exit(1)
}
