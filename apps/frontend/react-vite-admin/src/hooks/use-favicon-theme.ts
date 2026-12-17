import {useEffect} from 'react';

/**
 * 跟随系统配色偏好即时切换 favicon，不受站内主题按钮影响。
 * 在应用根组件调用一次 useFaviconTheme() 即可启用。
 */
export function useFaviconTheme() {
  useEffect(() => {
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/svg+xml"]');
    if (!icon) return;

    const originalHref = icon.href;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    // 使用 Vite 的部署前缀，兼容部署到子路径的情况。
    const base = import.meta.env.BASE_URL;
    const updateIcon = () => {
      icon.href = `${base}favicons/${media.matches ? 'icon-dark.svg' : 'icon.svg'}`;
    };

    updateIcon();
    media.addEventListener('change', updateIcon);
    return () => {
      media.removeEventListener('change', updateIcon);
      icon.href = originalHref;
    };
  }, []);
}
