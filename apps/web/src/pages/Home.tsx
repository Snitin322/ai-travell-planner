import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { planTrip } from '../api/trips'
import Loader from '../components/Loader'
import TripForm from '../components/TripForm'
import type { TripPlanRequest, TripPlanResponse } from '../types/trip'

export type TripLocationState = {
  request: TripPlanRequest
  result: TripPlanResponse
}

export default function Home() {
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handlePlanTrip(payload: TripPlanRequest) {
    try {
      setError(null)
      setIsLoading(true)
      const result = await planTrip(payload)
      navigate('/trip', {
        state: {
          request: payload,
          result,
        } satisfies TripLocationState,
      })
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to plan trip right now.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-100 px-6 py-12">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.14),_transparent_44%),radial-gradient(circle_at_85%_15%,_rgba(99,102,241,0.18),_transparent_36%)]" />
      <section className="relative z-10 w-full max-w-6xl rounded-[32px] border border-slate-200 bg-white px-8 py-10 shadow-[0_24px_70px_rgba(15,23,42,0.12)] lg:px-12">
        <div className="mb-9 text-center">
          <p className="mb-4 inline-flex rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-sky-700">
            Smart Trip Designer
          </p>
          <h1 className="bg-gradient-to-r from-sky-600 via-indigo-600 to-violet-600 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl">
            AI Travel Planner
          </h1>
          <p className="mx-auto mt-3 max-w-3xl text-base text-slate-600">
            Build a detailed travel plan in seconds with intelligent, day-by-day suggestions.
          </p>
        </div>

        {isLoading ? (
          <Loader />
        ) : (
          <>
            <TripForm onSubmit={handlePlanTrip} isSubmitting={isLoading} />
            {error ? (
              <div className="mx-auto mt-6 max-w-5xl rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 shadow-sm">
                {error}
              </div>
            ) : null}
          </>
        )}
      </section>
    </main>
  )
}
