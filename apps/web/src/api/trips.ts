import type { TripPlanRequest, TripPlanResponse } from '../types/trip'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000'

export async function planTrip(payload: TripPlanRequest): Promise<TripPlanResponse> {
  const response = await fetch(`${API_BASE_URL}/v1/trips/plan`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const fallback = 'Something went wrong while planning your trip.'
    try {
      const errorPayload = await response.json()
      throw new Error(errorPayload.message ?? fallback)
    } catch {
      throw new Error(fallback)
    }
  }

  const data = (await response.json()) as TripPlanResponse
  return data
}
