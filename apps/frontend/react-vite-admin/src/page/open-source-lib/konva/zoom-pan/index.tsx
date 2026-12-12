import {useRef, useState, type KeyboardEvent} from 'react';
import type Konva from 'konva';
import type {KonvaEventObject} from 'konva/lib/Node';
import {Circle, Layer, Line, Rect, Stage, Text} from 'react-konva';
import {useMeasure} from 'react-use';
import {Button} from '@badnpm/ui';
import {useRemSize} from '@/hooks/use-rem-size';
import {useThemeColors} from '@/hooks/use-theme-colors';

const initialView = {x: 0, y: 0, scale: 1};
const minScale = 0.25;
const maxScale = 4;
const zoomStep = 1.25;
const documentSize = {width: 960, height: 560};
const gridStep = 40;
const columns = Array.from({length: documentSize.width / gridStep - 1}, (_, index) => (index + 1) * gridStep);
const rows = Array.from({length: documentSize.height / gridStep - 1}, (_, index) => (index + 1) * gridStep);
const keyboardMoves = new Map([
  ['ArrowLeft', {x: -32, y: 0}],
  ['ArrowRight', {x: 32, y: 0}],
  ['ArrowUp', {x: 0, y: -32}],
  ['ArrowDown', {x: 0, y: 32}],
]);

export default function ZoomPan() {
  const colors = useThemeColors();
  const remSize = useRemSize();
  const [containerRef, size] = useMeasure<HTMLDivElement>();
  const width = Math.floor(size.width);
  const height = Math.floor(size.height);
  const center = {x: width / 2, y: height / 2};
  const stageRef = useRef<Konva.Stage>(null);
  const [view, setView] = useState(initialView);

  const zoomAt = (anchor: {x: number; y: number}, factor: number) => {
    if (stageRef.current?.isDragging()) return;

    setView((current) => {
      const scale = Math.min(maxScale, Math.max(minScale, current.scale * factor));
      if (scale === current.scale) return current;

      // 先记住锚点下的逻辑坐标，再反推新偏移，使它缩放后仍落在原来的 Stage 坐标。
      const logicalX = (anchor.x - current.x) / current.scale;
      const logicalY = (anchor.y - current.y) / current.scale;
      return {scale, x: anchor.x - logicalX * scale, y: anchor.y - logicalY * scale};
    });
  };

  const zoomAtCenter = (factor: number) => zoomAt(center, factor);

  const handleWheel = ({evt}: KonvaEventObject<WheelEvent>) => {
    const {deltaMode, deltaY, ctrlKey} = evt;
    if (deltaY === 0) return;
    evt.preventDefault();

    const pointer = stageRef.current?.getPointerPosition();
    if (!pointer) return;

    // 将按行或按页报告的滚轮距离统一为像素；触控板捏合通常以 Ctrl + wheel 上报。
    const unit =
      deltaMode === WheelEvent.DOM_DELTA_LINE ? remSize : deltaMode === WheelEvent.DOM_DELTA_PAGE ? height : 1;
    zoomAt(pointer, Math.exp((-deltaY * unit) / (ctrlKey ? 100 : 500)));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const move = keyboardMoves.get(event.key);
    if (!move || stageRef.current?.isDragging()) return;

    event.preventDefault();
    setView((current) => ({...current, x: current.x + move.x, y: current.y + move.y}));
  };

  return (
    <div className="@container space-y-5">
      <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
        将指针放在圆点或网格交点上滚动，观察该点如何留在原位。拖动画布可平移整个场景。
      </p>

      <div className="grid min-w-0 gap-6 @5xl:grid-cols-[minmax(0,1fr)_18rem]">
        <section className="min-w-0 space-y-3" aria-labelledby="zoom-pan-preview-heading">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="zoom-pan-preview-heading" className="font-medium">
              交互画布
            </h2>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={view.scale <= minScale}
                onClick={() => zoomAtCenter(1 / zoomStep)}
              >
                缩小
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={view.scale >= maxScale}
                onClick={() => zoomAtCenter(zoomStep)}
              >
                放大
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (!stageRef.current?.isDragging()) setView(initialView);
                }}
              >
                重置视口
              </Button>
            </div>
          </div>

          <div
            ref={containerRef}
            role="region"
            aria-label="缩放与平移画布"
            aria-describedby="zoom-pan-help"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            className="bg-muted focus-visible:ring-ring relative h-88 w-full cursor-grab touch-none overflow-hidden rounded-xl border select-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none active:cursor-grabbing"
          >
            {width > 0 && height > 0 ? (
              <div className="absolute inset-0" aria-hidden="true">
                <Stage
                  ref={stageRef}
                  width={width}
                  height={height}
                  x={view.x}
                  y={view.y}
                  scaleX={view.scale}
                  scaleY={view.scale}
                  draggable
                  onWheel={handleWheel}
                  onDragEnd={({currentTarget}) => {
                    // Konva 处理拖动中的高频更新，松手后再把最终位置写回 React。
                    const position = currentTarget.position();
                    setView((current) => ({...current, ...position}));
                  }}
                >
                  {/* 整张图作为一个场景移动，让 Stage 接收图形与空白处的拖动。 */}
                  <Layer listening={false}>
                    <Rect {...documentSize} fill={colors.card} />
                    {columns.map((x) => (
                      <Line key={x} points={[x, 0, x, documentSize.height]} stroke={colors.border} strokeWidth={1} />
                    ))}
                    {rows.map((y) => (
                      <Line key={y} points={[0, y, documentSize.width, y]} stroke={colors.border} strokeWidth={1} />
                    ))}
                    <Circle x={160} y={120} radius={9} fill={colors.chart1} />
                    <Text x={176} y={110} text="A" fontSize={remSize} fill={colors.cardForeground} />
                    <Rect x={320} y={80} width={120} height={80} cornerRadius={8} fill={colors.chart2} />
                    <Circle x={520} y={240} radius={9} fill={colors.chart3} />
                    <Text x={536} y={230} text="B" fontSize={remSize} fill={colors.cardForeground} />
                  </Layer>
                </Stage>
                <span
                  style={{left: center.x, top: center.y}}
                  className="border-foreground bg-background/85 ring-background/80 before:bg-foreground after:bg-foreground pointer-events-none absolute grid size-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border ring-2 before:col-start-1 before:row-start-1 before:h-px before:w-2 after:col-start-1 after:row-start-1 after:h-2 after:w-px"
                />
              </div>
            ) : null}
          </div>
          <p id="zoom-pan-help" className="text-muted-foreground text-sm leading-relaxed">
            准星固定在画布中心，也是工具栏按钮的缩放锚点。聚焦画布后可用方向键平移。
          </p>
        </section>

        <section className="min-w-0 space-y-3" aria-labelledby="zoom-pan-status-heading">
          <h2 id="zoom-pan-status-heading" className="font-medium">
            当前视口
          </h2>
          <dl aria-live="polite" className="divide-border divide-y rounded-xl border px-4 text-sm">
            <div className="space-y-1 py-3">
              <dt className="font-medium">缩放比例</dt>
              <dd className="tabular-nums">{Math.round(view.scale * 100)}%</dd>
            </div>
            <div className="space-y-1 py-3">
              <dt className="font-medium">场景原点在画布中的位置</dt>
              <dd className="tabular-nums">
                ({Math.round(view.x)}, {Math.round(view.y)}) px
              </dd>
            </div>
          </dl>
          <p className="text-muted-foreground text-sm leading-relaxed">
            缩放时先计算锚点对应的逻辑坐标，再根据新比例调整视口偏移。图形的逻辑坐标始终固定。
          </p>
        </section>
      </div>
    </div>
  );
}
