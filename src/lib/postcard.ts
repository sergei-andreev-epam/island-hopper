import { formatStopCount } from './trip';

/** What a postcard needs to know about each stop. */
export interface PostcardStop {
  name: string;
  emoji: string;
}

export const POSTCARD_HEADING = 'Greetings from Cyprus!';
export const COPIED_MESSAGE = 'Postcard copied.';
export const COPY_FAILED_MESSAGE = "Couldn't copy. Select the text and copy it yourself.";

/** The postcard's lines: heading, route, emojis and sign-off, all in trip order. */
export function postcardLines(stops: readonly PostcardStop[]): [heading: string, route: string, emojis: string, signOff: string] {
  return [
    POSTCARD_HEADING,
    stops.map((stop) => stop.name).join(' → '),
    stops.map((stop) => stop.emoji).join(''),
    `${formatStopCount(stops.length)}, 0 regrets.`,
  ];
}

/** The postcard as plain text, one line per row, ready to copy. */
export function formatPostcard(stops: readonly PostcardStop[]): string {
  return postcardLines(stops).join('\n');
}
