# Build Process

## Prerequisites

- Node.js runtime available.
- Project path: `C:\Users\ashis\ai-travel-planner\apps\api`

## Install Dependencies

If dependencies are not installed:

```powershell
cd C:\Users\ashis\ai-travel-planner\apps\api
npm.cmd install
```

If `npm` PowerShell scripts are blocked in your environment, use `npm.cmd` commands as shown above.

## Compile (Optional for Local Dev)

```powershell
cd C:\Users\ashis\ai-travel-planner\apps\api
npm.cmd run build
```

Expected result:

- Build succeeds and output is generated in `apps/api/dist`.

## Run API (Watch Mode)

```powershell
cd C:\Users\ashis\ai-travel-planner\apps\api
npm.cmd run start:dev
```

Expected result:

- API starts on configured port (default `3000`).
- Watch mode recompiles on file changes.

## Environment Variables

Create/update `apps/api/.env`:

```env
OPENAI_API_KEY=your_openai_api_key
PORT=3000
```

Notes:

- `.env` is auto-loaded at runtime via `dotenv/config`.
- AI enhancement falls back to basic itinerary when key/quota/API response issues occur.
