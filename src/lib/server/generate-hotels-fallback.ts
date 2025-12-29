import { exec } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

const execAsync = promisify(exec)

const GenerateHotelsFallbackInputSchema = z.object({
  query: z
    .string()
    .min(1, 'Search query is required')
    .max(500, 'Query too long'),
})

export const generateHotelsFallback = createServerFn({ method: 'POST' })
  .inputValidator(GenerateHotelsFallbackInputSchema)
  .handler(async ({ data }) => {
    try {
      console.log(
        `[${new Date().toISOString()}] Using fallback: json-schema-faker for query: "${data.query}"`,
      )

      const scriptPath =
        '/Users/arobida/dev/projects/data-smith/.claude/skills/json-schema-faker-skill/scripts/generate-fake-data.mjs'
      const schemaPath =
        '/Users/arobida/dev/projects/data-smith/hotel-schema-runtime.json'

      const { stdout } = await execAsync(`node ${scriptPath} ${schemaPath} 5`, {
        timeout: 30000,
      })

      const generatedHotels = JSON.parse(stdout)

      if (!Array.isArray(generatedHotels) || generatedHotels.length === 0) {
        throw new Error('No hotels generated from fallback script')
      }

      const timestamp = new Date().toISOString()
      const formattedHotels = generatedHotels.map((hotel: any) => ({
        id: randomUUID(),
        createdAt: timestamp,
        data: hotel,
      }))

      const hotelsPath = join(process.cwd(), 'public/fake-data/hotels.json')
      const existingContent = readFileSync(hotelsPath, 'utf-8')
      const existingHotels = JSON.parse(existingContent)
      const updatedHotels = [...existingHotels, ...formattedHotels]

      writeFileSync(
        hotelsPath,
        JSON.stringify(updatedHotels, null, 2) + '\n',
        'utf-8',
      )

      console.log(
        `[${new Date().toISOString()}] Fallback: Generated ${formattedHotels.length} hotels`,
      )

      return {
        success: true,
        count: formattedHotels.length,
        method: 'json-schema-faker',
        hotels: formattedHotels, // Return the hotels for immediate display
      }
    } catch (error) {
      console.error(
        `[${new Date().toISOString()}] Fallback generation failed:`,
        error,
      )

      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error',
        method: 'json-schema-faker',
      }
    }
  })
