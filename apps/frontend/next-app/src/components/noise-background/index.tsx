import type {ComponentPropsWithoutRef, CSSProperties} from 'react';
import {cn} from '@badnpm/ui';
import NoiseImage from '@/assets/image/noise.png';
import './index.css';

export type NoiseBackgroundProps = ComponentPropsWithoutRef<'div'> & {
  /** 噪点透明度，0～1；只影响纹理，不影响内容。 */
  opacity?: number;
  /** 平铺纹理边长，单位 CSS px，16～2048；越小颗粒越细密。 */
  textureSize?: number;
  /** 浅色主题使用深色颗粒纹理，可传入自己的图片 URL。 */
  lightImageSrc?: string;
  /** 深色主题使用浅色颗粒纹理，可传入自己的图片 URL。 */
  darkImageSrc?: string;
  /** 默认使用 bg-background 跟随主题；传入时指定固定底色。 */
  backgroundColor?: CSSProperties['backgroundColor'];
  /** 噪点与底色的混合方式。 */
  blendMode?: CSSProperties['mixBlendMode'];
};

type TextureStyle = CSSProperties & {
  '--noise-light-image': string;
  '--noise-dark-image': string;
  '--noise-light-filter': string;
};

/** 静态小图片平铺；CSS 随主题切换纹理，无 SVG filter 或客户端主题计算。 */
export default function NoiseBackground({
  children,
  className,
  style,
  opacity = 0.08,
  textureSize = 256,
  lightImageSrc = NoiseImage.src,
  darkImageSrc = NoiseImage.src,
  backgroundColor,
  blendMode = 'normal',
  ...props
}: NoiseBackgroundProps) {
  const textureStyle: TextureStyle = {
    '--noise-light-image': `url(${JSON.stringify(lightImageSrc)})`,
    '--noise-dark-image': `url(${JSON.stringify(darkImageSrc)})`,
    // 原图是浅色颗粒：浅色主题仅反相装饰层，自定义浅色纹理则直接显示。
    '--noise-light-filter': lightImageSrc === NoiseImage.src ? 'invert(1)' : 'none',
    backgroundSize: `${Number.isFinite(textureSize) ? Math.min(2048, Math.max(16, textureSize)) : 256}px`,
    opacity: Number.isFinite(opacity) ? Math.min(1, Math.max(0, opacity)) : 0.08,
    mixBlendMode: blendMode,
  };

  return (
    <div
      {...props}
      className={cn('bg-background relative isolate overflow-hidden', className)}
      style={{backgroundColor, ...style}}
    >
      <div
        aria-hidden="true"
        className="noise-background-texture pointer-events-none absolute inset-0 -z-10"
        style={textureStyle}
      />
      {children}
    </div>
  );
}
