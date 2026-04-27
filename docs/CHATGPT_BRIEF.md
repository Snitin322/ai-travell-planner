# ChatGPT Brief (Copy/Paste)

We are building an AI Travel Planner MVP with NestJS backend and React frontend.

## Current Progress

- Implemented `POST /v1/trips/plan`.
- Added request validation using `zod` with fields:
  - `source` (required)
  - `destination` (required)
  - `startDate` (required date string)
  - `returnDate` (optional date string)
  - `budget` (optional positive number)
- Implemented trip planning logic:
  - one-way if `returnDate` missing
  - round-trip if `returnDate` present
  - `Day 1 = Travel`, middle days = `Explore`, last day = `Return` for round-trip
- Added errors for:
  - same source and destination
  - invalid dates
  - return date before start date
- Added/updated tests:
  - service unit tests for happy paths + edge cases
  - controller test dependency setup
- Build and tests are passing.

## API Response Shape

```json
{
  "tripSummary": "string",
  "totalDays": 4,
  "isRoundTrip": true,
  "days": [
    { "day": 1, "plan": "Travel from A to B" },
    { "day": 2, "plan": "Explore B" },
    { "day": 3, "plan": "Explore B" },
    { "day": 4, "plan": "Return from B to A" }
  ]
}
```

## Next Feature Request Template

Please build the next feature for this project using the current architecture. Keep code clean, typed, and simple. Include:

1. API changes
2. DTO/schema changes
3. Service logic
4. Error handling
5. Unit tests
6. Run/build/test instructions

## 2026-04-22 - AI Formatter Update

- Added `AiFormatterService` to enhance base itinerary using OpenAI.
- Added prompt files:
  - `apps/api/src/trips/prompts/system.prompt.ts`
  - `apps/api/src/trips/prompts/user.prompt.ts`
  - `apps/api/src/trips/prompts/prompt.constants.ts`
- Updated `TripsService.planTrip()` flow:
  1. build basic itinerary
  2. call AI formatter
  3. return enhanced output
- Added fallback when AI fails:
  - returns basic itinerary with
  - `narrative: "Basic plan generated. Enhancing details..."`
- Added runtime diagnostics:
  - retry/fallback warning logs
  - file logs in `apps/api/logs/runtime-issues.log`
- Added `.env` auto-loading in startup via `dotenv/config`.
- Added tests for AI success, invalid JSON retry, and fallback behavior.

## 2026-04-22 22:57 - POI Enrichment Update

- Added optional request field: `interests?: string[]` (max 5 items).
- Added `PoiService` with deterministic hardcoded place mapping by destination/interests.
- Updated `planTrip()` to enrich only `Explore` days with `places` (2-3 POIs/day), without changing travel/return logic.
- Added graceful POI failure handling:
  - API continues without `places`
  - internal warning/runtime logging captures failure
- Updated AI user prompt context:
  - includes POIs from itinerary input
  - instructs AI to not invent or replace POI names
- Added POI-focused tests and updated service tests.

## 2026-04-23 - Frontend App Update

- Built frontend web app using React + TypeScript + Tailwind.
- Added `Home` page with `TripForm`.
- Added `TripResult` page to display itinerary.
- Added `DayCard` and `PlacesList` components.
- Integrated `POST /v1/trips/plan` API from frontend.
- Added loading and error states for API request handling.
