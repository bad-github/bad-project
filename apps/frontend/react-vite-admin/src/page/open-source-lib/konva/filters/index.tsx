import {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import Konva from 'konva';
import type {Filter} from 'konva/lib/Node';
import {Image as KonvaImage, Layer, Line, Stage} from 'react-konva';
import {useMeasure} from 'react-use';
import {Button, Label, Slider, Switch} from '@badnpm/ui';
import sampleSrc from '@/assets/image/newjeans_sunflower.png';
import {useThemeColors} from '@/hooks/use-theme-colors';

const stageSize = {width: 640, height: 320};
const imageSize = 224;
const maxBlur = 24;
const neutralSettings = {grayscale: false, blurRadius: 0, brightness: 1};
const sliders = [
  {key: 'blurRadius', label: '模糊半径', min: 0, max: maxBlur, step: 1},
  {key: 'brightness', label: '亮度', min: 0, max: 2, step: 0.05},
] as const;

function FilteredImage({image, settings}: {image: HTMLImageElement; settings: typeof neutralSettings}) {
  const imageRef = useRef<Konva.Image>(null);
  const {grayscale, blurRadius, brightness} = settings;
  const blurEnabled = blurRadius > 0;
  const brightnessEnabled = brightness !== 1;
  const filters = useMemo(() => {
    const active: Filter[] = [];
    if (grayscale) active.push(Konva.Filters.Grayscale);
    if (brightnessEnabled) active.push(Konva.Filters.Brightness);
    if (blurEnabled) active.push(Konva.Filters.Blur);
    return active;
  }, [grayscale, brightnessEnabled, blurEnabled]);

  useLayoutEffect(() => {
    const node = imageRef.current;
    if (!node) return;

    // 为模糊扩散留出缓存边距。图像与节点尺寸固定，调整滤镜时复用缓存。
    node.cache({offset: maxBlur});
    return () => {
      node.clearCache();
    };
  }, [image]);

  return (
    <KonvaImage
      ref={imageRef}
      image={image}
      x={(stageSize.width * 3) / 4 - imageSize / 2}
      y={(stageSize.height - imageSize) / 2}
      width={imageSize}
      height={imageSize}
      filters={filters}
      blurRadius={blurRadius}
      brightness={brightness}
    />
  );
}

export default function Filters() {
  const colors = useThemeColors();
  const [canvasRef, size] = useMeasure<HTMLDivElement>();
  const scale = size.width / stageSize.width;
  const [image, setImage] = useState<HTMLImageElement | null>();
  const [settings, setSettings] = useState({...neutralSettings, grayscale: true});

  useEffect(() => {
    const source = new window.Image();
    source.onload = () => setImage(source);
    source.onerror = () => setImage(null);
    source.src = sampleSrc;
    return () => {
      source.onload = null;
      source.onerror = null;
    };
  }, []);

  return (
    <div className="@container max-w-240 space-y-5">
      <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
        调整灰度、模糊和亮度，与左侧原图对照。可以同时叠加多种滤镜。
      </p>

      <div className="grid min-w-0 gap-6 @3xl:grid-cols-[minmax(0,1fr)_16rem]">
        <section className="min-w-0 space-y-3" aria-labelledby="filters-preview-heading">
          <h2 id="filters-preview-heading" className="font-medium">
            图片对照
          </h2>
          <figure className="bg-muted overflow-hidden rounded-xl border">
            <figcaption className="border-border bg-card grid grid-cols-2 divide-x border-b text-center text-sm font-medium">
              <span className="px-2 py-2">原图</span>
              <span className="px-2 py-2">滤镜效果</span>
            </figcaption>
            <div ref={canvasRef} role="region" aria-label="图像滤镜画布" className="relative aspect-[2/1]">
              {image && scale > 0 ? (
                <div className="absolute inset-0" aria-hidden="true">
                  <Stage width={size.width} height={stageSize.height * scale} scaleX={scale} scaleY={scale}>
                    <Layer listening={false}>
                      <Line
                        points={[stageSize.width / 2, 0, stageSize.width / 2, stageSize.height]}
                        stroke={colors.border}
                        strokeWidth={1}
                      />
                      <KonvaImage
                        image={image}
                        x={stageSize.width / 4 - imageSize / 2}
                        y={(stageSize.height - imageSize) / 2}
                        width={imageSize}
                        height={imageSize}
                      />
                      <FilteredImage image={image} settings={settings} />
                    </Layer>
                  </Stage>
                </div>
              ) : null}
              {image ? null : (
                <p role="status" className="text-muted-foreground absolute inset-0 grid place-items-center p-4 text-sm">
                  {image === null ? '示例图片加载失败。' : '正在加载示例图片…'}
                </p>
              )}
            </div>
          </figure>
        </section>

        <section className="min-w-0 space-y-4" aria-labelledby="filter-settings-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="filter-settings-heading" className="font-medium">
              滤镜设置
            </h2>
            <Button variant="outline" size="sm" onClick={() => setSettings(neutralSettings)}>
              清除滤镜
            </Button>
          </div>
          <Label className="w-fit">
            <Switch
              checked={settings.grayscale}
              onCheckedChange={(grayscale) => setSettings((current) => ({...current, grayscale}))}
            />
            灰度
          </Label>
          {sliders.map(({key, label, min, max, step}) => (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span id={`konva-filter-${key}`} className="font-medium">
                  {label}
                </span>
                <span className="text-muted-foreground tabular-nums">
                  {key === 'brightness' ? `${Math.round(settings.brightness * 100)}%` : `${settings.blurRadius} px`}
                </span>
              </div>
              <Slider
                aria-labelledby={`konva-filter-${key}`}
                min={min}
                max={max}
                step={step}
                value={[settings[key]]}
                onValueChange={(value) => {
                  const next = typeof value === 'number' ? value : value[0];
                  if (next !== undefined) setSettings((current) => ({...current, [key]: next}));
                }}
              />
            </div>
          ))}
          <p className="text-muted-foreground text-sm leading-relaxed">
            图片加载后调用 <code>cache()</code>。调节参数时，Konva 按 <code>filters</code> 的顺序处理缓存中的像素。
          </p>
        </section>
      </div>
    </div>
  );
}
