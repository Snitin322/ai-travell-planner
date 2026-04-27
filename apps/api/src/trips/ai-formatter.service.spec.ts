import { InternalServerErrorException } from '@nestjs/common';
import { AiFormatterService, BasicItinerary, EnhancedTripPlan } from './ai-formatter.service';
import { PlanTripDto } from './dto/plan-trip.dto';

const mockCreate = jest.fn();

jest.mock('openai', () => ({
  __esModule: true,
  default: jest.fn().mockImplementation(() => ({
    chat: {
      completions: {
        create: mockCreate,
      },
    },
  })),
}));

describe('AiFormatterService', () => {
  let service: AiFormatterService;

  const input: PlanTripDto = {
    source: 'Delhi',
    destination: 'Goa',
    startDate: '2026-05-01',
    returnDate: '2026-05-03',
    budget: 50000,
  };

  const itinerary: BasicItinerary = {
    tripSummary: 'Trip from Delhi to Goa for 3 day(s)',
    totalDays: 3,
    isRoundTrip: true,
    days: [
      { day: 1, plan: 'Travel from Delhi to Goa' },
      { day: 2, plan: 'Explore Goa' },
      { day: 3, plan: 'Return from Goa to Delhi' },
    ],
  };

  const enhancedResponse: EnhancedTripPlan = {
    tripSummary: 'Family road trip: Delhi to Goa',
    totalDays: 3,
    isRoundTrip: true,
    days: [
      {
        day: 1,
        title: 'Drive south with scenic breaks',
        activities: ['Start early', 'Scenic stop', 'Hotel check-in'],
        food: {
          breakfast: 'Home-packed meal',
          lunch: 'Highway family restaurant',
          dinner: 'Hotel dining',
        },
        notes: 'Keep kids hydrated and stretch every 2 hours.',
      },
    ],
    narrative: 'A balanced road trip with manageable drive durations.',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.OPENAI_API_KEY = 'test-key';
    service = new AiFormatterService();
  });

  it('returns parsed AI response on success', async () => {
    mockCreate.mockResolvedValue({
      choices: [{ message: { content: JSON.stringify(enhancedResponse) } }],
    });

    const result = await service.formatItinerary(input, itinerary);

    expect(result).toEqual(enhancedResponse);
    expect(mockCreate).toHaveBeenCalledTimes(1);
  });

  it('retries when JSON is invalid and succeeds on second attempt', async () => {
    mockCreate
      .mockResolvedValueOnce({
        choices: [{ message: { content: 'not-json' } }],
      })
      .mockResolvedValueOnce({
        choices: [{ message: { content: JSON.stringify(enhancedResponse) } }],
      });

    const result = await service.formatItinerary(input, itinerary);

    expect(result).toEqual(enhancedResponse);
    expect(mockCreate).toHaveBeenCalledTimes(2);
  });

  it('throws after retry attempts are exhausted', async () => {
    mockCreate
      .mockResolvedValueOnce({
        choices: [{ message: { content: 'still-not-json' } }],
      })
      .mockRejectedValueOnce(new Error('OpenAI unavailable'));

    await expect(service.formatItinerary(input, itinerary)).rejects.toThrow(
      InternalServerErrorException,
    );
    expect(mockCreate).toHaveBeenCalledTimes(2);
  });
});
