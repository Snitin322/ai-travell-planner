# Test Process

## Unit Tests Added for Trip Planner

Test files:

- `apps/api/src/trips/trips.service.spec.ts`
- `apps/api/src/trips/trips.controller.spec.ts`
- `apps/api/src/trips/ai-formatter.service.spec.ts`

## Run Targeted Tests

```powershell
cd C:\Users\ashis\ai-travel-planner\apps\api
npm.cmd test -- trips
```

Current status:

- `3` suites passed
- `10` tests passed

## Service Scenarios Covered

- One-way trip planning (missing `returnDate`)
- Round-trip itinerary generation
- Validation error for same source and destination
- Validation error for return date before start date
- AI formatting success path (mocked OpenAI)
- AI invalid JSON then retry success
- AI retries exhausted
- Trips service fallback to basic itinerary when AI formatting fails

## Manual API Test

Start API in one terminal, then use another terminal:

```powershell
npm.cmd run start:dev
```

Send request (Postman or terminal):

```powershell
Invoke-RestMethod -Method Post `
  -Uri "http://localhost:3000/v1/trips/plan" `
  -ContentType "application/json" `
  -Body '{"source":"Delhi","destination":"Goa","startDate":"2026-05-01","returnDate":"2026-05-04","budget":50000}'
```

Expected (AI available):

- JSON includes `tripSummary`, `totalDays`, `isRoundTrip`, `days` (enhanced structure), and `narrative`.

Expected (AI unavailable/quota/key issue):

- endpoint still returns `200` with basic itinerary plus:
  - `narrative: "Basic plan generated. Enhancing details..."`

## Runtime Log Inspection

When AI fails at runtime, inspect:

- `apps/api/logs/runtime-issues.log`

The log file uses JSON lines and records:

- `ai_formatter_attempt_failed`
- `trip_plan_fallback_to_basic`

## 2026-04-22 22:57 - POI Feature Test Additions

### New/Updated Test Files

- Added: `apps/api/src/trips/poi.service.spec.ts`
- Updated: `apps/api/src/trips/trips.service.spec.ts`

### Run Command

```powershell
cd C:\Users\ashis\ai-travel-planner\apps\api
npm.cmd test -- trips
```

Current status:

- `4` suites passed
- `15` tests passed

### Additional Scenarios Covered

- POI service returns mapped places for valid interests
- POI service returns default places when interests are omitted
- POI service result size capped at `10`
- Trips service enriches only Explore days with `places`
- Travel/Return days remain unchanged
- POI service failures do not break API response flow
