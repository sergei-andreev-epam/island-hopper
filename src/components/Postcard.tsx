import { findDestination } from '../data/destinations';
import { postcardText, writePostcard } from '../lib/postcard';
import type { Trip } from '../lib/trip';

interface PostcardProps {
  id: string;
  trip: Trip;
  onCopy: (text: string) => void;
}

export default function Postcard({ id, trip, onCopy }: PostcardProps) {
  const postcard = writePostcard(
    trip.map((stopId) => findDestination(stopId)).filter((destination) => destination !== undefined),
  );

  return (
    <div id={id} className="postcard">
      <h3 className="postcard__heading">{postcard.heading}</h3>
      <p>{postcard.route}</p>
      {/* Decoration: the route line already names every stop. */}
      <p aria-hidden="true">{postcard.emojis}</p>
      <p>{postcard.signOff}</p>
      <button type="button" className="button postcard__copy" onClick={() => onCopy(postcardText(postcard))}>
        Copy postcard
      </button>
    </div>
  );
}
