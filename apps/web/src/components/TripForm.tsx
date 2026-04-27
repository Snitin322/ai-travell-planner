import { useMemo, useState } from 'react'
import type { TripPlanRequest } from '../types/trip'

type TripFormProps = {
  onSubmit: (payload: TripPlanRequest) => Promise<void>
  isSubmitting: boolean
}

type FormState = {
  source: string
  destination: string
  startDate: string
  returnDate: string
  budget: string
  interests: string
}

const INITIAL_FORM: FormState = {
  source: '',
  destination: '',
  startDate: '',
  returnDate: '',
  budget: '',
  interests: '',
}

export default function TripForm({ onSubmit, isSubmitting }: TripFormProps) {
  const [form, setForm] = useState<FormState>(INITIAL_FORM)
  const [validationError, setValidationError] = useState<string | null>(null)

  const parsedInterests = useMemo(
    () =>
      form.interests
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean),
    [form.interests],
  )

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidationError(null)

    if (parsedInterests.length > 5) {
      setValidationError('Please keep interests to a maximum of 5.')
      return
    }

    const payload: TripPlanRequest = {
      source: form.source.trim(),
      destination: form.destination.trim(),
      startDate: form.startDate,
    }

    if (form.returnDate) {
      payload.returnDate = form.returnDate
    }
    if (form.budget) {
      payload.budget = Number(form.budget)
    }
    if (parsedInterests.length) {
      payload.interests = parsedInterests
    }

    await onSubmit(payload)
  }

  return (
    <div className="mx-auto w-full max-w-5xl">
      <form
        onSubmit={handleSubmit}
        className="space-y-8 rounded-3xl border border-slate-200 bg-slate-50/80 p-6 sm:p-8 lg:p-10"
      >
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Plan a Trip</h2>
          <p className="mt-2 text-sm text-slate-500">Tell us where and when, then let AI craft your itinerary.</p>
        </div>

        <section className="space-y-4">
          <h3 className="text-xl font-bold text-slate-900">Where are you going?</h3>
          <div className="grid gap-5 xl:grid-cols-2">
            <label className="space-y-2 text-sm font-semibold text-slate-700">
              <span>From</span>
              <input
                required
                value={form.source}
                onChange={(event) => setForm((prev) => ({ ...prev, source: event.target.value }))}
                placeholder="e.g. Mumbai"
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
              />
            </label>

            <label className="space-y-2 text-sm font-semibold text-slate-700">
              <span>To</span>
              <input
                required
                value={form.destination}
                onChange={(event) => setForm((prev) => ({ ...prev, destination: event.target.value }))}
                placeholder="e.g. Goa"
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
              />
            </label>
          </div>
        </section>

        <section className="space-y-4">
          <h3 className="text-xl font-bold text-slate-900">When?</h3>
          <div className="grid gap-5 xl:grid-cols-2">
            <label className="space-y-2 text-sm font-semibold text-slate-700">
              <span>Departure</span>
              <input
                required
                type="date"
                value={form.startDate}
                onChange={(event) => setForm((prev) => ({ ...prev, startDate: event.target.value }))}
                className="w-full cursor-pointer rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-100 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:rounded-lg [&::-webkit-calendar-picker-indicator]:bg-sky-100 [&::-webkit-calendar-picker-indicator]:p-1.5"
              />
            </label>

            <label className="space-y-2 text-sm font-semibold text-slate-700">
              <span>Return (optional)</span>
              <input
                type="date"
                value={form.returnDate}
                onChange={(event) => setForm((prev) => ({ ...prev, returnDate: event.target.value }))}
                className="w-full cursor-pointer rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-100 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:rounded-lg [&::-webkit-calendar-picker-indicator]:bg-sky-100 [&::-webkit-calendar-picker-indicator]:p-1.5"
              />
            </label>
          </div>
        </section>

        <section className="space-y-4">
          <h3 className="text-xl font-bold text-slate-900">Preferences</h3>
          <div className="grid gap-5 xl:grid-cols-2">
            <label className="space-y-2 text-sm font-semibold text-slate-700">
              <span>Budget (optional)</span>
              <input
                type="number"
                min="1"
                value={form.budget}
                onChange={(event) => setForm((prev) => ({ ...prev, budget: event.target.value }))}
                placeholder="e.g. 10000"
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
              />
            </label>

            <label className="space-y-2 text-sm font-semibold text-slate-700">
              <span>Interests (max 5)</span>
              <input
                value={form.interests}
                onChange={(event) => setForm((prev) => ({ ...prev, interests: event.target.value }))}
                placeholder="food, culture, history"
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
              />
            </label>
          </div>
        </section>

        {validationError ? (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">{validationError}</p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-2xl bg-sky-500 px-5 py-3.5 text-base font-semibold text-white shadow-md shadow-sky-200 transition hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-200 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-sky-300"
        >
          {isSubmitting ? 'Planning...' : 'Plan My Trip'}
        </button>
      </form>
    </div>
  )
}
