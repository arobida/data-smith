# Data Smith

A modern hotel listing application built with TanStack Start, React 19, TypeScript, and shadcn/ui components. Features a file-based data layer with TanStack DB for efficient hotel management and searching.

## Features

- **File-Based Data Architecture**: Uses TanStack DB with file-based sync for hotel data management
- **Comprehensive Hotel Schema**: Zod-validated schemas with ISO standards (ISO 4217 currency codes, ISO 3166-1 country codes)
- **Search & Filtering**: Advanced search capabilities with filters for city, price range, amenities, and more
- **Responsive UI**: Built with shadcn/ui components and Tailwind CSS v4
- **Type-Safe Development**: Full TypeScript support with strict type checking
- **Server-Side Rendering**: Powered by Nitro for optimal performance
- **DevTools Integration**: TanStack DevTools for debugging and monitoring
- **Pagination Support**: Efficient pagination for large datasets

## Installation

### Prerequisites

- [Bun](https://bun.sh/) (required package manager)
- Node.js 18+ (managed by Bun)

### Setup

```bash
# Clone the repository
git clone <repository-url>
cd data-smith

# Install dependencies
bun install

# Start development server
bun dev
```

The application will be available at `http://localhost:3000`

## Usage

### Running the Application

```bash
# Development mode (with hot reload)
bun dev

# Production build
bun build

# Preview production build
bun preview

# Run tests
bun test

# Run tests in watch mode
bun test --watch

# Lint code
bun lint

# Format and lint with auto-fix
bun check
```

### Working with Hotel Data

**Fetching Hotels:**

```typescript
import { useHotels, useHotel, useHotelSearch } from '@/lib/db'

// Get all hotels
const { data: hotels, isLoading } = useHotels()

// Get specific hotel by ID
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

// Get paginated hotels
const { data: paginatedHotels } = usePaginatedHotels(1, 20)
```

**Creating/Updating Hotels:**

```typescript
import { hotelOperations } from '@/lib/db'

// Create a new hotel
await hotelOperations.create({
  id: crypto.randomUUID(),
  title: 'New Hotel',
  type: 'hotel',
  location: {
    city: 'Eilat',
    countryCode: 'IL',
  },
  rating: {
    score: 8.5,
    count: 42,
  },
  pricePreview: {
    currency: 'ILS',
    nightly: 200,
    total: 200,
    nights: 1,
  },
  amenities: {
    freeWifi: true,
    airConditioning: true,
  },
  // ... other required fields
})

// Update hotel (in-memory only)
await hotelOperations.update('h001', { title: 'Updated Title' })

// Delete hotel (in-memory only)
await hotelOperations.delete('h001')
```

> **Note**: All mutations are in-memory only and will be reset on page refresh. The source file (`src/fake-data/hotels.json`) is read-only.

### Adding New Routes

1. Create a new file in `src/routes/` (e.g., `src/routes/about.tsx`)
2. Use `createFileRoute()` to define the route:

```typescript
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/about')({
  component: AboutPage,
})

function AboutPage() {
  return <div>About Page</div>
}
```

3. The route tree will regenerate automatically

### Adding UI Components

Add new shadcn/ui components via CLI:

```bash
bunx shadcn@latest add <component-name>
```

Components are configured with:

- Style: base-nova
- Icon library: Hugeicons
- Tailwind CSS v4

## Tech Stack

### Core Framework

- **TanStack Start** - Full-stack React framework
- **React 19.2.0** - UI library
- **TypeScript 5.7.2** - Type-safe development

### Data Layer

- **TanStack DB** - Database abstraction layer
- **TanStack Query** - Data fetching and caching
- **Zod 4.2.1** - Runtime validation and type inference
- **Nitro** - Server-side rendering engine

### UI Components

- **shadcn/ui** - Reusable component library
- **Base UI** - Headless UI primitives
- **Tailwind CSS 4.0.6** - Utility-first styling
- **Hugeicons** - Icon set

### Development Tools

- **Vite 7.1.7** - Build tool and dev server
- **Vitest 3.0.5** - Testing framework
- **ESLint** - Code linting
- **Prettier 3.5.3** - Code formatting
- **TanStack DevTools** - Debugging tools

## Project Structure

```
data-smith/
├── public/                    # Static assets
│   ├── favicon.ico
│   ├── logo192.png
│   └── tanstack-*.svg
├── src/
│   ├── components/           # React components
│   │   ├── providers/       # Context providers
│   │   │   └── DatabaseProvider.tsx
│   │   ├── ui/              # shadcn/ui components
│   │   ├── HotelList.tsx    # Hotel listing component
│   │   └── example.tsx
│   ├── fake-data/           # Generated hotel data
│   │   └── hotels.json      # Source file (read-only)
│   ├── lib/
│   │   ├── db/              # Database layer
│   │   │   ├── api-adapter.ts
│   │   │   ├── collections.ts    # Collection definitions
│   │   │   ├── config.ts        # DB configuration
│   │   │   ├── file-loader.ts   # JSON file loader
│   │   │   ├── hooks.ts         # Query hooks
│   │   │   ├── schema.ts        # Zod schemas
│   │   │   └── simple-hooks.ts  # Simplified query hooks
│   │   └── utils.ts         # Utility functions
│   ├── routes/              # File-based routes
│   │   ├── __root.tsx      # Root layout
│   │   ├── index.tsx       # Home page
│   │   └── hotels.tsx      # Hotels listing
│   ├── hotels-schema.json  # JSON Schema for validation
│   ├── router.tsx          # Router instance
│   ├── routeTree.gen.ts    # Auto-generated route tree
│   └── styles.css          # Global styles
├── .claude/                # Claude Code agent configs
├── components.json         # shadcn/ui configuration
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
├── vite.config.ts          # Vite build configuration
└── README.md               # This file
```

### Key Architecture Patterns

**Path Aliases:**

- `@/components` → `src/components`
- `@/lib` → `src/lib`
- `@/hooks` → `src/hooks`

**Data Flow:**

```
hotels.json → loadHotelsFromFile()
    ↓
queryCollectionOptions → QueryClient cache
    ↓
useHotels() → React Components
```

**Query Configuration:**

- Stale time: 5 minutes
- No refetch on window focus (static file source)
- Cache key: `['hotels', 'file-sync']`

## Contributing

### Development Workflow

1. **Fork and Clone**: Fork the repository and clone to your local machine
2. **Create a Branch**: Create a descriptive branch for your changes
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make Changes**: Implement your changes following the existing code patterns
4. **Test**: Run tests and ensure they pass
   ```bash
   bun test
   bun lint
   ```
5. **Format**: Format your code with Prettier
   ```bash
   bun check
   ```
6. **Commit**: Write clear, descriptive commit messages
7. **Push**: Push to your fork and create a pull request

### Code Style Guidelines

- **TypeScript**: Strict mode enabled, no unused locals/parameters
- **Imports**: Use path aliases (`@/`) for internal imports
- **Components**: Follow shadcn/ui patterns with proper TypeScript types
- **File Naming**: Use kebab-case for files, PascalCase for components
- **Commit Messages**: Use conventional commit format (e.g., `feat: add search pagination`)

### Adding Hotel Data

To add fake hotel data, use the fake-hotel-data-generator agent configured in `.claude/agents/fake-hotel-data-generator.md`. The agent generates validated hotel records and appends to `src/fake-data/hotels.json`.

### Testing

- Write unit tests for utilities and complex logic
- Use Vitest's testing utilities
- Mock external dependencies in tests
- Ensure tests cover edge cases and error scenarios

### Reporting Issues

When reporting issues, please include:

- Steps to reproduce
- Expected behavior
- Actual behavior
- Environment details (OS, Bun version, Node version)
- Relevant code snippets or error messages

## License

[Specify your license here]

## Acknowledgments

- Built with [TanStack Start](https://tanstack.com/start)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Icons by [Hugeicons](https://hugeicons.com/)
