import { Fragment } from 'react';

/**
 * Character-level comparison of the final typed text against the target.
 * Correct characters are green, wrong characters are red with an underline.
 */
export default function CharacterReview({ target = '', typed = '', limit = 400 }) {
  const length = Math.min(Math.max(target.length, typed.length), limit);
  const targetChars = Array.from(target.slice(0, length));
  const typedChars = Array.from(typed.slice(0, length));

  return (
    <div className="ft-review">
      <div className="ft-review-legend">
        <span className="ft-legend-item"><span className="ft-legend-dot is-correct" /> correct</span>
        <span className="ft-legend-item"><span className="ft-legend-dot is-incorrect" /> incorrect</span>
        <span className="ft-muted">{target.length > limit ? `first ${limit} characters` : 'character comparison'}</span>
      </div>

      <div className="ft-review-row">
        <span className="ft-review-label">expected</span>
        <code className="ft-review-text">
          {targetChars.map((char, index) => (
            <Fragment key={index}>
              {char === ' ' ? '\u00A0' : char}
            </Fragment>
          ))}
        </code>
      </div>

      <div className="ft-review-row">
        <span className="ft-review-label">typed</span>
        <code className="ft-review-text">
          {Array.from({ length }).map((_, index) => {
            const typedChar = typedChars[index];
            if (typedChar === undefined) {
              return <span key={index} className="ft-review-missing">·</span>;
            }
            const correct = typedChar === targetChars[index];
            return (
              <span key={index} className={correct ? 'is-correct' : 'is-incorrect'}>
                {typedChar === ' ' ? '\u00A0' : typedChar}
              </span>
            );
          })}
        </code>
      </div>
    </div>
  );
}
