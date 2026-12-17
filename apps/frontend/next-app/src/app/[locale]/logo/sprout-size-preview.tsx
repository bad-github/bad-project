'use client';

import {useTranslations} from 'next-intl';

import {useState} from 'react';
import {Slider} from '@badnpm/ui';
import Sprout from '@/assets/logo/sprout.svg';

export default function SproutSizePreview() {
  const t = useTranslations('Logo');

  const [size, setSize] = useState(64);

  return (
    <div className="dark:bg-card relative flex aspect-[7/5] min-w-0 items-center justify-center rounded-xl bg-[linear-gradient(120deg,#e6e7ea_0%,#f1f1f4_100%)] dark:bg-none">
      <div className="absolute top-3 left-3 z-10 flex h-6 w-16 items-center">
        <Slider
          min={16}
          max={96}
          step={8}
          value={[size]}
          aria-label={t('standardSize')}
          aria-valuetext={`${size} × ${size}`}
          onValueChange={(value) => setSize(Array.isArray(value) ? (value[0] ?? 64) : value)}
        />
      </div>
      <Sprout
        role="img"
        aria-label={t('adjustableSize')}
        style={{width: `${size / 16}rem`, height: `${size / 16}rem`}}
      />
      <output className="text-muted-foreground absolute right-3 bottom-3 font-mono text-xs" aria-live="polite">
        {size} × {size}
      </output>
    </div>
  );
}
