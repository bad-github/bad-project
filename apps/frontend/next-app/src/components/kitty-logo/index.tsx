'use client';

import Image from 'next/image';
import {Link, usePathname} from '@/i18n/navigation';
import './logo.css';

export default function KittyLogo() {
  // 本地化导航返回不含语言前缀的路径，三种语言的首页都匹配 /。
  const isHome = usePathname() === '/';

  return (
    <Link
      href="/"
      aria-current={isHome ? 'page' : undefined}
      className="header-logo relative flex shrink-0 items-end rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      <Image
        className="size-8 object-contain md:size-10 dark:invert"
        src="/kitty.png"
        alt="Kitty logo"
        width={32}
        height={32}
        priority
      />
      {/* 眼睛独立叠在图片上，坐标随 Logo 尺寸缩放，不修改原始图片。 */}
      <span aria-hidden="true" className="header-logo-eyes">
        <span className="header-logo-eye" />
        <span className="header-logo-eye" />
      </span>
    </Link>
  );
}
