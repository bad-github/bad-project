import {memo, useLayoutEffect, useMemo, useRef, useState} from 'react';
import Konva from 'konva';
import {Circle, Group, Layer, Stage, Star} from 'react-konva';
import {useMeasure} from 'react-use';
import {Button, Label, Slider, Switch} from '@badnpm/ui';
import {useThemeColors, type ThemeColors} from '@/hooks/use-theme-colors';

const stageSize = {width: 640, height: 384};
const center = {x: stageSize.width / 2, y: stageSize.height / 2};
const initialCount = 960;
const sampleInterval = 1000;

type Measurement = {fps: number; backgroundDraws: number; backgroundMs: number | null};
type SceneProps = {
  colors: ThemeColors;
  count: number;
  cached: boolean;
  drawAnimationOnly: boolean;
  running: boolean;
  onMeasure: (measurement: Measurement) => void;
};

const PerformanceScene = memo(function PerformanceScene({
  colors,
  count,
  cached,
  drawAnimationOnly,
  running,
  onMeasure,
}: SceneProps) {
  const backgroundRef = useRef<Konva.Layer>(null);
  const animationRef = useRef<Konva.Layer>(null);
  const groupRef = useRef<Konva.Group>(null);
  const markerRef = useRef<Konva.Circle>(null);
  const elapsed = useRef(0);

  const stars = useMemo(() => {
    const columns = Math.ceil(Math.sqrt((count * stageSize.width) / stageSize.height));
    const rows = Math.ceil(count / columns);
    const cellWidth = stageSize.width / columns;
    const cellHeight = stageSize.height / rows;
    const palette = [colors.chart1, colors.chart2, colors.chart3, colors.chart4, colors.chart5];

    return Array.from({length: count}, (_, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const outerRadius = Math.min(cellWidth, cellHeight) * (0.29 + ((column + row) % 3) * 0.04);
      return {
        id: index,
        x: (column + 0.5) * cellWidth,
        y: (row + 0.5) * cellHeight,
        outerRadius,
        innerRadius: outerRadius * 0.5,
        rotation: ((column + row) % 3) * 12,
        fill: palette[(column + row * 2) % palette.length],
      };
    });
  }, [colors, count]);

  useLayoutEffect(() => {
    const group = groupRef.current;
    if (!group || !cached) return;

    // 缓存整组静态图形。数量或主题变化后，用新的图形重新生成缓存。
    group.cache({x: 0, y: 0, ...stageSize});
    return () => {
      group.clearCache();
    };
  }, [cached, stars]);

  useLayoutEffect(() => {
    const background = backgroundRef.current;
    const animationLayer = animationRef.current;
    const marker = markerRef.current;
    if (!running || !background || !animationLayer || !marker) return;

    let sampleStart: number | undefined;
    let frameCount = 0;
    let drawCount = 0;
    let drawStart = 0;
    let totalDrawMs = 0;
    background.on('beforeDraw.measure', () => {
      drawStart = performance.now();
    });
    background.on('draw.measure', () => {
      drawCount++;
      totalDrawMs += performance.now() - drawStart;
    });

    // 两种模式共用同一场景，对照每帧请求两层重绘与只请求动画层重绘。
    const layers = drawAnimationOnly ? [animationLayer] : [background, animationLayer];
    const animation = new Konva.Animation((frame) => {
      if (!frame) return;

      elapsed.current = (elapsed.current + frame.timeDiff) % 4800;
      const angle = (elapsed.current * Math.PI * 2) / 4800;
      marker.position({x: center.x + Math.sin(angle) * 240, y: center.y + Math.sin(angle * 2) * 104});

      if (sampleStart === undefined) {
        sampleStart = frame.time;
        drawCount = 0;
        totalDrawMs = 0;
        return;
      }
      frameCount++;
      const duration = frame.time - sampleStart;
      if (duration >= sampleInterval) {
        const seconds = duration / 1000;
        onMeasure({
          fps: Math.round(frameCount / seconds),
          backgroundDraws: Math.round(drawCount / seconds),
          backgroundMs: drawCount ? totalDrawMs / drawCount : null,
        });
        sampleStart = frame.time;
        frameCount = 0;
        drawCount = 0;
        totalDrawMs = 0;
      }
    }, layers);
    animation.start();
    return () => {
      animation.stop();
      background.off('.measure');
    };
  }, [running, cached, drawAnimationOnly, stars, onMeasure]);

  return (
    <>
      <Layer ref={backgroundRef} name="benchmark-background" listening={false}>
        <Group ref={groupRef}>
          {stars.map(({id, ...star}) => (
            <Star key={id} {...star} numPoints={5} />
          ))}
        </Group>
      </Layer>
      <Layer ref={animationRef} name="benchmark-animation" listening={false}>
        <Circle
          ref={markerRef}
          {...center}
          radius={14}
          fill={colors.foreground}
          stroke={colors.background}
          strokeWidth={4}
        />
      </Layer>
    </>
  );
});

export default function Performance() {
  const colors = useThemeColors();
  const [canvasRef, size] = useMeasure<HTMLDivElement>();
  const scale = size.width / stageSize.width;
  const [count, setCount] = useState(initialCount);
  const [cached, setCached] = useState(false);
  const [drawAnimationOnly, setDrawAnimationOnly] = useState(false);
  const [running, setRunning] = useState(false);
  const [measurement, setMeasurement] = useState<Measurement | null>(null);

  return (
    <div className="@container max-w-240 space-y-5">
      <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
        开始测量后，分别切换背景缓存和按层重绘，对比同一场景的帧率、背景重绘次数与耗时。
      </p>

      <div className="grid min-w-0 gap-6 @3xl:grid-cols-[minmax(0,1fr)_16rem]">
        <section className="min-w-0 space-y-3" aria-labelledby="performance-preview-heading">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="performance-preview-heading" className="font-medium">
              性能预览
            </h2>
            <span className="text-muted-foreground text-sm">
              {running ? (measurement ? '测量中' : '正在采样…') : '已暂停'}
            </span>
          </div>
          <div className="bg-muted overflow-hidden rounded-xl border">
            <div ref={canvasRef} role="region" aria-label="性能演示画布" className="relative aspect-[5/3]">
              {scale > 0 ? (
                <div className="absolute inset-0" aria-hidden="true">
                  <Stage width={size.width} height={stageSize.height * scale} scaleX={scale} scaleY={scale}>
                    <PerformanceScene
                      colors={colors}
                      count={count}
                      cached={cached}
                      drawAnimationOnly={drawAnimationOnly}
                      running={running}
                      onMeasure={setMeasurement}
                    />
                  </Stage>
                </div>
              ) : null}
            </div>
          </div>
          <dl className="grid grid-cols-3 gap-3 rounded-xl border p-3 text-sm tabular-nums">
            <div className="space-y-1">
              <dt className="text-muted-foreground">动画帧率</dt>
              <dd className="font-medium">{measurement ? `${measurement.fps} FPS` : '—'}</dd>
            </div>
            <div className="space-y-1">
              <dt className="text-muted-foreground">背景重绘</dt>
              <dd className="font-medium">{measurement ? `${measurement.backgroundDraws} 次/秒` : '—'}</dd>
            </div>
            <div className="space-y-1">
              <dt className="text-muted-foreground">背景平均耗时</dt>
              <dd className="font-medium">
                {measurement?.backgroundMs != null ? `${measurement.backgroundMs.toFixed(2)} ms` : '—'}
              </dd>
            </div>
          </dl>
        </section>

        <section className="min-w-0 space-y-4" aria-labelledby="performance-settings-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="performance-settings-heading" className="font-medium">
              优化设置
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (!running) setMeasurement(null);
                setRunning(!running);
              }}
            >
              {running ? '暂停测量' : '开始测量'}
            </Button>
          </div>
          <Label className="w-fit">
            <Switch
              checked={cached}
              onCheckedChange={(checked) => {
                setCached(checked);
                setMeasurement(null);
              }}
            />
            缓存背景
          </Label>
          <Label className="w-fit">
            <Switch
              checked={drawAnimationOnly}
              onCheckedChange={(checked) => {
                setDrawAnimationOnly(checked);
                setMeasurement(null);
              }}
            />
            仅重绘动画层
          </Label>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span id="performance-node-count" className="font-medium">
                背景图形数
              </span>
              <span className="text-muted-foreground tabular-nums">{count}</span>
            </div>
            <Slider
              aria-labelledby="performance-node-count"
              min={240}
              max={1440}
              step={120}
              value={[count]}
              onValueChange={(value) => {
                const next = typeof value === 'number' ? value : value[0];
                if (next === undefined) return;
                setCount(next);
                setMeasurement(null);
              }}
            />
          </div>
          <p className="text-muted-foreground text-sm leading-relaxed">
            <code>cache()</code> 将背景图形绘制成位图。仅重绘动画层时，圆点移动无需再次绘制背景。读数每秒更新。
          </p>
        </section>
      </div>
    </div>
  );
}
