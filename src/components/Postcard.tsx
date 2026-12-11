import { useEffect, useRef } from 'react';
import {
  COPIED_MESSAGE,
  COPY_FAILED_MESSAGE,
  formatPostcard,
  postcardLines,
  type PostcardStop,
} from '../lib/postcard';

interface PostcardProps {
  stops: readonly PostcardStop[];
  onAnnounce: (message: string) => void;
  onClose: () => void;
}

export default function Postcard({ stops, onAnnounce, onClose }: PostcardProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [heading, route, emojis, signOff] = postcardLines(stops);

  // Move focus to the new postcard so keyboard and screen reader users land on it.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatPostcard(stops));
      onAnnounce(COPIED_MESSAGE);
    } catch {
      // Covers a missing clipboard API as well as a refused write.
      onAnnounce(COPY_FAILED_MESSAGE);
    }
  };

  return (
    <section className="postcard" aria-labelledby="postcard-heading">
      <h3 id="postcard-heading" ref={headingRef} tabIndex={-1} className="postcard__line postcard__heading">
        {heading}
      </h3>
      <p className="postcard__line postcard__route">{route}</p>
      {/* The emojis repeat the route as pictures, so screen readers skip them as decoration. */}
      <p className="postcard__line postcard__emojis" aria-hidden="true">
        {emojis}
      </p>
      <p className="postcard__line postcard__sign-off">{signOff}</p>
      <div className="postcard__actions">
        <button type="button" className="button button--primary" onClick={handleCopy}>
          Copy postcard
        </button>
        <button type="button" className="button" onClick={onClose}>
          Close postcard
        </button>
      </div>
    </section>
  );
}
