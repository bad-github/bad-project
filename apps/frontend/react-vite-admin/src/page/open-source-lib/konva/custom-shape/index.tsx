import {useRef, useState} from 'react';
import type Konva from 'konva';
import type {ShapeConfig} from 'konva/lib/Shape';
import {Circle, Layer, Rect, Shape, Stage, Text} from 'react-konva';
import {useMeasure} from 'react-use';
import {Button, Label, Slider, Switch} from '@badnpm/ui';
import {useRemSize} from '@/hooks/use-rem-size';
import {useThemeColors} from '@/hooks/use-theme-colors';

const stageSize = {width: 640, height: 384};
const bubbleSize = {width: 320, height: 192};
const bubbleOrigin = {x: (stageSize.width - bubbleSize.width) / 2, y: (stageSize.height - bubbleSize.height) / 2};
const tailHeight = 40;
const tailHalfWidth = 32;
const blankPoint = {x: bubbleOrigin.x + 22, y: bubbleOrigin.y + bubbleSize.height - 16};
const initialShape = {cornerRadius: 32, tailPosition: 65};
const sliders = [
  {key: 'cornerRadius', label: '圆角半径', min: 0, max: 48, unit: ' px'},
  // 两端都为圆角及尾巴的半宽留出空间，避免轮廓相交。
  {key: 'tailPosition', label: '尾巴位置', min: 25, max: 75, unit: '%'},
] as const;

type HitSample = {x: number; y: number; hit: boolean};

const drawRectHit: ShapeConfig['hitFunc'] = (context, shape) => {
  context.beginPath();
  context.rect(0, 0, shape.width(), shape.height());
  context.fillShape(shape);
};

export default function CustomShape() {
  const colors = useThemeColors();
  const remSize = useRemSize();
  const [canvasRef, size] = useMeasure<HTMLDivElement>();
  const stageRef = useRef<Konva.Stage>(null);
  const bubbleRef = useRef<Konva.Shape>(null);
  const [settings, setSettings] = useState(initialShape);
  const [rectHit, setRectHit] = useState(false);
  const [sample, setSample] = useState<HitSample | null>(null);
  const scale = size.width / stageSize.width;

  const drawBubble: ShapeConfig['sceneFunc'] = (context, shape) => {
    const width = shape.width();
    const height = shape.height();
    const bodyHeight = height - tailHeight;
    const radius = settings.cornerRadius;
    const tailX = (width * settings.tailPosition) / 100;

    // 沿顺时针绘制圆角矩形，把尾巴接进下边缘，最终只填充与描边一次。
    context.beginPath();
    context.moveTo(radius, 0);
    context.arcTo(width, 0, width, bodyHeight, radius);
    context.arcTo(width, bodyHeight, 0, bodyHeight, radius);
    context.lineTo(tailX + tailHalfWidth, bodyHeight);
    context.lineTo(tailX - 8, height);
    context.lineTo(tailX - tailHalfWidth, bodyHeight);
    context.arcTo(0, bodyHeight, 0, 0, radius);
    context.arcTo(0, 0, width, 0, radius);
    context.closePath();
    context.fillStrokeShape(shape);
  };

  const testBlankPoint = () => {
    const stage = stageRef.current;
    const bubble = bubbleRef.current;
    if (!stage || !bubble) return;

    const target = stage.getIntersection({x: blankPoint.x * scale, y: blankPoint.y * scale});
    setSample({...blankPoint, hit: target === bubble});
  };

  return (
    <div className="@container max-w-240 space-y-5">
      <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
        调整气泡的圆角和尾巴，再点击虚线框内的空白，比较轮廓命中与矩形命中。
      </p>

      <div className="grid min-w-0 gap-6 @3xl:grid-cols-[minmax(0,1fr)_16rem]">
        <section className="min-w-0 space-y-3" aria-labelledby="custom-shape-preview-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="custom-shape-preview-heading" className="font-medium">
              气泡预览
            </h2>
            <Button variant="outline" size="sm" onClick={testBlankPoint} disabled={scale <= 0}>
              测试框内空白
            </Button>
          </div>

          <div className="bg-muted overflow-hidden rounded-xl border bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[1.5rem_1.5rem]">
            <div
              ref={canvasRef}
              role="region"
              aria-label="自定义气泡画布"
              className="relative aspect-[5/3] cursor-crosshair"
            >
              {scale > 0 ? (
                <div className="absolute inset-0" aria-hidden="true">
                  <Stage
                    ref={stageRef}
                    width={size.width}
                    height={stageSize.height * scale}
                    scaleX={scale}
                    scaleY={scale}
                    onPointerDown={(event) => {
                      const point = stageRef.current?.getPointerPosition();
                      if (point)
                        setSample({x: point.x / scale, y: point.y / scale, hit: event.target === bubbleRef.current});
                    }}
                  >
                    <Layer>
                      <Rect
                        {...bubbleOrigin}
                        {...bubbleSize}
                        stroke={colors.mutedForeground}
                        strokeWidth={1}
                        dash={[6, 5]}
                        listening={false}
                      />
                      <Shape
                        ref={bubbleRef}
                        {...bubbleOrigin}
                        {...bubbleSize}
                        fill={colors.card}
                        stroke={colors.foreground}
                        strokeWidth={2}
                        lineJoin="round"
                        sceneFunc={drawBubble}
                        hitFunc={rectHit ? drawRectHit : undefined}
                      />
                      <Text
                        {...bubbleOrigin}
                        width={bubbleSize.width}
                        height={bubbleSize.height - tailHeight}
                        text="你好，Konva"
                        align="center"
                        verticalAlign="middle"
                        fontSize={remSize * 1.25}
                        fill={colors.cardForeground}
                        listening={false}
                      />
                      {sample ? (
                        <Circle
                          x={sample.x}
                          y={sample.y}
                          radius={5}
                          fill={sample.hit ? colors.foreground : colors.background}
                          stroke={colors.foreground}
                          strokeWidth={2}
                          listening={false}
                        />
                      ) : null}
                    </Layer>
                  </Stage>
                </div>
              ) : null}
            </div>
          </div>

          <p className="text-sm tabular-nums" role="status">
            {sample
              ? `${sample.hit ? '命中气泡' : '未命中气泡'} · (${Math.round(sample.x)}, ${Math.round(sample.y)})`
              : '点击画布或使用“测试框内空白”查看命中结果。'}
          </p>
        </section>

        <section className="min-w-0 space-y-4" aria-labelledby="custom-shape-settings-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="custom-shape-settings-heading" className="font-medium">
              轮廓设置
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSettings(initialShape);
                setRectHit(false);
                setSample(null);
              }}
            >
              重置示例
            </Button>
          </div>
          <Label className="w-fit">
            <Switch
              checked={rectHit}
              onCheckedChange={(checked) => {
                setRectHit(checked);
                setSample(null);
              }}
            />
            使用矩形命中区
          </Label>
          {sliders.map(({key, label, min, max, unit}) => (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span id={`konva-bubble-${key}`} className="font-medium">
                  {label}
                </span>
                <span className="text-muted-foreground tabular-nums">
                  {settings[key]}
                  {unit}
                </span>
              </div>
              <Slider
                aria-labelledby={`konva-bubble-${key}`}
                min={min}
                max={max}
                step={1}
                value={[settings[key]]}
                onValueChange={(value) => {
                  const next = typeof value === 'number' ? value : value[0];
                  if (next === undefined) return;
                  setSettings((current) => ({...current, [key]: next}));
                  setSample(null);
                }}
              />
            </div>
          ))}
          <p className="text-muted-foreground text-sm leading-relaxed">
            <code>sceneFunc</code> 绘制气泡轮廓。开启矩形命中区后，<code>hitFunc</code> 将点击范围扩到虚线框。
          </p>
        </section>
      </div>
    </div>
  );
}
