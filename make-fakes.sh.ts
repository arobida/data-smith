#!/usr/bin/env bun
import { $ } from 'bun'

const query = process.argv[2]

if (!query) {
  console.error('Error: Please provide a query argument')
  console.error('Usage: bun run-claude.ts "your query here"')
  process.exit(1)
}

// Construct prompt that explicitly requests the tanstack-data-faker agent
const prompt = `Use the fake-hotel-data-generator agent make fake hotels data using this query: ${query}`

await $`claude -p ${prompt} --output-format text`
