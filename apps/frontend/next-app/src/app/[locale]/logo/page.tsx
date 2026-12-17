import {useTranslations} from 'next-intl';
import LogoVariants from './logo-variants';
import SproutColorPreview from './sprout-color-preview';
import SproutCircleColorPreview from './sprout-circle-color-preview';
import SproutSizePreview from './sprout-size-preview';
import SproutCircleSizePreview from './sprout-circle-size-preview';
import SproutStructure from './sprout-structure';

export default function LogoPage() {
  const t = useTranslations('Logo');

  return (
    <div className="mx-auto w-full max-w-7xl">
      <h1 className="mb-4 text-xl font-semibold">{t('structure')}</h1>
      <SproutStructure />
      <section aria-labelledby="logo-variants-heading" className="mt-12">
        <h2 id="logo-variants-heading" className="mb-4 text-xl font-semibold">
          {t('variants')}
        </h2>
        <LogoVariants />
      </section>
      <section aria-labelledby="logo-color-heading" className="mt-12">
        <h2 id="logo-color-heading" className="mb-4 text-xl font-semibold">
          {t('colors')}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SproutColorPreview />
          <SproutCircleColorPreview />
        </div>
      </section>
      <section aria-labelledby="logo-size-heading" className="mt-12">
        <h2 id="logo-size-heading" className="mb-4 text-xl font-semibold">
          {t('sizes')}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SproutSizePreview />
          <SproutCircleSizePreview />
        </div>
      </section>
    </div>
  );
}
