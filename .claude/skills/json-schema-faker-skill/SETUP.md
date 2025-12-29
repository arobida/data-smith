# JSON Schema Faker Skill - Setup Guide

## Installation

1. **Install dependencies:**

```bash
npm install
```

This installs:

- `json-schema-faker` - Core faker generation library
- `@faker-js/faker` - Data generation engine
- `ajv` - JSON schema validation

## Quick Start

Generate fake data from a JSON schema:

```bash
node scripts/generate-fake-data.mjs /path/to/your/schema.json 25
```

**Arguments:**

- `schema.json` - Path to your JSON schema file (required)
- `25` - Number of records to generate, 1-50 (optional, defaults to 10)

**Output:**

- Pretty-printed JSON array to stdout
- All records validated against your schema

## Usage Examples

### Generate 10 records (default)

```bash
node scripts/generate-fake-data.mjs accommodation.schema.json
```

### Generate 50 records (maximum)

```bash
node scripts/generate-fake-data.mjs accommodation.schema.json 50
```

### Save to file

```bash
node scripts/generate-fake-data.mjs accommodation.schema.json 30 > output.json
```

### Use with npm script

```bash
npm run generate -- accommodation.schema.json 15
```

## How It Works

1. **Loads your schema** - Parses the JSON schema file
2. **Generates candidates** - Creates data using faker.js and json-schema-faker
3. **Applies constraints** - Applies realistic numeric constraints (prices 20-500, ratings 0-10, etc.)
4. **Validates output** - Checks each record against the schema using AJV
5. **Returns only valid data** - Outputs only records that pass validation

## Improving Data Quality

To get more realistic data, enhance your schema with hints:

### Add format hints

```json
{
  "email": {
    "type": "string",
    "format": "email"
  },
  "birthDate": {
    "type": "string",
    "format": "date"
  },
  "website": {
    "type": "string",
    "format": "uri"
  }
}
```

### Add faker directives

```json
{
  "firstName": {
    "type": "string",
    "faker": "name.firstName"
  },
  "city": {
    "type": "string",
    "faker": "address.city"
  }
}
```

### Use enums for constraints

```json
{
  "accommodationType": {
    "type": "string",
    "enum": ["apartment", "house", "hotel", "bnb"]
  }
}
```

See `references/faker-customization.md` for all available faker methods and customization options.

## Troubleshooting

### "Cannot find module" error

Make sure you've run `npm install` to install dependencies.

### "Failed to parse schema"

Ensure your schema file is valid JSON. Try validating it with a JSON linter.

### "Failed to generate any valid records"

Your schema may have conflicting constraints (e.g., minLength > maxLength). Review your schema constraints.

### Too few records generated

Some schemas with tight constraints may fail to generate valid records. Try:

- Relaxing constraints (e.g., wider min/max ranges)
- Adding more specific faker hints
- Using enums instead of patterns

## Customization

### Add custom faker methods

Edit `scripts/generate-fake-data.mjs` and add to the `setupFakerCustomizations()` function:

```javascript
faker.custom = {
  accommodationType: () => {
    const types = ['apartment', 'house', 'hotel', 'bnb']
    return faker.helpers.arrayElement(types)
  },
}
```

Then use in your schema:

```json
{
  "type": "string",
  "faker": "custom.accommodationType"
}
```

### Adjust realistic constraints

The script applies automatic constraints to common field names. Edit the `applyRealisticConstraints()` function to customize:

- Price ranges (default: 20-500)
- Rating scales (default: 0-10)
- Review counts (default: 0-200)
- And more...

## Advanced: Faker Methods Reference

Common faker methods available:

**Person:**

- `name.firstName()`, `name.lastName()`, `name.fullName()`

**Internet:**

- `internet.email()`, `internet.url()`, `internet.username()`

**Address:**

- `address.city()`, `address.country()`, `address.zipCode()`
- `address.latitude()`, `address.longitude()`

**Company:**

- `company.name()`, `company.catchPhrase()`

**Date/Time:**

- `date.past()`, `date.future()`, `date.recent()`

**Custom (this skill):**

- `currency.code()` - ISO 4217 currency codes
- `location.countryCode()` - ISO 3166-1 alpha-2 codes
- `time.timeString()` - HH:MM format

For complete list, see the faker.js documentation or `references/faker-customization.md`.

## Performance

- Generating 10 records: <1 second
- Generating 50 records: 1-3 seconds
- Memory usage: <50MB for typical schemas

For schemas with complex nested structures or tight constraints, generation may take longer.
