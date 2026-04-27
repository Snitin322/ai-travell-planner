import type { TripDay } from '../types/trip'
import PlacesList from './PlacesList'

type DayCardProps = {
  dayData: TripDay
}

function getDayType(plan: string) {
  const normalized = plan.toLowerCase()
  if (normalized.startsWith('travel')) {
    return 'travel'
  }
  if (normalized.startsWith('explore')) {
    return 'explore'
  }
  if (normalized.startsWith('return')) {
    return 'return'
  }
  return 'other'
}

export default function DayCard({ dayData }: DayCardProps) {
  const dayType = getDayType(dayData.plan)
  const isExplore = dayType === 'explore'

  return (
    <article
      className={`rounded-2xl border bg-white p-5 shadow-sm transition ${
        isExplore ? 'border-indigo-200 ring-2 ring-indigo-100' : 'border-slate-200'
      }`}
    >
      <header className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-indigo-600">Day {dayData.day}</p>
        {isExplore ? (
          <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
            Explore ✨
          </span>
        ) : null}
      </header>

      <h3 className="text-base font-semibold text-slate-800">{dayData.plan}</h3>

      {dayType === 'travel' && (
        <p className="mt-3 text-sm text-slate-600">🚗 Travel day - settle in and enjoy the journey.</p>
      )}

      {dayType === 'return' && (
        <p className="mt-3 text-sm text-slate-600">🏠 Return day - heading back with great memories.</p>
      )}

      {dayType === 'explore' && dayData.places?.length ? (
        <PlacesList places={dayData.places} />
      ) : null}
    </article>
  )
}
