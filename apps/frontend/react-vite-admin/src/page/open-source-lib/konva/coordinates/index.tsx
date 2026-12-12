import {useRef, useState} from 'react';
import type Konva from 'konva';
import type {KonvaEventObject} from 'konva/lib/Node';
import {Arrow, Circle, Group, Layer, Line, Rect, Stage, Text} from 'react-konva';
import {Button, Switch} from '@badnpm/ui';
import {useRemSize} from '@/hooks/use-rem-size';
import {useThemeColors} from '@/hooks/use-theme-colors';

const stageSize = {width: 600, height: 340};
const groupSize = {width: 240, height: 144};
const groupCenter = {x: groupSize.width / 2, y: groupSize.height / 2};
const defaultTransform = {x: 120, y: 76, scaleX: 1, scaleY: 1, rotation: 0};
const alternateTransform = {x: 192, y: 94, scaleX: 1.25, scaleY: 1.25, rotation: 15};

type Point = {x: number; y: number};
type Sample = {client: Point | null; stage: Point; local: Point};

function formatPoint({x, y}: Point) {
  return `(${x.toFixed(1)}, ${y.toFixed(1)})`;
}

export default function Coordinates() {
  const colors = useThemeColors();
  const remSize = useRemSize();
  const groupRef = useRef<Konva.Group>(null);
  const [transformed, setTransformed] = useState(true);
  const [sample, setSample] = useState<Sample | null>(null);
  const transform = transformed ? alternateTransform : defaultTransform;

  const samplePointer = (event: KonvaEventObject<PointerEvent>) => {
    const stage = event.target.getStage()?.getPointerPosition();
    const group = groupRef.current;
    if (!stage || !group) return;

    // 绝对变换将 Group 局部点映射到 Stage；求逆前复制矩阵，保留节点缓存的变换。
    const local = group.getAbsoluteTransform().copy().invert().point(stage);
    setSample({client: {x: event.evt.clientX, y: event.evt.clientY}, stage, local});
  };

  const sampleCenter = () => {
    const group = groupRef.current;
    if (!group) return;

    // 已知局部点时，直接用正向变换计算对应的 Stage 坐标。
    setSample({client: null, stage: group.getAbsoluteTransform().point(groupCenter), local: groupCenter});
  };

  return (
    <div className="@container space-y-5">
      <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
        在画布上按下，比较同一个点在三个坐标系里的位置。切换分组变换，观察标记如何随分组移动。
      </p>

      <div className="grid min-w-0 gap-6 @5xl:grid-cols-[minmax(0,1fr)_18rem]">
        <section className="min-w-0 space-y-3" aria-labelledby="coordinates-preview-heading">
          <div className="flex flex-wrap items-center gap-4">
            <h2 id="coordinates-preview-heading" className="font-medium">
              交互画布
            </h2>
            <label className="flex items-center gap-2 text-sm">
              <Switch checked={transformed} onCheckedChange={setTransformed} />
              平移、缩放和旋转
            </label>
            <Button variant="outline" size="sm" onClick={sampleCenter}>
              在分组中心取点
            </Button>
            <Button variant="outline" size="sm" disabled={!sample} onClick={() => setSample(null)}>
              清除标记
            </Button>
          </div>

          <div
            role="region"
            aria-label="坐标转换画布"
            aria-describedby="coordinates-preview-help"
            tabIndex={0}
            className="bg-muted focus-visible:ring-ring w-fit max-w-full cursor-crosshair overflow-auto rounded-xl border focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <Stage {...stageSize} onPointerDown={samplePointer}>
              <Layer listening={false}>
                <Arrow
                  points={[2, 2, stageSize.width - 14, 2]}
                  stroke={colors.mutedForeground}
                  fill={colors.mutedForeground}
                />
                <Arrow
                  points={[2, 2, 2, stageSize.height - 14]}
                  stroke={colors.mutedForeground}
                  fill={colors.mutedForeground}
                />
                <Text x={16} y={16} text="Stage (0, 0)" fontSize={remSize} fill={colors.foreground} />
                <Group ref={groupRef} {...transform}>
                  <Rect {...groupSize} fill={colors.card} stroke={colors.primary} strokeWidth={2} />
                  <Line points={[groupCenter.x, 0, groupCenter.x, groupSize.height]} stroke={colors.border} />
                  <Line points={[0, groupCenter.y, groupSize.width, groupCenter.y]} stroke={colors.border} />
                  <Circle radius={4} fill={colors.primary} />
                  <Text x={12} y={12} text="Group (0, 0)" fontSize={remSize * 0.875} fill={colors.cardForeground} />
                  {/* 标记始终使用局部坐标，Group 变换后 Konva 会把它绘制到新的 Stage 位置。 */}
                  {sample ? (
                    <Circle {...sample.local} radius={6} fill={colors.chart1} stroke={colors.card} strokeWidth={2} />
                  ) : null}
                </Group>
              </Layer>
            </Stage>
          </div>
          <p id="coordinates-preview-help" className="text-muted-foreground text-sm leading-relaxed">
            分组位置 ({transform.x}, {transform.y})，缩放 {transform.scaleX} 倍，旋转 {transform.rotation}
            °。窄屏可横向滚动画布。
          </p>
        </section>

        <section className="min-w-0 space-y-3" aria-labelledby="coordinates-sample-heading">
          <h2 id="coordinates-sample-heading" className="font-medium">
            取点时的坐标
          </h2>
          <dl aria-live="polite" aria-atomic="true" className="divide-border divide-y rounded-xl border px-4 text-sm">
            <div className="space-y-1 py-3">
              <dt className="font-medium">浏览器视口</dt>
              <dd className="text-muted-foreground">原生事件的 clientX / clientY</dd>
              <dd className="tabular-nums">{sample?.client ? formatPoint(sample.client) : '—'}</dd>
            </div>
            <div className="space-y-1 py-3">
              <dt className="font-medium">Stage 画布</dt>
              <dd className="text-muted-foreground">相对画布左上角</dd>
              <dd className="tabular-nums">{sample ? formatPoint(sample.stage) : '—'}</dd>
            </div>
            <div className="space-y-1 py-3">
              <dt className="font-medium">Group 局部</dt>
              <dd className="text-muted-foreground">相对分组原点，作为标记的位置</dd>
              <dd className="tabular-nums">{sample ? formatPoint(sample.local) : '—'}</dd>
            </div>
          </dl>
          <p className="text-muted-foreground text-sm leading-relaxed">
            用 <code>stage.getPointerPosition()</code> 读取画布坐标，再用 Group 的逆变换得到局部坐标。也可以直接调用{' '}
            <code className="break-all">group.getRelativePointerPosition()</code>。
          </p>
        </section>
      </div>
    </div>
  );
}
