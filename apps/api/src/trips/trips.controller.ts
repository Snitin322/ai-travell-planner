import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { ZodError } from 'zod';
import { PlanTripDto, planTripSchema } from './dto/plan-trip.dto';
import { TripsService } from './trips.service';

@Controller('v1/trips')
export class TripsController {
  constructor(private readonly tripsService: TripsService) {}

  @Post('/plan')
  planTrip(@Body() body: unknown) {
    try {
      const input: PlanTripDto = planTripSchema.parse(body);
      return this.tripsService.planTrip(input);
    } catch (error) {
      if (error instanceof ZodError) {
        const details = error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        }));
        throw new BadRequestException({
          message: 'Validation failed',
          errors: details,
        });
      }
      throw error;
    }
  }
}