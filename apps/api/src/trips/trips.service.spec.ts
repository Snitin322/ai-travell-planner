import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { AiFormatterService } from './ai-formatter.service';
import { PoiService } from './poi.service';
import { TripsService } from './trips.service';

describe('TripsService', () => {
  let service: TripsService;
  let aiFormatterService: { formatItinerary: jest.Mock };
  let poiService: { getPlaces: jest.Mock };

  beforeEach(async () => {
    aiFormatterService = {
      formatItinerary: jest.fn().mockImplementation((_input, itinerary) => ({
        ...itinerary,
        days: itinerary.days.map((day: { day: number; plan: string }) => ({
          day: day.day,
          title: day.plan,
          activities: [day.plan],
          food: {
            breakfast: 'Hotel breakfast',
            lunch: 'Local restaurant',
            dinner: 'Family diner',
          },
          notes: 'Keep hydration and rest breaks.',
        })),
        narrative: 'Enhanced plan generated.',
      })),
    };
    poiService = {
      getPlaces: jest.fn().mockReturnValue(['Solang Valley', 'Hadimba Temple', 'Mall Road Manali']),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TripsService,
        {
          provide: AiFormatterService,
          useValue: aiFormatterService,
        },
        {
          provide: PoiService,
          useValue: poiService,
        },
      ],
    }).compile();

    service = module.get<TripsService>(TripsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('plans a one-way trip when returnDate is missing', async () => {
    const result = await service.planTrip({
      source: 'Delhi',
      destination: 'Goa',
      startDate: '2026-05-01',
    });

    expect(result.isRoundTrip).toBe(false);
    expect(result.totalDays).toBe(1);
    expect(aiFormatterService.formatItinerary).toHaveBeenCalledTimes(1);
  });

  it('plans a round trip with travel, explore, and return days', async () => {
    const result = await service.planTrip({
      source: 'Delhi',
      destination: 'Goa',
      startDate: '2026-05-01',
      returnDate: '2026-05-04',
    });

    expect(result.isRoundTrip).toBe(true);
    expect(result.totalDays).toBe(4);
    expect(aiFormatterService.formatItinerary).toHaveBeenCalledTimes(1);
    expect(poiService.getPlaces).toHaveBeenCalledWith('Goa', undefined);
  });

  it('falls back to basic itinerary when AI formatting fails', async () => {
    aiFormatterService.formatItinerary.mockRejectedValueOnce(new Error('ai-failed'));

    const result = await service.planTrip({
      source: 'Delhi',
      destination: 'Goa',
      startDate: '2026-05-01',
      returnDate: '2026-05-02',
    });

    expect(result).toEqual({
      tripSummary: 'Trip from Delhi to Goa for 2 day(s)',
      totalDays: 2,
      isRoundTrip: true,
      days: [
        { day: 1, plan: 'Travel from Delhi to Goa' },
        { day: 2, plan: 'Return from Goa to Delhi' },
      ],
      narrative: 'Basic plan generated. Enhancing details...',
    });
  });

  it('attaches POIs only to Explore days in fallback response', async () => {
    aiFormatterService.formatItinerary.mockRejectedValueOnce(new Error('ai-failed'));
    poiService.getPlaces.mockReturnValueOnce([
      'Solang Valley',
      'Hadimba Temple',
      'Mall Road Manali',
      'Jogini Falls',
    ]);

    const result = await service.planTrip({
      source: 'Delhi',
      destination: 'Manali',
      startDate: '2026-05-01',
      returnDate: '2026-05-04',
      interests: ['nature', 'temple'],
    });

    expect(result.days).toEqual([
      { day: 1, plan: 'Travel from Delhi to Manali' },
      { day: 2, plan: 'Explore Manali', places: ['Solang Valley', 'Hadimba Temple', 'Mall Road Manali'] },
      { day: 3, plan: 'Explore Manali', places: ['Jogini Falls', 'Solang Valley', 'Hadimba Temple'] },
      { day: 4, plan: 'Return from Manali to Delhi' },
    ]);
  });

  it('handles POI service failure gracefully', async () => {
    aiFormatterService.formatItinerary.mockRejectedValueOnce(new Error('ai-failed'));
    poiService.getPlaces.mockImplementationOnce(() => {
      throw new Error('poi-failed');
    });

    const result = await service.planTrip({
      source: 'Delhi',
      destination: 'Manali',
      startDate: '2026-05-01',
      returnDate: '2026-05-03',
    });

    expect(result.days).toEqual([
      { day: 1, plan: 'Travel from Delhi to Manali' },
      { day: 2, plan: 'Explore Manali' },
      { day: 3, plan: 'Return from Manali to Delhi' },
    ]);
  });

  it('throws when source and destination are the same', async () => {
    await expect(
      service.planTrip({
        source: 'Goa',
        destination: 'goa',
        startDate: '2026-05-01',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws when returnDate is before startDate', async () => {
    await expect(
      service.planTrip({
        source: 'Delhi',
        destination: 'Goa',
        startDate: '2026-05-10',
        returnDate: '2026-05-05',
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
