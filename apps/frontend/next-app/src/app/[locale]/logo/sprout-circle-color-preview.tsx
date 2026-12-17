'use client';

import {useTranslations} from 'next-intl';

import {useState, type CSSProperties} from 'react';
import {Input, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from '@badnpm/ui';
import SproutCircle from '@/assets/logo/sprout-circle.svg';

export default function SproutCircleColorPreview() {
  const t = useTranslations('Logo');

  const [circleFill, setCircleFill] = useState('#000000');
  const [circleBackground, setCircleBackground] = useState('#ffffff');
  const circleStyle: CSSProperties & {'--sprout-background': string} = {
    color: circleFill,
    '--sprout-background': circleBackground,
  };

  return (
    <TooltipProvider>
      <div className="dark:bg-card relative flex aspect-[7/5] min-w-0 items-center justify-center rounded-xl bg-[linear-gradient(120deg,#e6e7ea_0%,#f1f1f4_100%)] dark:bg-none">
        <div className="absolute top-3 left-3 z-10 flex gap-2">
          <Tooltip>
            <TooltipTrigger
              render={
                <Input
                  type="color"
                  aria-label={t('fill')}
                  value={circleFill}
                  onChange={(event) => setCircleFill(event.currentTarget.value)}
                  className="h-6 w-6 cursor-pointer rounded-md p-0.5"
                />
              }
            />
            <TooltipContent>
              <span>{t('fill')}</span>
              <span className="font-mono">{circleFill.toUpperCase()}</span>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Input
                  type="color"
                  aria-label={t('background')}
                  value={circleBackground}
                  onChange={(event) => setCircleBackground(event.currentTarget.value)}
                  className="h-6 w-6 cursor-pointer rounded-md p-0.5"
                />
              }
            />
            <TooltipContent>
              <span>{t('background')}</span>
              <span className="font-mono">{circleBackground.toUpperCase()}</span>
            </TooltipContent>
          </Tooltip>
        </div>
        <SproutCircle
          role="img"
          aria-label={t('customCircleColor')}
          className="size-18 sm:size-24"
          style={circleStyle}
        />
      </div>
    </TooltipProvider>
  );
}
