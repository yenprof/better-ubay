import { useId } from 'react';

const waves = [
  {
    d: 'M300 720 q50.0 -22 100.0 0 q50.0 22 100.0 0 q50.0 -22 100.0 0 q50.0 22 100.0 0',
    color: '#1F6FA8',
    width: 19,
  },
  {
    d: 'M350 760 q37.5 -22 75.0 0 q37.5 22 75.0 0 q37.5 -22 75.0 0 q37.5 22 75.0 0',
    color: '#123A63',
    width: 15,
  },
] as const;

export default function UbayMark() {
  const maskId = `ubay-mark-mask-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <svg
      className="ubay-mark"
      viewBox="170 140 660 660"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <mask
          id={maskId}
          x="170"
          y="140"
          width="660"
          height="660"
          maskUnits="userSpaceOnUse"
        >
          <rect x="170" y="140" width="660" height="660" fill="#fff" />
          {waves.map(wave => (
            <path
              key={wave.d}
              d={wave.d}
              fill="none"
              stroke="#000"
              strokeWidth={wave.width + 6}
              strokeLinecap="round"
            />
          ))}
        </mask>
      </defs>
      <image
        href="/better-ubay-mark.svg"
        x="170"
        y="140"
        width="660"
        height="660"
        mask={`url(#${maskId})`}
      />
      {waves.map(wave => (
        <path
          key={wave.d}
          className="ubay-mark-wave"
          d={wave.d}
          pathLength="1"
          fill="none"
          stroke={wave.color}
          strokeWidth={wave.width}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}
