'use client';

import {useTranslations} from 'next-intl';

import {useState} from 'react';
import {Input, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from '@badnpm/ui';
import Sprout from '@/assets/logo/sprout.svg';

export default function SproutColorPreview() {
  const t = useTranslations('Logo');

  const [color, setColor] = useState('#000000');

  return (
    <TooltipProvider>
      <div className="dark:bg-card relative flex aspect-[7/5] min-w-0 items-center justify-center rounded-xl bg-[linear-gradient(120deg,#e6e7ea_0%,#f1f1f4_100%)] dark:bg-none">
        <Tooltip>
          <TooltipTrigger
            className="absolute top-3 left-3 z-10"
            render={
              <Input
                type="color"
                aria-label={t('fill')}
                value={color}
                onChange={(event) => setColor(event.currentTarget.value)}
                className="h-6 w-6 cursor-pointer rounded-md p-0.5"
              />
            }
          />
          <TooltipContent>
            <span>{t('fill')}</span>
            <span className="font-mono">{color.toUpperCase()}</span>
          </TooltipContent>
        </Tooltip>
        <Sprout role="img" aria-label={t('customColor')} className="size-12 sm:size-16" style={{color}} />
      </div>
    </TooltipProvider>
  );
}
