import { PoiService } from './poi.service';

describe('PoiService', () => {
  let service: PoiService;

  beforeEach(() => {
    service = new PoiService();
  });

  it('returns deterministic places for valid interests', () => {
    const result = service.getPlaces('Manali', ['nature', 'temple']);

    expect(result).toEqual([
      'Dudhsagar Falls',
      'Jogini Falls',
      'Solang Valley',
      'Lodhi Garden',
      'Anjuna Beach',
      'Hadimba Temple',
      'Akshardham Temple',
      'Mangeshi Temple',
      'Basilica of Bom Jesus',
      'Old Manali',
    ]);
  });

  it('returns default places when interests are missing', () => {
    const result = service.getPlaces('Goa');

    expect(result).toEqual([
      'Baga Beach',
      'Dudhsagar Falls',
      'Basilica of Bom Jesus',
      'Fontainhas',
      'Anjuna Beach',
      'City Center',
      'Main Market',
      'Local Museum',
      'Popular Park',
      'Sunset Point',
    ]);
  });

  it('respects max places limit of 10', () => {
    const result = service.getPlaces('Delhi', ['nature', 'food', 'temple']);
    expect(result.length).toBeLessThanOrEqual(10);
  });
});
