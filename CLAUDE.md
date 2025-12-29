# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a TanStack Start application using React 19, TypeScript, and shadcn/ui components. The project uses Vite as the build tool with Nitro for server-side rendering.

**IMPORTANT**: This project uses **bun** as the package manager. Always use `bun` or `bunx` commands - never use `npm`, `npx`, `yarn`, or `pnpm`.

## Development Commands

```bash
# Start development server on port 3000
bun dev

# Build for production
bun build

# Preview production build
bun preview

# Run all tests
bun test

# Run tests in watch mode
bun test --watch

# Lint code
bun lint

# Format and lint with auto-fix
bun check
```

## Architecture

### Routing System

This project uses TanStack Router with file-based routing:

- **Route files**: Located in `src/routes/`
- **Root route**: `src/routes/__root.tsx` defines the document shell, meta tags, and devtools configuration
- **Route tree**: `src/routeTree.gen.ts` is auto-generated - DO NOT edit manually
- **Router instance**: Created in `src/router.tsx` with configuration for scroll restoration and preloading

Routes are created using `createFileRoute()` from `@tanstack/react-router`. Each route file exports a `Route` object with a `component` property.

### UI Component System

Built on shadcn/ui with Base UI primitives:

- **UI components**: Located in `src/components/ui/`
- **Component configuration**: `components.json` (base-nova style, Hugeicons icon library)
- **Utilities**: `src/lib/utils.ts` exports `cn()` function for merging Tailwind classes
- **Path aliases**: Use `@/` prefix (configured in tsconfig.json and components.json)
  - `@/components` → `src/components`
  - `@/lib` → `src/lib`
  - `@/hooks` → `src/hooks`

### Styling

- **Framework**: Tailwind CSS v4 (via `@tailwindcss/vite` plugin)
- **Global styles**: `src/styles.css`
- **Class merging**: Use `cn()` from `@/lib/utils` to merge Tailwind classes with component variants

### Build Configuration

The Vite configuration (`vite.config.ts`) includes these plugins in order:

1. `devtools()` - TanStack devtools
2. `nitro()` - SSR server
3. `viteTsConfigPaths()` - Path alias support
4. `tailwindcss()` - Tailwind CSS processing
5. `tanstackStart()` - TanStack Start plugin
6. `viteReact()` - React plugin

### TypeScript Configuration

- **Module resolution**: "bundler" mode with strict type checking
- **Path aliases**: Configured via `baseUrl: "."` and `paths: { "@/*": ["./src/*"] }`
- **Target**: ES2022 with React JSX transform
- **Strict mode**: Enabled with additional linting flags (noUnusedLocals, noUnusedParameters, noFallthroughCasesInSwitch)

## Data Layer Architecture

This application uses a **file-based sync engine** with TanStack DB for hotel data management.

### Database Setup (`src/lib/db/`)

**Core Components:**

1. **Schema Definition** (`schema.ts`)
   - Uses Zod for runtime validation and TypeScript type inference
   - Comprehensive hotel schema with nested objects (location, rating, price, amenities, etc.)
   - ISO standards enforced: ISO 4217 currency codes, ISO 3166-1 country codes
   - All schema exports: `hotelSchema`, `locationSchema`, `ratingSchema`, `priceSchema`, etc.

2. **File-Based Sync** (`file-loader.ts` + `collections.ts`)
   - Data source: `public/fake-data/hotels.json`
   - File format: `[{id, createdAt, data: {...hotel}}]` - loader unwraps `.data` property
   - Collection uses `queryCollectionOptions` from `@tanstack/query-db-collection`
   - Configuration: 5-minute stale time, no refetch on window focus (static file)
   - **IMPORTANT**: Uses simplified hooks in `simple-hooks.ts` instead of complex `useLiveQuery` API

3. **Data Access Patterns**
   - **Hooks** (`simple-hooks.ts`): `useHotels()`, `useHotel(id)`, `useHotelSearch(params)`, `usePaginatedHotels(page, size)`
   - **Operations** (`collections.ts`): `hotelOperations.create/update/delete/get/getAll`
   - **Mutations**: In-memory only via `hotelCollectionUtils.writeInsert/writeUpdate/writeDelete`
   - Changes do NOT persist to the JSON file - refresh reloads original data

4. **Query Client Setup** (`setup.ts`)
   - Single QueryClient instance shared across the app
   - Environment-aware configuration (dev/test/production via `config.ts`)
   - Exported as `queryClient` for use in Collections and hooks

### Data Flow

```
hotels.json → loadHotelsFromFile() → queryCollectionOptions → QueryClient cache
                                                                      ↓
                                               useHotels() ← TanStack Query
                                                      ↓
                                              React Components
```

### Working with Hotel Data

**Read Operations:**

```typescript
import { useHotels, useHotel, useHotelSearch } from '@/lib/db'

// Get all hotels
const { data: hotels, isLoading } = useHotels()

// Get specific hotel
const { data: hotel } = useHotel('h001')

// Search with filters
const { data: results } = useHotelSearch({
  query: 'beach',
  city: 'Eilat',
  minPrice: 100,
  maxPrice: 500,
  sortBy: 'price',
  sortOrder: 'asc',
})
```

**Mutations (In-Memory):**

```typescript
import { hotelOperations } from '@/lib/db'

// Create hotel (must match hotelSchema)
await hotelOperations.create({
  id: crypto.randomUUID(),
  title: 'New Hotel',
  type: 'hotel',
  location: { city: 'Eilat', countryCode: 'IL' },
  pricePreview: { currency: 'ILS', nightly: 200, total: 200, nights: 1 },
  // ... other required fields
})

// Update/delete - changes are lost on page refresh
await hotelOperations.update('h001', { title: 'Updated Title' })
await hotelOperations.delete('h001')
```

### TypeScript Configuration Requirements

**Critical settings for file-based sync:**

- `resolveJsonModule: true` - Required for importing JSON files
- `esModuleInterop: true` - Required for default imports
- Path aliases via `paths: { "@/*": ["./src/*"] }`

## Key Patterns

### Adding New Routes

1. Create a new file in `src/routes/` (e.g., `src/routes/about.tsx`)
2. Use `createFileRoute()` to define the route
3. The route tree will regenerate automatically
4. Route component must be exported as `Route`

### Adding UI Components

New shadcn/ui components can be added via `bunx shadcn@latest add <component>` (configured in `components.json`). Components follow the base-nova style with Hugeicons as the icon library.

### Adding Hotel Data

To add fake hotel data, use the fake-hotel-data-generator agent:

```bash
# This agent generates validated hotel records and appends to hotels.json
# It uses the hotel-schema-runtime.json for validation
```

### DevTools

TanStack DevTools are configured in the root route with Router devtools panel. They appear in the bottom-right corner in development mode. Query state can be inspected under the key `['hotels', 'file-sync']`.

## Testing

This project uses Vitest for testing:

```bash
# Run all tests
bun test

# Run tests in watch mode (for development)
bun test --watch
```

**Note**: No test files exist in `src/` yet. Tests should be created as `*.test.ts` or `*.test.tsx` alongside source files.

## Known Issues

### CSS @import Warning

The dev server shows a PostCSS warning about `@import` statements in `src/styles.css`:

```
@import must precede all other statements (besides @charset or empty @layer)
```

This occurs because Google Fonts import (line 5) comes after other CSS rules. This is a cosmetic warning and doesn't affect functionality. To fix, move the Google Fonts import to line 1, before all other imports.

## Custom Agents

This project includes a custom agent for data generation:

**fake-hotel-data-generator** (`.claude/agents/fake-hotel-data-generator.md`)

- Generates validated fake hotel data using json-schema-faker skill
- Validates against `hotel-schema-runtime.json`
- Appends to `public/fake-data/hotels.json` with unique hash IDs and timestamps
- Usage examples in agent description (invoked via Task tool)

## Important Implementation Notes

### Why simple-hooks.ts Instead of useLiveQuery?

The project uses `simple-hooks.ts` for data access instead of the more complex `useLiveQuery` API from TanStack DB because:

1. **File-based sync is simpler** than real-time database sync
2. **queryCollectionOptions** provides basic query functionality without the full query builder
3. The simplified hooks work directly with TanStack Query, avoiding compatibility issues
4. Static file data doesn't require the reactive complexity of `useLiveQuery`

Do NOT attempt to replace `simple-hooks.ts` with `hooks.ts` (which uses `useLiveQuery`) - this will cause "Cannot convert object to primitive value" errors.

### In-Memory Mutations

All mutations via `hotelOperations` are in-memory only:

- `create/update/delete` work during the session
- Changes are lost on page refresh
- This is by design for the file-based sync approach
- To make mutations persistent, you would need to implement file write operations in `file-loader.ts`
