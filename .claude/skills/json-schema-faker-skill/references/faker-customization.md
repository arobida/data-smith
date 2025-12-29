# JSON Schema Faker Customization Guide

## Overview

json-schema-faker generates fake data from JSON schemas. This document covers how to hint the faker for better, more realistic data generation.

## Faker Hints via Keywords

You can add special keywords to your schema properties to guide data generation:

### Common Patterns

```json
{
  "properties": {
    "email": {
      "type": "string",
      "faker": "internet.email"
    },
    "firstName": {
      "type": "string",
      "faker": "name.firstName"
    },
    "lastName": {
      "type": "string",
      "faker": "name.lastName"
    },
    "address": {
      "type": "string",
      "faker": "address.streetAddress"
    },
    "city": {
      "type": "string",
      "faker": "address.city"
    },
    "phone": {
      "type": "string",
      "faker": "phone.phoneNumber"
    },
    "url": {
      "type": "string",
      "format": "uri"
    },
    "date": {
      "type": "string",
      "format": "date"
    }
  }
}
```

### Available Faker Methods

The faker library includes methods organized by category:

- **name**: firstName, lastName, fullName, jobTitle
- **internet**: email, url, username, password, ipv4, ipv6
- **phone**: phoneNumber, phoneNumberFormat
- **address**: zipCode, city, cityPrefix, countryCodes, countryCode, latitude, longitude, streetAddress
- **company**: companyName, catchPhrase, bs
- **lorem**: word, words, sentence, sentences, paragraph, paragraphs
- **date**: past, future, recentDate, dateTime, weekday, month
- **helpers**: randomize, slugify, randomBetween
- **database**: column, type, collation, engine

### Custom Faker Methods (in this skill)

This skill extends the faker with domain-specific methods:

- **currencyCode**: Generates ISO 4217 currency codes (USD, EUR, ILS, etc.)
- **countryCode**: Generates ISO 3166-1 alpha-2 country codes (US, GB, IL, etc.)
- **timeWindow**: Generates time in HH:MM format (for check-in/check-out times)

Use them like:

```json
{
  "properties": {
    "currency": {
      "type": "string",
      "faker": "currencyCode"
    },
    "country": {
      "type": "string",
      "faker": "countryCode"
    },
    "checkInTime": {
      "type": "string",
      "faker": "timeWindow"
    }
  }
}
```

## Schema Constraints Impact

The following schema constraints affect generation:

- **minimum/maximum**: Enforced for numeric values
- **minLength/maxLength**: Enforced for string lengths
- **pattern**: Regex patterns are validated; generation may fail if patterns are too restrictive
- **enum**: Always selects from the provided list
- **format**: Generates appropriate data (uri, email, date, etc.)
- **required**: All required fields are generated
- **additionalProperties**: If false, only listed properties are generated

## Data Validation

All generated records are validated against the schema using AJV (Another JSON Schema Validator). Only valid records are returned.

## Generation Tips

1. **Use format hints** - `"format": "email"` guides faker better than just `"type": "string"`
2. **Specify patterns carefully** - Very restrictive regex patterns may cause generation failures
3. **Provide enums** - For constrained fields, enums ensure realistic, valid values
4. **Use faker keywords** - Explicit faker hints produce more realistic data
5. **Set reasonable constraints** - min/max/minLength/maxLength guide generation

## Example Schema Enhancement

Before (generic):

```json
{
  "type": "string",
  "description": "Email address"
}
```

After (faker hint):

```json
{
  "type": "string",
  "format": "email",
  "faker": "internet.email"
}
```

This produces realistic email addresses instead of random strings.
