import {useLayoutEffect, useRef, useState, type KeyboardEvent} from 'react';
import type Konva from 'konva';
import {Layer, Rect, Stage, Transformer} from 'react-konva';
import {useMeasure} from 'react-use';
import {Button} from '@badnpm/ui';
import {useRemSize} from '@/hooks/use-rem-size';
import {useThemeColors} from '@/hooks/use-theme-colors';

const initialRectangle = {x: 164, y: 144, width: 176, height: 104, rotation: 0};
const minSize = 30;
const arrowMoves = new Map([
  ['ArrowLeft', {x: -8, y: 0}],
  ['ArrowRight', {x: 8, y: 0}],
  ['ArrowUp', {x: 0, y: -8}],
  ['ArrowDown', {x: 0, y: 8}],
]);

function formatValue(value: number) {
  return Math.round(value * 10) / 10;
}

export default function TransformerExample() {
  const colors = useThemeColors();
  const remSize = useRemSize();
  const [canvasRef, size] = useMeasure<HTMLDivElement>();
  const width = Math.floor(size.width);
  const height = Math.floor(size.height);
  const hasCanvas = width > 0 && height > 0;
  const rectangleRef = useRef<Konva.Rect>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const [selected, setSelected] = useState(true);
  const [rectangle, setRectangle] = useState(initialRectangle);

  useLayoutEffect(() => {
    const transformer = transformerRef.current;
    const node = rectangleRef.current;
    if (!hasCanvas || !selected || !transformer || !node) return;

    // Transformer 通过 Konva 节点引用绑定目标。取消选择或卸载时解除绑定。
    transformer.nodes([node]);
    return () => {
      transformer.nodes([]);
    };
  }, [hasCanvas, selected]);

  const commitTransform = () => {
    const node = rectangleRef.current;
    if (!node) return;

    const next = {
      ...node.position(),
      width: Math.max(minSize, node.width() * node.scaleX()),
      height: Math.max(minSize, node.height() * node.scaleY()),
      rotation: node.rotation(),
    };
    // 一起更新尺寸、中心偏移和 scale，让归一化前后的可见位置保持一致。
    node.setAttrs({
      width: next.width,
      height: next.height,
      offsetX: next.width / 2,
      offsetY: next.height / 2,
      scaleX: 1,
      scaleY: 1,
    });
    setRectangle(next);
  };

  const isManipulating = () => transformerRef.current?.isTransforming() || rectangleRef.current?.isDragging();

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || isManipulating()) return;

    if (event.key === 'Enter' || event.key === 'Escape') {
      event.preventDefault();
      setSelected(event.key === 'Enter');
      return;
    }
    if (!selected) return;

    const move = arrowMoves.get(event.key);
    if (move) {
      event.preventDefault();
      setRectangle((current) =>
        event.shiftKey
          ? {
              ...current,
              width: Math.max(minSize, current.width + move.x),
              height: Math.max(minSize, current.height + move.y),
            }
          : {...current, x: current.x + move.x, y: current.y + move.y}
      );
    }

    const key = event.key.toLowerCase();
    if (key === 'q' || key === 'e') {
      event.preventDefault();
      setRectangle((current) => ({...current, rotation: current.rotation + (key === 'q' ? -15 : 15)}));
    }
  };

  return (
    <div className="@container space-y-5">
      <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
        拖动矩形可以移动，拖动边角控制点可以调整尺寸，上方的手柄用于旋转。点击空白处取消选择。
      </p>

      <div className="grid min-w-0 gap-6 @5xl:grid-cols-[minmax(0,1fr)_18rem]">
        <section className="min-w-0 space-y-3" aria-labelledby="transformer-preview-heading">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="transformer-preview-heading" className="font-medium">
              交互画布
            </h2>
            <Button
              variant={selected ? 'secondary' : 'outline'}
              size="sm"
              aria-pressed={selected}
              onClick={() => {
                if (!isManipulating()) setSelected((current) => !current);
              }}
            >
              选中矩形
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (isManipulating()) return;
                setRectangle(initialRectangle);
                setSelected(true);
              }}
            >
              重置示例
            </Button>
          </div>

          <div
            ref={canvasRef}
            role="region"
            aria-label="图形变换画布"
            aria-describedby="transformer-help"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            className="bg-muted focus-visible:ring-ring relative h-80 w-full touch-none overflow-hidden rounded-xl border bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[1.5rem_1.5rem] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            {hasCanvas ? (
              <div className="absolute inset-0" aria-hidden="true">
                <Stage
                  width={width}
                  height={height}
                  onPointerDown={(event) => {
                    if (event.target === event.currentTarget && !isManipulating()) setSelected(false);
                  }}
                >
                  <Layer>
                    <Rect
                      ref={rectangleRef}
                      {...rectangle}
                      offsetX={rectangle.width / 2}
                      offsetY={rectangle.height / 2}
                      cornerRadius={[remSize, 0, 0, 0]}
                      fill={colors.chart2}
                      draggable
                      onPointerDown={() => setSelected(true)}
                      onDragEnd={({currentTarget}) => {
                        const position = currentTarget.position();
                        setRectangle((current) => ({...current, ...position}));
                      }}
                      onTransformEnd={commitTransform}
                    />
                    <Transformer
                      ref={transformerRef}
                      visible={selected}
                      flipEnabled={false}
                      keepRatio={false}
                      borderStroke={colors.primary}
                      anchorStroke={colors.primary}
                      anchorFill={colors.card}
                      anchorSize={remSize * 0.75}
                      rotateAnchorOffset={remSize * 2}
                      boundBoxFunc={(previous, next) =>
                        Math.abs(next.width) < minSize || Math.abs(next.height) < minSize ? previous : next
                      }
                    />
                  </Layer>
                </Stage>
              </div>
            ) : null}
          </div>
          <p id="transformer-help" className="text-muted-foreground text-sm leading-relaxed">
            聚焦画布后，Enter 选中，Esc 取消选择。方向键移动，Shift + 方向键调整尺寸，Q / E 旋转。
          </p>
        </section>

        <section className="min-w-0 space-y-3" aria-labelledby="transformer-properties-heading">
          <h2 id="transformer-properties-heading" className="font-medium">
            矩形属性
          </h2>
          <dl aria-live="polite" className="divide-border divide-y rounded-xl border px-4 text-sm">
            <div className="space-y-1 py-3">
              <dt className="font-medium">中心坐标</dt>
              <dd className="tabular-nums">
                ({formatValue(rectangle.x)}, {formatValue(rectangle.y)}) px
              </dd>
            </div>
            <div className="space-y-1 py-3">
              <dt className="font-medium">宽 × 高</dt>
              <dd className="tabular-nums">
                {formatValue(rectangle.width)} × {formatValue(rectangle.height)} px
              </dd>
            </div>
            <div className="space-y-1 py-3">
              <dt className="font-medium">旋转角度</dt>
              <dd className="tabular-nums">{formatValue(rectangle.rotation)}°</dd>
            </div>
          </dl>
          <p className="text-muted-foreground text-sm leading-relaxed">
            松开控制点后，把缩放量计入宽高，再将 <code>scaleX</code> 和 <code>scaleY</code> 恢复为 1。
          </p>
        </section>
      </div>
    </div>
  );
}
