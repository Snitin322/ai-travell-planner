export type TripDay = {
  day: number
  plan: string
  places?: string[]
}

export type TripPlanResponse = {
  tripSummary: string
  totalDays: number
  isRoundTrip: boolean
  days: TripDay[]
}

export type TripPlanRequest = {
  source: string
  destination: string
  startDate: string
  returnDate?: string
  budget?: number
  interests?: string[]
}
