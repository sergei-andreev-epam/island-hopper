import { describe, expect, it } from 'vitest';
import { findDestination } from '../../src/data/destinations';
import { formatPostcard, postcardLines } from '../../src/lib/postcard';

function stops(...ids: string[]) {
  return ids.map((id) => findDestination(id)!);
}

describe('formatPostcard', () => {
  it('matches the example from the spec exactly', () => {
    expect(formatPostcard(stops('nicosia', 'troodos', 'paphos'))).toBe(
      ['Greetings from Cyprus!', 'Nicosia → Troodos → Paphos', '🏙️⛰️🏛️', '3 stops, 0 regrets.'].join('\n'),
    );
  });

  it('uses the singular sign-off for a one-stop trip', () => {
    expect(postcardLines(stops('larnaca'))).toEqual(['Greetings from Cyprus!', 'Larnaca', '🦩', '1 stop, 0 regrets.']);
  });

  it('follows the trip order', () => {
    const [, route, emojis] = postcardLines(stops('paphos', 'nicosia'));
    expect(route).toBe('Paphos → Nicosia');
    expect(emojis).toBe('🏛️🏙️');
  });
});
