# Work Log

## 2026-04-21 - Trip Planning MVP (Backend)

### Objective

Upgrade `POST /v1/trips/plan` to accept real request input and return a basic generated itinerary without AI, DB, or external APIs.

### What Was Built

- Added DTO schema in `apps/api/src/trips/dto/plan-trip.dto.ts` using `zod`.
- Updated `apps/api/src/trips/trips.controller.ts` to:
  - accept request body
  - validate payload
  - return formatted validation errors for bad input
  - call service method with typed input
- Implemented `planTrip()` in `apps/api/src/trips/trips.service.ts`:
  - detects one-way vs round-trip
  - calculates total days
  - generates per-day itinerary
  - handles edge-case errors

### Response Contract Implemented

```json
{
  "tripSummary": "string",
  "totalDays": 1,
  "isRoundTrip": false,
  "days": [
    {
      "day": 1,
      "plan": "string"
    }
  ]
}
```

### Edge Cases Covered

- Missing `returnDate` => one-way trip.
- Invalid `startDate` or `returnDate` => `400 Bad Request`.
- `source === destination` (case-insensitive) => `400 Bad Request`.
- `returnDate < startDate` => `400 Bad Request`.

### Notes

- Validation is currently handled in controller with `zod` parse + error mapping.
- No persistence layer yet (MVP logic only).

## 2026-04-22 - AI Formatter Integration + Runtime Diagnostics

### Objective

Enhance the basic itinerary using OpenAI while preserving safe fallback behavior and improving runtime troubleshooting.

### What Was Built

- Added `apps/api/src/trips/ai-formatter.service.ts`:
  - calls OpenAI with `process.env.OPENAI_API_KEY`
  - sends dedicated system and user prompts
  - parses AI response as JSON with runtime shape checks
  - retries failed formatting attempts (`2` attempts)
- Added prompt files:
  - `apps/api/src/trips/prompts/system.prompt.ts`
  - `apps/api/src/trips/prompts/user.prompt.ts`
  - `apps/api/src/trips/prompts/prompt.constants.ts`
- Updated `apps/api/src/trips/trips.service.ts`:
  - keeps existing basic itinerary generation
  - attempts AI enhancement after base plan generation
  - falls back safely when AI fails
- Updated `apps/api/src/trips/trips.module.ts`:
  - registered `AiFormatterService` provider
- Added runtime diagnostics:
  - console warnings for each failed AI attempt
  - fallback warning in `TripsService`
  - file log utility `apps/api/src/trips/runtime-log.util.ts`
  - runtime issues written to `apps/api/logs/runtime-issues.log` (JSON lines)
- Added env auto-load:
  - `apps/api/src/main.ts` now imports `dotenv/config`
  - `dotenv` added as dependency

### Response Contract (Current Runtime Behavior)

- AI success:
  - returns structured response with `days[].title`, `activities`, `food`, `notes`, and top-level `narrative`
- AI failure (missing key, quota, invalid response, etc.):
  - returns basic itinerary
  - includes:
    - `narrative: "Basic plan generated. Enhancing details..."`

### Issues Encountered

- PowerShell execution policy blocked `npm`/`pnpm` `.ps1` launchers.
  - Working command path in this environment: `npm.cmd ...`
- OpenAI account returned `429 quota exceeded`, triggering expected fallback.

### Notes

- This is currently resilient by design: trip planning endpoint remains usable even when AI enhancement is unavailable.
- Runtime issue details can now be inspected from logs without reproducing in debugger.

## 2026-04-22 - Documentation Update Preference

### Objective

Capture the preferred documentation workflow for future updates.

### Decision

- When asked to update docs, append today's dated details.
- Do not rewrite or replace previous day entries.
- Keep historical sections intact for traceability.

## 2026-04-22 22:57 - POI Enrichment for Explore Days

### Objective

Add deterministic Points of Interest (POIs) to enrich Explore days without changing trip structure.

### What Was Built

- Extended DTO in `apps/api/src/trips/dto/plan-trip.dto.ts`:
  - added optional `interests?: string[]`
  - validation enforces string array with max length `5`
- Added `apps/api/src/trips/poi.service.ts`:
  - deterministic hardcoded POI mapping by destination and interests
  - supports `nature`, `food`, `temple`
  - returns generic popular places when interests are missing
  - returns max `10` places
- Updated `apps/api/src/trips/trips.service.ts`:
  - calls `PoiService` after base itinerary generation
  - attaches POIs only to `Explore` days (`places` field)
  - keeps Travel/Return days unchanged
  - if POI logic fails, continues trip planning without `places` and logs internally
- Updated AI prompt context in `apps/api/src/trips/prompts/user.prompt.ts`:
  - includes POIs from itinerary context
  - instructs AI to not invent/replace POI names
- Updated module wiring in `apps/api/src/trips/trips.module.ts`:
  - registered `PoiService`

### Tests Added / Updated

- Added `apps/api/src/trips/poi.service.spec.ts`:
  - returns mapped places for valid interests
  - returns default places when interests missing
  - enforces max `<= 10` places
- Updated `apps/api/src/trips/trips.service.spec.ts`:
  - POIs attached only on Explore days
  - Travel/Return days not modified
  - POI failure handled gracefully
- Verification:
  - `npm.cmd test -- trips`
  - `4` suites passed, `15` tests passed

## 2026-04-23 - Frontend Web App Implementation

### Objective

Deliver the initial frontend experience for trip planning with API-driven results and resilient UI states.

### What Was Built

- Built frontend web app using React + TypeScript + Tailwind.
- Implemented home page with `TripForm`.
- Added `TripResult` page.
- Added reusable `DayCard` and `PlacesList` UI components.
- Integrated API call to `/v1/trips/plan`.
- Implemented loading and error states for request lifecycle handling.
