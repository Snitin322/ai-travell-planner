import { Module } from '@nestjs/common';
import { AiFormatterService } from './ai-formatter.service';
import { PoiService } from './poi.service';
import { TripsService } from './trips.service';
import { TripsController } from './trips.controller';

@Module({
  providers: [TripsService, AiFormatterService, PoiService],
  controllers: [TripsController],
})
export class TripsModule {}
