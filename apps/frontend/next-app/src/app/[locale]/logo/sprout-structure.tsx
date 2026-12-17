'use client';

import {useTranslations} from 'next-intl';

import {useState, type CSSProperties} from 'react';
import SproutCircle from '@/assets/logo/sprout-circle.svg';

// 修改此处即可统一切换全部标注颜色（明暗主题共用）。
// 可选：#84CC16、#16A34A、#15803D、#228B22、#32CD32。
const annotationStyle: CSSProperties & {'--logo-annotation-color': string} = {
  '--logo-annotation-color': '#32CD32',
  color: 'var(--logo-annotation-color)',
};

type View = 'overall' | 'leaf' | 'stem';

const logoStyle: CSSProperties & {'--sprout-background': string} = {
  color: 'var(--background)',
  '--sprout-background': 'var(--foreground)',
};

function HorizontalDimension({
  x1,
  x2,
  y,
  label,
  labelOnRight = false,
}: {
  x1: number;
  x2: number;
  y: number;
  label: string;
  labelOnRight?: boolean;
}) {
  return (
    <g>
      <path d={`M${x1} ${y}H${x2}M${x1} ${y - 1.5}v3M${x2} ${y - 1.5}v3`} />
      {labelOnRight && <path d={`M${x2} ${y}h6`} />}
      <text
        x={labelOnRight ? x2 + 9 : (x1 + x2) / 2}
        y={labelOnRight ? y : y - 3}
        textAnchor={labelOnRight ? 'start' : 'middle'}
        dominantBaseline={labelOnRight ? 'middle' : undefined}
      >
        {label}
      </text>
    </g>
  );
}

function VerticalDimension({x, y1, y2, label}: {x: number; y1: number; y2: number; label: string}) {
  return (
    <g>
      <path d={`M${x} ${y1}V${y2}M${x - 1.5} ${y1}h3M${x - 1.5} ${y2}h3`} />
      <text x={x + 3} y={(y1 + y2) / 2} dominantBaseline="middle">
        {label}
      </text>
    </g>
  );
}

export default function SproutStructure() {
  const t = useTranslations('Logo');
  const views = [
    {id: 'overall', name: t('overall')},
    {id: 'leaf', name: t('leaf')},
    {id: 'stem', name: t('stem')},
  ] as const;

  // Measurements use the current 96 × 96 SVG coordinate system, without changing its paths.
  // Leaf thickness is the vertical contour distance at x=32 (the left leaf's horizontal midpoint).
  const measurements = {
    overall: [
      [t('diameter'), '96'],
      [t('innerLogo'), '64 × 64'],
      [t('spacing'), '16'],
      [t('ratio'), '64 / 96 ≈ 66.67%'],
    ],
    leaf: [
      [t('leafWidth'), '32'],
      [t('thickness'), '≈ 24.18'],
      [t('position'), t('midpoint')],
      [t('symmetry'), t('mirrored')],
    ],
    stem: [
      [t('topWidth'), '8'],
      [t('bottomWidth'), '10'],
      [t('stemHeight'), '≈ 48.36'],
      [t('flatBase'), '6'],
    ],
  } as const;

  const notes: Record<View, string> = {
    overall: t('overallNote'),
    leaf: t('leafNote'),
    stem: t('stemNote'),
  };

  const [view, setView] = useState<View>('overall');

  return (
    <div className="dark:bg-card rounded-xl bg-[linear-gradient(120deg,#e6e7ea_0%,#f1f1f4_100%)] p-4 sm:p-6 dark:bg-none">
      <div role="group" aria-label={t('views')} className="flex flex-wrap gap-1">
        {views.map(({id, name}) => (
          <button
            key={id}
            type="button"
            aria-pressed={view === id}
            aria-controls="sprout-structure-diagram"
            onClick={() => setView(id)}
            className="text-muted-foreground hover:text-foreground focus-visible:ring-ring aria-pressed:bg-background aria-pressed:text-foreground rounded-md px-3 py-2 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
          >
            {name}
          </button>
        ))}
      </div>
      <div id="sprout-structure-diagram" className="grid items-center gap-6 md:grid-cols-2">
        <svg
          viewBox="-24 -20 152 140"
          role="img"
          aria-label={t('diagram', {
            view: views.find(({id}) => id === view)!.name,
            measurements: measurements[view]
              .map(([name, value]) => t('measurement', {name, value}))
              .join(t('separator')),
          })}
          className="mx-auto w-full max-w-md"
        >
          <SproutCircle x={0} y={0} width={96} height={96} aria-hidden="true" style={logoStyle} />
          <g style={annotationStyle} stroke="currentColor" strokeWidth={0.45} fill="none">
            <path d="M48 -3V99" strokeDasharray="1.5 1.5" opacity={0.5} />
            <g fontSize={4} className="font-mono [&_path]:fill-none [&_text]:fill-current [&_text]:stroke-none">
              {view === 'overall' && (
                <>
                  <rect x={16} y={16} width={64} height={64} strokeDasharray="2 1.5" />
                  <path d="M0 48H96" strokeDasharray="1.5 1.5" opacity={0.5} />
                  <path d="M0 48V-9M96 48V-9M16 80V91M80 80V91M80 16H106M80 80H106" opacity={0.5} />
                  <HorizontalDimension x1={0} x2={96} y={-7} label={t('diameterLabel')} />
                  <HorizontalDimension x1={16} x2={80} y={89} label="64" />
                  <VerticalDimension x={103} y1={16} y2={80} label="64" />
                  <HorizontalDimension x1={0} x2={16} y={48} label="16" />
                </>
              )}
              {view === 'leaf' && (
                <>
                  <path d="M16 20.7982V7M48 31.9159V7M32 17.913V42.094" strokeDasharray="1.5 1.5" />
                  <HorizontalDimension x1={16} x2={48} y={9} label={t('leafWidthLabel')} />
                  <VerticalDimension x={32} y1={17.912978} y2={42.093978} label="≈ 24.18" />
                  <circle cx={32} cy={17.912978} r={0.9} fill="currentColor" stroke="none" />
                  <circle cx={32} cy={42.093978} r={0.9} fill="currentColor" stroke="none" />
                </>
              )}
              {view === 'stem' && (
                <>
                  <path
                    d="M44 31.638H52M52 31.638H89M51 80H89M44 31.638V50M52 31.638V50M43 77.9849V91M53 77.9849V91"
                    strokeDasharray="1.5 1.5"
                  />
                  <HorizontalDimension x1={44} x2={52} y={49} label={t('topLabel')} labelOnRight />
                  <HorizontalDimension x1={43} x2={53} y={89} label={t('bottomLabel')} labelOnRight />
                  <VerticalDimension x={87} y1={31.638} y2={80} label="≈ 48.36" />
                </>
              )}
            </g>
          </g>
        </svg>
        <div className="pb-2" aria-live="polite">
          <dl className="grid gap-4 text-sm">
            {measurements[view].map(([name, value]) => (
              <div key={name} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <dt className="text-muted-foreground">{name}</dt>
                <dd className="font-mono">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-muted-foreground mt-6 text-xs leading-relaxed">{notes[view]}</p>
        </div>
      </div>
    </div>
  );
}
