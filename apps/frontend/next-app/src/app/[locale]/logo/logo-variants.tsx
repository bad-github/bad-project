import {useTranslations} from 'next-intl';
import SproutBlack from '@/assets/logo/sprout-black.svg';
import SproutWhite from '@/assets/logo/sprout-white.svg';
import SproutCircleBlack from '@/assets/logo/sprout-circle-black.svg';
import SproutCircleWhite from '@/assets/logo/sprout-circle-white.svg';

export default function LogoVariants() {
  const t = useTranslations('Logo');
  const variants = [
    {name: t('black'), Icon: SproutBlack, size: 'size-12 sm:size-16'},
    {name: t('white'), Icon: SproutWhite, size: 'size-12 sm:size-16'},
    {name: t('blackOnWhite'), Icon: SproutCircleBlack, size: 'size-18 sm:size-24'},
    {name: t('whiteOnBlack'), Icon: SproutCircleWhite, size: 'size-18 sm:size-24'},
  ] as const;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {variants.map(({name, Icon, size}) => (
        <figure
          key={name}
          aria-label={name}
          className="dark:bg-card flex aspect-[7/5] items-center justify-center rounded-xl bg-[linear-gradient(120deg,#e6e7ea_0%,#f1f1f4_100%)] dark:bg-none"
        >
          <Icon aria-hidden="true" className={size} />
        </figure>
      ))}
    </div>
  );
}
