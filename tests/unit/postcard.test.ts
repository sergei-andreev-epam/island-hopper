import { describe, expect, it } from 'vitest';
import { postcardText, writePostcard } from '../../src/lib/postcard';

const nicosia = { name: 'Nicosia', emoji: '🏙️' };
const troodos = { name: 'Troodos', emoji: '⛰️' };
const paphos = { name: 'Paphos', emoji: '🏛️' };

describe('writePostcard', () => {
  it('writes the example postcard, line by line', () => {
    expect(postcardText(writePostcard([nicosia, troodos, paphos]))).toBe(
      'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.',
    );
  });

  it('keeps the trip order', () => {
    const postcard = writePostcard([paphos, nicosia]);
    expect(postcard.route).toBe('Paphos → Nicosia');
    expect(postcard.emojis).toBe('🏛️🏙️');
  });

  it('uses the singular for one stop, with no arrow', () => {
    const postcard = writePostcard([paphos]);
    expect(postcard.route).toBe('Paphos');
    expect(postcard.signOff).toBe('1 stop, 0 regrets.');
  });
});
