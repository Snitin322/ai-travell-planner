import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import OpenAI from 'openai';
import { ChatCompletionMessageParam } from 'openai/resources/chat/completions';
import { PlanTripDto } from './dto/plan-trip.dto';
import { MAX_FORMATTER_ATTEMPTS, TRIP_PLANNER_MODEL, TRIP_PLANNER_TEMPERATURE } from './prompts/prompt.constants';
import { TRIP_SYSTEM_PROMPT } from './prompts/system.prompt';
import { buildTripUserPrompt } from './prompts/user.prompt';
import { writeRuntimeLog } from './runtime-log.util';

export interface BasicItineraryDay {
  day: number;
  plan: string;
  places?: string[];
}

export interface BasicItinerary {
  tripSummary: string;
  totalDays: number;
  isRoundTrip: boolean;
  days: BasicItineraryDay[];
}

export interface EnhancedTripDay {
  day: number;
  title: string;
  activities: string[];
  food: {
    breakfast: string;
    lunch: string;
    dinner: string;
  };
  notes: string;
}

export interface EnhancedTripPlan {
  tripSummary: string;
  totalDays: number;
  isRoundTrip: boolean;
  days: EnhancedTripDay[];
  narrative: string;
}

export interface FallbackTripPlan extends BasicItinerary {
  narrative: string;
}

export type TripPlanResponse = EnhancedTripPlan | FallbackTripPlan;

@Injectable()
export class AiFormatterService {
  private readonly logger = new Logger(AiFormatterService.name);
  private readonly openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  async formatItinerary(input: PlanTripDto, itinerary: BasicItinerary): Promise<EnhancedTripPlan> {
    if (!process.env.OPENAI_API_KEY) {
      throw new InternalServerErrorException('OPENAI_API_KEY is not configured');
    }

    const messages: ChatCompletionMessageParam[] = [
      { role: 'system', content: TRIP_SYSTEM_PROMPT },
      { role: 'user', content: buildTripUserPrompt(input, itinerary) },
    ];

    let lastError: unknown;

    for (let attempt = 1; attempt <= MAX_FORMATTER_ATTEMPTS; attempt += 1) {
      try {
        const completion = await this.openai.chat.completions.create({
          model: TRIP_PLANNER_MODEL,
          temperature: TRIP_PLANNER_TEMPERATURE,
          response_format: { type: 'json_object' },
          messages,
        });

        const rawContent = completion.choices[0]?.message?.content;
        if (!rawContent) {
          throw new InternalServerErrorException('OpenAI returned an empty response');
        }

        return this.parseAiResponse(rawContent);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown AI formatter error';
        this.logger.warn(`AI formatting attempt ${attempt} failed: ${message}`);
        await writeRuntimeLog('ai_formatter_attempt_failed', {
          attempt,
          maxAttempts: MAX_FORMATTER_ATTEMPTS,
          source: input.source,
          destination: input.destination,
          errorMessage: message,
          errorStack: error instanceof Error ? error.stack : undefined,
        });
        lastError = error;
      }
    }

    throw new InternalServerErrorException(
      `Failed to format itinerary with AI after ${MAX_FORMATTER_ATTEMPTS} attempts`,
      {
        cause: lastError,
      },
    );
  }

  private parseAiResponse(content: string): EnhancedTripPlan {
    const trimmed = content.trim();
    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');
    const candidateJson =
      firstBrace >= 0 && lastBrace > firstBrace ? trimmed.slice(firstBrace, lastBrace + 1) : trimmed;

    let parsed: unknown;
    try {
      parsed = JSON.parse(candidateJson);
    } catch {
      throw new InternalServerErrorException('AI response was not valid JSON');
    }

    if (!this.isEnhancedTripPlan(parsed)) {
      throw new InternalServerErrorException('AI response did not match expected trip format');
    }

    return parsed;
  }

  private isEnhancedTripPlan(value: unknown): value is EnhancedTripPlan {
    if (!value || typeof value !== 'object') {
      return false;
    }

    const candidate = value as Partial<EnhancedTripPlan>;
    if (
      typeof candidate.tripSummary !== 'string' ||
      typeof candidate.totalDays !== 'number' ||
      typeof candidate.isRoundTrip !== 'boolean' ||
      typeof candidate.narrative !== 'string' ||
      !Array.isArray(candidate.days)
    ) {
      return false;
    }

    return candidate.days.every(
      (day) =>
        typeof day.day === 'number' &&
        typeof day.title === 'string' &&
        Array.isArray(day.activities) &&
        day.activities.every((activity) => typeof activity === 'string') &&
        typeof day.notes === 'string' &&
        !!day.food &&
        typeof day.food.breakfast === 'string' &&
        typeof day.food.lunch === 'string' &&
        typeof day.food.dinner === 'string',
    );
  }
}
