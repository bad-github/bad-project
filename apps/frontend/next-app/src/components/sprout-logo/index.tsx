'use client';

import {useTranslations} from 'next-intl';
import {Link, usePathname} from '@/i18n/navigation';
import './sprout-logo.css';

// 根茎底图与绿色叠加层共用同一路径，保证轮廓完全重合。
const stemPath = 'M28 15.638H36L37 61.9849C37 63.3955 36.2 64 35 64H29C27.8 64 27 63.3955 27 61.9849L28 15.638Z';

// 叶片底图与染色层共用路径及动画类名，hover 时保持完全重合。
function LogoLeaves() {
  return (
    <>
      <path
        className="sprout-logo-leaf sprout-logo-leaf-left"
        d="M32 15.9159C26.2069 4.43963 12.6897 -0.989017 4.13793 0.148022C1.37931 0.482693 0 1.81153 0 4.79823C0 9.44421 6.75862 20.1231 12.4138 24.0332C19.4483 29.6012 25.931 25.8114 32 15.9159Z"
      />
      <path
        className="sprout-logo-leaf sprout-logo-leaf-right"
        d="M32 15.9159C37.7931 4.43963 51.3103 -0.989017 59.8621 0.148022C62.6207 0.482693 64 1.81153 64 4.79823C64 9.44421 57.2414 20.1231 51.5862 24.0332C44.5517 29.6012 38.069 25.8114 32 15.9159Z"
      />
    </>
  );
}

export default function SproutLogo() {
  // 本地化路径不含语言前缀，仅三种语言的首页激活；hover 不改变路由状态。
  const isHome = usePathname() === '/';
  const t = useTranslations('Navigation');

  return (
    <Link
      href="/"
      aria-label={t('home')}
      aria-current={isHome ? 'page' : undefined}
      className="sprout-logo text-foreground focus-visible:outline-ring relative flex size-11 shrink-0 items-center justify-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 md:size-12"
    >
      <span aria-hidden="true" className="relative size-7 md:size-9">
        {/* 显式保留三条路径，避免 SVG 构建优化合并后叶片动画误作用于根茎。 */}
        <svg viewBox="0 0 64 64" fill="currentColor" className="sprout-logo-base size-full">
          <LogoLeaves />
          <path d={stemPath} />
        </svg>
        {/* 底图保留完整轮廓；叠加层仅显露绿色根茎，两层根茎都不参与 hover 摆动。 */}
        <svg
          viewBox="0 0 64 64"
          fill="currentColor"
          className="sprout-logo-stem-fill absolute inset-0 size-full text-[#32CD32]"
        >
          <path d={stemPath} />
        </svg>
        {/* 圆形裁切从茎叶连接点向外扩散；叶片与底图使用相同的摆动动画。 */}
        <svg
          viewBox="0 0 64 64"
          fill="currentColor"
          className="sprout-logo-leaves-fill absolute inset-0 size-full text-[#32CD32]"
        >
          <LogoLeaves />
        </svg>
      </span>
    </Link>
  );
}
