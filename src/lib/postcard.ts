import { formatStopCount } from './trip';

/** The postcard's lines, derived from the trip's stops. Nothing here is stored. */
export interface Postcard {
  heading: string;
  route: string;
  emojis: string;
  signOff: string;
}

export function writePostcard(stops: readonly { name: string; emoji: string }[]): Postcard {
  return {
    heading: 'Greetings from Cyprus!',
    route: stops.map((stop) => stop.name).join(' → '),
    emojis: stops.map((stop) => stop.emoji).join(''),
    signOff: `${formatStopCount(stops.length)}, 0 regrets.`,
  };
}

/** The postcard as plain text, one line per part, ready for the clipboard. */
export function postcardText({ heading, route, emojis, signOff }: Postcard): string {
  return [heading, route, emojis, signOff].join('\n');
}
