import { PlanTripDto } from '../dto/plan-trip.dto';

type BasicItinerary = {
  tripSummary: string;
  totalDays: number;
  isRoundTrip: boolean;
  days: Array<{ day: number; plan: string; places?: string[] }>;
};

export const buildTripUserPrompt = (input: PlanTripDto, itinerary: BasicItinerary): string => {
  return `
Enhance this travel itinerary into the required structured format.

Trip Input:
- Source: ${input.source}
- Destination: ${input.destination}
- Start Date: ${input.startDate}
- Return Date: ${input.returnDate ?? 'N/A (one-way)'}
- Budget: ${input.budget ?? 'Not provided'}

Existing itinerary:
${JSON.stringify(itinerary, null, 2)}

Requirements:
- Preserve factual route direction and trip duration.
- Keep plans realistic for families.
- Include daily meal suggestions.
- Use provided POIs when present on Explore days.
- Do not invent or replace POI names; only use the provided places list.
- Keep output as strict JSON matching the schema.
`.trim();
};
