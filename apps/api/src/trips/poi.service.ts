import { Injectable } from '@nestjs/common';

const DESTINATION_POI_MAP: Record<string, string[]> = {
  goa: ['Baga Beach', 'Dudhsagar Falls', 'Basilica of Bom Jesus', 'Fontainhas', 'Anjuna Beach'],
  manali: ['Solang Valley', 'Hadimba Temple', 'Jogini Falls', 'Old Manali', 'Mall Road Manali'],
  delhi: ['India Gate', 'Akshardham Temple', 'Lodhi Garden', 'Chandni Chowk', 'Humayun Tomb'],
};

const INTEREST_POI_MAP: Record<string, string[]> = {
  nature: ['Dudhsagar Falls', 'Jogini Falls', 'Solang Valley', 'Lodhi Garden', 'Anjuna Beach'],
  food: ['Calangute Beach Shacks', 'Cafe Bossa Nova', 'Paranthe Wali Gali', 'Old Manali Cafes'],
  temple: ['Hadimba Temple', 'Akshardham Temple', 'Mangeshi Temple', 'Basilica of Bom Jesus'],
};

const GENERIC_POPULAR_PLACES = [
  'City Center',
  'Main Market',
  'Local Museum',
  'Popular Park',
  'Sunset Point',
];

const MAX_PLACES = 10;

@Injectable()
export class PoiService {
  getPlaces(destination: string, interests?: string[]): string[] {
    const normalizedDestination = destination.trim().toLowerCase();
    const destinationPlaces = DESTINATION_POI_MAP[normalizedDestination] ?? [];

    if (!interests || interests.length === 0) {
      return this.toUniqueLimitedList([...destinationPlaces, ...GENERIC_POPULAR_PLACES]);
    }

    const normalizedInterests = interests.map((interest) => interest.trim().toLowerCase());
    const interestPlaces = normalizedInterests.flatMap(
      (interest) => INTEREST_POI_MAP[interest] ?? GENERIC_POPULAR_PLACES,
    );

    return this.toUniqueLimitedList([...interestPlaces, ...destinationPlaces, ...GENERIC_POPULAR_PLACES]);
  }

  private toUniqueLimitedList(items: string[]): string[] {
    return [...new Set(items)].slice(0, MAX_PLACES);
  }
}
