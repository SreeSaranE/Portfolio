import type { CSSProperties } from 'react';
import './VaporSmokeText.css';

interface VaporSmokeTextProps {
  text: string;
  className?: string;
  trigger?: boolean;
}

export function VaporSmokeText({
  text,
  className = '',
  trigger = true,
}: VaporSmokeTextProps) {
  const words = text.split(' ');
  let charIndex = 0;

  return (
    <span
      className={`vapor-smoke-text ${trigger ? 'is-visible' : ''} ${className}`.trim()}
      aria-label={text}
    >
      {words.map((word, wordIdx) => (
        <span key={`${word}-${wordIdx}`} className="vapor-word" aria-hidden="true">
          {Array.from(word).map((char) => {
            const idx = charIndex++;
            const rot = ((idx % 5) - 2) * 3.5;
            const yOffset = 16 + (idx % 3) * 3;
            const style = {
              '--char-i': idx,
              '--char-rot': `${rot}deg`,
              '--char-y': `${yOffset}px`,
            } as CSSProperties;

            return (
              <span key={idx} className="vapor-char" style={style}>
                {char}
              </span>
            );
          })}
          {wordIdx < words.length - 1 && (
            <span className="vapor-space">{'\u00A0'}</span>
          )}
        </span>
      ))}
    </span>
  );
}

export default VaporSmokeText;
