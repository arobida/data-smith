#!/usr/bin/env bun
import { zodToJsonSchema } from 'zod-to-json-schema'
import { z } from 'zod'

// Test with a very simple schema
const simpleSchema = z.object({
  name: z.string(),
  age: z.number(),
})

const result = zodToJsonSchema(simpleSchema, 'Simple')
console.log('Simple schema result:', JSON.stringify(result, null, 2))
