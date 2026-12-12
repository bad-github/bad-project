import {useState, type KeyboardEvent} from 'react';
import type {ContainerConfig} from 'konva/lib/Container';
import {Circle, Group, Layer, Line, Rect, Stage} from 'react-konva';
import {useMeasure} from 'react-use';
import {Button, Label, Switch} from '@badnpm/ui';
import {useThemeColors} from '@/hooks/use-theme-colors';

const stageSize = {width: 640, height: 384};
const clipRect = {x: 0, y: 0, width: 320, height: 224};
const clipOrigin = {x: (stageSize.width - clipRect.width) / 2, y: (stageSize.height - clipRect.height) / 2};
const clipCircle = {x: clipRect.width / 2, y: clipRect.height / 2, radius: clipRect.height / 2};
const initialPosition = {x: -32, y: 32};
const modes = [
  {value: 'rect', label: '矩形'},
  {value: 'circle', label: '圆形'},
] as const;
const moves = new Map([
  ['ArrowLeft', {x: -8, y: 0}],
  ['ArrowRight', {x: 8, y: 0}],
  ['ArrowUp', {x: 0, y: -8}],
  ['ArrowDown', {x: 0, y: 8}],
]);

const clipToCircle: ContainerConfig['clipFunc'] = (context) => {
  context.arc(clipCircle.x, clipCircle.y, clipCircle.radius, 0, Math.PI * 2);
};

function keepInReach({x, y}: {x: number; y: number}) {
  // 限制演示内容的移动范围，保留可以再次拖动的可见部分。
  return {x: Math.max(-112, Math.min(112, x)), y: Math.max(-84, Math.min(84, y))};
}

export default function Clipping() {
  const colors = useThemeColors();
  const [canvasRef, size] = useMeasure<HTMLDivElement>();
  const scale = size.width / stageSize.width;
  const [enabled, setEnabled] = useState(true);
  const [mode, setMode] = useState<(typeof modes)[number]['value']>('rect');
  const [position, setPosition] = useState(initialPosition);
  const frameStyle = {stroke: colors.foreground, strokeWidth: 2, dash: [8, 6]};

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const move = moves.get(event.key);
    if (!move || event.metaKey || event.ctrlKey || event.altKey) return;

    event.preventDefault();
    setPosition((current) => keepInReach({x: current.x + move.x, y: current.y + move.y}));
  };

  return (
    <div className="max-w-160 space-y-5">
      <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
        拖动图形经过虚线边界，观察边界外的部分如何隐藏。切换裁剪形状，或关闭裁剪查看完整图形。
      </p>

      <section className="min-w-0 space-y-3" aria-labelledby="clipping-preview-heading">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="clipping-preview-heading" className="font-medium">
            交互画布
          </h2>
          <div role="group" aria-label="裁剪形状" className="flex gap-2">
            {modes.map(({value, label}) => (
              <Button
                key={value}
                variant={mode === value ? 'secondary' : 'outline'}
                size="sm"
                aria-pressed={mode === value}
                onClick={() => setMode(value)}
              >
                {label}
              </Button>
            ))}
          </div>
          <Label className="flex items-center gap-2">
            <Switch checked={enabled} onCheckedChange={setEnabled} />
            启用裁剪
          </Label>
          <Button variant="outline" size="sm" onClick={() => setPosition(initialPosition)}>
            重置位置
          </Button>
        </div>

        <div className="bg-muted has-[:focus-visible]:ring-ring overflow-hidden rounded-xl border bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[1.5rem_1.5rem] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-offset-2">
          <div
            ref={canvasRef}
            role="region"
            aria-label="裁剪演示画布"
            aria-describedby="clipping-preview-help"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            className="relative aspect-[5/3] cursor-grab touch-none outline-none select-none active:cursor-grabbing"
          >
            {scale > 0 ? (
              <div className="absolute inset-0" aria-hidden="true">
                <Stage width={size.width} height={stageSize.height * scale} scaleX={scale} scaleY={scale}>
                  <Layer>
                    {/* 裁剪和边界使用同一个原点，只有里面的内容组会被拖动。 */}
                    <Group
                      {...clipOrigin}
                      clip={enabled && mode === 'rect' ? clipRect : undefined}
                      clipFunc={enabled && mode === 'circle' ? clipToCircle : undefined}
                    >
                      <Group
                        {...position}
                        draggable
                        dragBoundFunc={(absolute) => {
                          // dragBoundFunc 使用绝对坐标，先去掉画布缩放与裁剪组偏移。
                          const local = keepInReach({
                            x: absolute.x / scale - clipOrigin.x,
                            y: absolute.y / scale - clipOrigin.y,
                          });
                          return {x: (local.x + clipOrigin.x) * scale, y: (local.y + clipOrigin.y) * scale};
                        }}
                        onDragEnd={({currentTarget}) => setPosition(currentTarget.position())}
                      >
                        <Rect y={28} width={210} height={112} cornerRadius={18} fill={colors.chart1} />
                        <Line
                          points={[24, 60, 124, 60]}
                          stroke={colors.card}
                          strokeWidth={4}
                          lineCap="round"
                          listening={false}
                        />
                        <Line
                          points={[24, 80, 88, 80]}
                          stroke={colors.card}
                          strokeWidth={4}
                          lineCap="round"
                          listening={false}
                        />
                        <Circle x={207} y={24} radius={76} fill={colors.chart2} />
                        <Rect
                          x={162}
                          y={134}
                          width={188}
                          height={88}
                          rotation={-12}
                          cornerRadius={16}
                          fill={colors.chart3}
                        />
                      </Group>
                    </Group>
                    <Group {...clipOrigin} listening={false}>
                      {mode === 'rect' ? (
                        <Rect {...clipRect} {...frameStyle} />
                      ) : (
                        <Circle {...clipCircle} {...frameStyle} />
                      )}
                    </Group>
                  </Layer>
                </Stage>
              </div>
            ) : null}
          </div>
        </div>

        <p role="status" className="text-sm tabular-nums">
          {enabled ? (mode === 'rect' ? '矩形裁剪（clip）' : '圆形裁剪（clipFunc）') : '裁剪已关闭'}
          {' · '}
          内容偏移 ({Math.round(position.x)}, {Math.round(position.y)})
        </p>
        <p id="clipping-preview-help" className="text-muted-foreground text-sm leading-relaxed">
          虚线固定在裁剪组的边界。聚焦画布后，也可以用方向键移动内容。
        </p>
      </section>
    </div>
  );
}
