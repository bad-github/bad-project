'use client';

import {useEffect} from 'react';
import {usePathname} from 'next/navigation';

/** 跟随系统配色偏好更新 favicon，不受站内主题按钮影响。 */
export default function FaviconTheme() {
  const pathname = usePathname();

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    // 保留 Next.js 生成的 SVG 地址及版本参数；只接管 SVG，不修改 ICO 和触控图标。
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/svg+xml"]');
    if (!icon) return;

    const lightHref = icon.href;
    const updateIcon = () => {
      icon.href = media.matches ? '/favicons/icon-dark.svg' : lightHref;
    };

    updateIcon();
    media.addEventListener('change', updateIcon);
    return () => {
      media.removeEventListener('change', updateIcon);
      icon.href = lightHref;
    };
  }, [pathname]);

  return null;
}
