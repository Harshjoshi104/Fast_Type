import { memo, useEffect, useMemo, useRef, useState } from 'react';

/** One word, re-rendered only when its own typed characters change. */
const Word = memo(function Word({ word, typedPart, caretIndex, finished }) {
  const characters = useMemo(() => Array.from(word), [word]);

  return (
    <span className="ft-word">
      {characters.map((char, index) => {
        let className = 'ft-char';
        if (index < typedPart.length) {
          className += typedPart[index] === char ? ' is-correct' : ' is-incorrect';
        }
        return (
          <span key={index} className={className}>
            {caretIndex === index && !finished && <span className="ft-caret" aria-hidden="true" />}
            {char}
          </span>
        );
      })}
      {caretIndex === characters.length && !finished && <span className="ft-caret" aria-hidden="true" />}
    </span>
  );
});

/** The space between two words, coloured by the typed character. */
function WordGap({ typedChar }) {
  let className = 'ft-gap';
  if (typedChar !== undefined) {
    className += typedChar === ' ' ? ' is-correct' : ' is-incorrect';
  }
  return <span className={className}> </span>;
}

/**
 * The typing surface. A transparent input holds focus and mobile keyboards,
 * while the visible text shows character states and the caret.
 */
export default function TypingArea({ state, onInput, onRestart }) {
  const inputRef = useRef(null);
  const textRef = useRef(null);
  const [focused, setFocused] = useState(false);
  const { text, typed, status } = state;
  const finished = status === 'finished';

  const words = useMemo(() => text.split(' '), [text]);
  const offsets = useMemo(() => {
    let cursor = 0;
    return words.map((word) => {
      const start = cursor;
      cursor += word.length + 1;
      return start;
    });
  }, [words]);

  const activeWordIndex = useMemo(() => {
    if (finished) return -1;
    for (let index = 0; index < words.length; index += 1) {
      if (typed.length <= offsets[index] + words[index].length) return index;
    }
    return words.length - 1;
  }, [finished, offsets, typed.length, words]);

  const focusInput = () => {
    if (!finished) inputRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (finished) {
      inputRef.current?.blur();
    } else {
      inputRef.current?.focus({ preventScroll: true });
    }
    // Re-focus when a new test text is loaded (config change or restart).
  }, [finished, state.text]);

  // Keep the caret inside the visible part of the text box.
  useEffect(() => {
    const container = textRef.current;
    if (!container) return;
    const caret = container.querySelector('.ft-caret');
    if (!caret) return;
    const containerRect = container.getBoundingClientRect();
    const caretRect = caret.getBoundingClientRect();
    if (caretRect.bottom > containerRect.bottom - 16) {
      container.scrollTop += caretRect.bottom - containerRect.bottom + 24;
    } else if (caretRect.top < containerRect.top) {
      container.scrollTop -= containerRect.top - caretRect.top + 8;
    }
  }, [typed.length, state.text]);

  const handleChange = (event) => {
    onInput(event.target.value);
  };

  const handlePaste = (event) => event.preventDefault();

  return (
    <section
      className={`ft-typing${focused ? ' is-focused' : ''}${finished ? ' is-finished' : ''}`}
      onClick={focusInput}
      aria-label="Typing test"
    >
      <div className="ft-typing-head">
        <div className="ft-typing-meta">
          <span className="ft-tag">{state.config.practiceMode}</span>
          <span className="ft-tag">{state.config.difficulty}</span>
          <span className="ft-tag ft-tag-muted">
            {state.config.mode === 'time' ? `${state.config.duration}s` : `${state.config.wordCount} words`}
          </span>
        </div>
        <button type="button" className="ft-btn ft-btn-ghost ft-btn-sm" onClick={(event) => { event.stopPropagation(); onRestart(); }}>
          <span aria-hidden="true">↻</span> Restart
        </button>
      </div>

      <input
        ref={inputRef}
        className="ft-hidden-input"
        type="text"
        value={typed}
        onChange={handleChange}
        onPaste={handlePaste}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck="false"
        aria-label="Type the shown text"
        disabled={finished}
      />

      <div ref={textRef} className={`ft-text${focused ? '' : ' is-blurred'}`} aria-hidden="true">
        {words.map((word, index) => {
          const start = offsets[index];
          const isActive = index === activeWordIndex;
          return (
            <span key={`${word}-${index}`}>
              <Word
                word={word}
                typedPart={typed.slice(start, start + word.length)}
                caretIndex={isActive ? typed.length - start : null}
                finished={finished}
              />
              {index < words.length - 1 && (
                <WordGap
                  typedChar={
                    typed.length > start + word.length ? typed[start + word.length] : undefined
                  }
                />
              )}
            </span>
          );
        })}
      </div>

      {!focused && !finished && (
        <p className="ft-focus-hint">Click here, then start typing.</p>
      )}
    </section>
  );
}
