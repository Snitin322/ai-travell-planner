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
    <main className="relative min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center px-6 py-12">
      
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(99,102,241,0.25),transparent_40%),radial-gradient(circle_at_80%_0%,rgba(56,189,248,0.25),transparent_40%)]" />
  
      <section className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        
        {/* LEFT SIDE (Branding) */}
        <div className="text-center lg:text-left space-y-6">
          <p className="inline-flex rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-indigo-700">
            Smart Trip Designer
          </p>
  
          <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight">
            Plan smarter, <br />
            <span className="bg-gradient-to-r from-indigo-600 to-sky-500 bg-clip-text text-transparent">
              travel better
            </span>
          </h1>
  
          <p className="text-slate-600 max-w-md mx-auto lg:mx-0">
            Create personalized travel itineraries in seconds with AI-powered
            recommendations tailored to your interests.
          </p>
  
          {/* Optional trust badges */}
          <div className="flex justify-center lg:justify-start gap-4 text-sm text-slate-500">
            <span>⚡ Instant plans</span>
            <span>🎯 Personalized</span>
            <span>🌍 Global</span>
          </div>
        </div>
  
        {/* RIGHT SIDE (Form Card) */}
        <div className="bg-white/80 backdrop-blur-xl border border-slate-200 shadow-2xl rounded-3xl p-8 transition hover:shadow-3xl">
          
          {isLoading ? (
            <Loader />
          ) : (
            <>
              <TripForm onSubmit={handlePlanTrip} isSubmitting={isLoading} />
  
              {error && (
                <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                  {error}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  )
}
