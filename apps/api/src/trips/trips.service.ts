import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { AiFormatterService, BasicItinerary, TripPlanResponse } from './ai-formatter.service';
import { PlanTripDto } from './dto/plan-trip.dto';
import { PoiService } from './poi.service';
import { writeRuntimeLog } from './runtime-log.util';

@Injectable()
export class TripsService {
  private readonly logger = new Logger(TripsService.name);

  constructor(
    private readonly aiFormatterService: AiFormatterService,
    private readonly poiService: PoiService,
  ) {}

  async planTrip(input: PlanTripDto): Promise<TripPlanResponse> {
    if (input.source.trim().toLowerCase() === input.destination.trim().toLowerCase()) {
      throw new BadRequestException('source and destination cannot be the same');
    }

    const start = new Date(input.startDate);
    const end = input.returnDate ? new Date(input.returnDate) : null;

    if (Number.isNaN(start.getTime())) {
      throw new BadRequestException('startDate must be a valid date');
    }
    if (end && Number.isNaN(end.getTime())) {
      throw new BadRequestException('returnDate must be a valid date');
    }

    const isRoundTrip = Boolean(end);

    let totalDays = 1;
    if (end) {
      if (end < start) {
        throw new BadRequestException('returnDate must be on or after startDate');
      }
      const millisecondsPerDay = 1000 * 60 * 60 * 24;
      totalDays = Math.floor((end.getTime() - start.getTime()) / millisecondsPerDay) + 1;
    }

    const days = Array.from({ length: totalDays }, (_, index) => {
      const day = index + 1;

      if (day === 1) {
        return {
          day,
          plan: `Travel from ${input.source} to ${input.destination}`,
        };
      }

      if (isRoundTrip && day === totalDays) {
        return {
          day,
          plan: `Return from ${input.destination} to ${input.source}`,
        };
      }

      return {
        day,
        plan: `Explore ${input.destination}`,
      };
    });

    let placesByDay = new Map<number, string[]>();
    try {
      const candidatePlaces = this.poiService.getPlaces(input.destination, input.interests);
      placesByDay = this.groupPlacesForExploreDays(days, candidatePlaces);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown POI service error';
      this.logger.warn(`POI enrichment skipped: ${message}`);
      await writeRuntimeLog('poi_enrichment_skipped', {
        source: input.source,
        destination: input.destination,
        interests: input.interests ?? [],
        errorMessage: message,
        errorStack: error instanceof Error ? error.stack : undefined,
      });
    }

    const enrichedDays = days.map((day) => ({
      ...day,
      ...(placesByDay.has(day.day) ? { places: placesByDay.get(day.day) } : {}),
    }));

    const basicItinerary: BasicItinerary = {
      tripSummary: `Trip from ${input.source} to ${input.destination} for ${totalDays} day(s)`,
      totalDays,
      isRoundTrip,
      days: enrichedDays,
    };

    try {
      return await this.aiFormatterService.formatItinerary(input, basicItinerary);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown formatting error';
      this.logger.warn(`Falling back to basic itinerary: ${message}`);
      await writeRuntimeLog('trip_plan_fallback_to_basic', {
        source: input.source,
        destination: input.destination,
        startDate: input.startDate,
        returnDate: input.returnDate ?? null,
        budget: input.budget ?? null,
        errorMessage: message,
        errorStack: error instanceof Error ? error.stack : undefined,
      });
      return {
        ...basicItinerary,
        narrative: 'Basic plan generated. Enhancing details...',
      };
    }
  }

  private groupPlacesForExploreDays(
    days: Array<{ day: number; plan: string }>,
    places: string[],
  ): Map<number, string[]> {
    const grouped = new Map<number, string[]>();
    const exploreDays = days.filter((day) => day.plan.toLowerCase().startsWith('explore '));

    if (exploreDays.length === 0 || places.length === 0) {
      return grouped;
    }

    const placesPerDay = 3;
    exploreDays.forEach((exploreDay, index) => {
      const start = (index * placesPerDay) % places.length;
      const picks = Array.from({ length: Math.min(placesPerDay, places.length) }, (_, offset) => {
        return places[(start + offset) % places.length];
      });
      grouped.set(exploreDay.day, [...new Set(picks)]);
    });

    return grouped;
  }
}
