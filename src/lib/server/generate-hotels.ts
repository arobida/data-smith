import { spawn } from 'node:child_process'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

const GenerateHotelsInputSchema = z.object({
  query: z
    .string()
    .min(1, 'Search query is required')
    .max(500, 'Query too long'),
})

export const generateHotels = createServerFn({ method: 'POST' })
  .inputValidator(GenerateHotelsInputSchema)
  .handler(async ({ data }) => {
    const scriptPath = '/Users/arobida/dev/projects/data-smith/make-fakes.sh.ts'

    try {
      console.log(
        `[${new Date().toISOString()}] Starting hotel generation for query: "${data.query}"`,
      )

      const child = spawn('bun', [scriptPath, data.query], {
        cwd: '/Users/arobida/dev/projects/data-smith',
        detached: true,
        stdio: 'ignore',
      })

      child.on('error', (error) => {
        console.error(
          `[${new Date().toISOString()}] Failed to spawn process:`,
          error,
        )
      })

      child.on('exit', (code, signal) => {
        console.log(
          `[${new Date().toISOString()}] Generation process exited with code ${code}, signal ${signal}`,
        )
      })

      child.unref()

      console.log(
        `[${new Date().toISOString()}] Hotel generation started in background. PID: ${child.pid}`,
      )

      return {
        success: true,
        message: 'Hotel generation started',
        estimatedTime: 45,
        pid: child.pid,
      }
    } catch (error) {
      console.error(
        `[${new Date().toISOString()}] Failed to start generation:`,
        error,
      )

      return {
        success: false,
        message:
          error instanceof Error ? error.message : 'Unknown error occurred',
      }
    }
  })
