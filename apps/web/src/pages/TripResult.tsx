import { Link, useLocation } from 'react-router-dom'
import DayCard from '../components/DayCard'
import type { TripLocationState } from './Home'

function getRouteTitle(requestState: TripLocationState | null): string {
  if (requestState) {
    return `${requestState.request.source} → ${requestState.request.destination} Trip`
  }
  return 'Your Planned Trip'
}

export default function TripResult() {
  const location = useLocation()
  const state = (location.state as TripLocationState | null) ?? null
  const result = state?.result

  if (!result) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col items-center justify-center px-4 py-8">
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <p className="text-slate-700">No trip found yet. Start planning to see your itinerary.</p>
          <Link
            to="/"
            className="mt-4 inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            Plan another trip
          </Link>
        </div>
      </main>
    )
  }

  const routeTitle = getRouteTitle(state)

  return (
    <main className="mx-auto min-h-screen w-full max-w-4xl px-4 py-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <p className="text-sm font-medium text-indigo-600">Your itinerary is ready 🎉</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">{routeTitle}</h1>
        <p className="mt-3 text-sm text-slate-600 sm:text-base">{result.tripSummary}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {result.totalDays} day{result.totalDays > 1 ? 's' : ''}
          </span>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
            {result.isRoundTrip ? 'Round Trip' : 'One Way'}
          </span>
        </div>
      </section>

      <section className="mt-5 grid gap-4">
        {result.days.map((day) => (
          <DayCard key={`${day.day}-${day.plan}`} dayData={day} />
        ))}
      </section>

      <div className="mt-6">
        <Link
          to="/"
          className="inline-flex rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Plan another trip
        </Link>
      </div>
    </main>
  )
}
