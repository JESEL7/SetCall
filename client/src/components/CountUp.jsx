import { useEffect, useState } from 'react';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function OdometerDigit({ digit, index, totalDigits, duration, active }) {
  // Trailing digits spin a full extra cycle (10 + digit) like a real odometer
  const targetStep =
    digit === 0 && totalDigits > 1 && index > 0
      ? 10
      : index > 0
        ? 10 + digit
        : digit;

  const step = active ? targetStep : 0;
  const digitDuration = duration + index * 180;

  return (
    <span
      className="inline-block overflow-hidden align-bottom"
      style={{ height: '1.15em', lineHeight: '1.15em' }}
    >
      <span
        className="flex flex-col will-change-transform"
        style={{
          transform: `translateY(-${(step / DIGITS.length) * 100}%)`,
          transition: `transform ${digitDuration}ms cubic-bezier(0.16, 1, 0.3, 1)`,
        }}
      >
        {DIGITS.map((d, i) => (
          <span
            key={i}
            className="flex items-center justify-center"
            style={{ height: '1.15em', lineHeight: '1.15em' }}
            aria-hidden={i !== step}
          >
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

export default function CountUp({ value = 0, duration = 1100 }) {
  const target = Math.max(0, Math.round(Number(value) || 0));
  const [active, setActive] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || target === 0) {
      setActive(true);
      return;
    }

    setActive(false);
    let raf1;
    let raf2;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setActive(true);
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [target]);

  const chars = String(target).split('');

  return (
    <span
      className="inline-flex items-baseline tabular-nums"
      aria-label={String(target)}
    >
      {chars.map((ch, idx) => (
        <OdometerDigit
          key={`${chars.length}-${idx}`}
          digit={Number(ch)}
          index={idx}
          totalDigits={chars.length}
          duration={duration}
          active={active}
        />
      ))}
    </span>
  );
}
