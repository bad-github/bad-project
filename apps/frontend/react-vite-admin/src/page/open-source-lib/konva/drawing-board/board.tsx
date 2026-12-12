import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type Ref,
} from 'react';
import type Konva from 'konva';
import {Circle, Group, Layer, Line, Rect, Stage, Text} from 'react-konva';
import {useMeasure} from 'react-use';
import {Button, Input, Label, Slider} from '@badnpm/ui';
import {shortcut} from '@workspace/utils';
import {useRemSize} from '@/hooks/use-rem-size';
import {useThemeColors} from '@/hooks/use-theme-colors';
import {boardSize, type Stroke, type StrokeData, type Tool} from './drawing-model';

type Draft = {surface: HTMLDivElement; pointerId: number; stroke: StrokeData};
export type DrawingBoardHandle = {exportPng: (pixelRatio: number, transparent: boolean) => Promise<Blob>};
type DrawingBoardProps = {
  ref: Ref<DrawingBoardHandle>;
  strokes: Stroke[];
  revision: number;
  onAppendStroke: (stroke: StrokeData) => void;
  onClear: () => void;
  history: {undoCount: number; redoCount: number; onUndo: () => void; onRedo: () => void};
};

const guideRows = [160, 216, 272];
const tools = [
  {value: 'pen', label: '画笔'},
  {value: 'eraser', label: '橡皮'},
] as const;

function compositeOperation(tool: Tool): GlobalCompositeOperation {
  return tool === 'eraser' ? 'destination-out' : 'source-over';
}

function lineAttrs(stroke: StrokeData): Konva.LineConfig {
  return {
    points: stroke.points,
    stroke: stroke.color,
    strokeWidth: stroke.width,
    globalCompositeOperation: compositeOperation(stroke.tool),
  };
}

function dotAttrs(stroke: StrokeData): Konva.CircleConfig {
  return {
    x: stroke.points[0],
    y: stroke.points[1],
    radius: stroke.width / 2,
    fill: stroke.color,
    globalCompositeOperation: compositeOperation(stroke.tool),
  };
}

function getDocumentPoint(event: PointerEvent<HTMLDivElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;

  return {
    x: ((event.clientX - rect.left) * boardSize.width) / rect.width,
    y: ((event.clientY - rect.top) * boardSize.height) / rect.height,
  };
}

function appendPoint(stroke: StrokeData, event: PointerEvent<HTMLDivElement>) {
  const point = getDocumentPoint(event);
  if (!point) return;

  const {x, y} = point;
  const points = stroke.points;
  if (points.at(-2) !== x || points.at(-1) !== y) points.push(x, y);
}

export default function DrawingBoard({ref, strokes, revision, onAppendStroke, onClear, history}: DrawingBoardProps) {
  const colors = useThemeColors();
  const remSize = useRemSize();
  const [surfaceRef, size] = useMeasure<HTMLDivElement>();
  const scale = size.width / boardSize.width;
  const stageRef = useRef<Konva.Stage>(null);
  const inkLayerRef = useRef<Konva.Layer>(null);
  const previewGroupRef = useRef<Konva.Group>(null);
  const previewRef = useRef<Konva.Line>(null);
  const previewDotRef = useRef<Konva.Circle>(null);
  const draftRef = useRef<Draft | null>(null);
  const [tool, setTool] = useState<Tool>('pen');
  const [penColor, setPenColor] = useState('#2563eb');
  const [toolWidths, setToolWidths] = useState({pen: 6, eraser: 28});

  useImperativeHandle(
    ref,
    () => ({
      async exportPng(pixelRatio, transparent) {
        const stage = stageRef.current;
        const target = transparent ? inkLayerRef.current : stage;
        const preview = previewGroupRef.current;
        if (!stage || !target || !preview) throw new Error('画布尚未就绪。');

        const displayScale = stage.scale();
        let canvas: HTMLCanvasElement;
        try {
          // 同步按文档尺寸生成快照，排除未抬笔的预览。
          stage.scale({x: 1, y: 1});
          preview.hide();
          canvas = target.toCanvas({x: 0, y: 0, ...boardSize, pixelRatio});
        } finally {
          stage.scale(displayScale);
          preview.show();
        }

        return new Promise<Blob>((resolve, reject) => {
          canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error('无法生成 PNG。'));
          }, 'image/png');
        });
      },
    }),
    []
  );

  const clearPreview = useCallback(() => {
    previewRef.current?.points([]);
    previewDotRef.current?.hide();
  }, []);

  const releaseDraft = useCallback(() => {
    const draft = draftRef.current;
    if (!draft) return;

    draftRef.current = null;
    if (draft.surface.hasPointerCapture(draft.pointerId)) draft.surface.releasePointerCapture(draft.pointerId);
  }, []);

  const cancelDraft = useCallback(() => {
    releaseDraft();
    clearPreview();
  }, [releaseDraft, clearPreview]);

  useLayoutEffect(() => {
    // 恢复文档时放弃尚未抬笔的临时轨迹。
    cancelDraft();
  }, [cancelDraft, revision]);

  useLayoutEffect(() => {
    // 先让已完成笔画进入笔迹层，再隐藏预览，避免抬笔时闪烁。
    if (!draftRef.current) clearPreview();
  }, [clearPreview, strokes]);

  useEffect(() => {
    window.addEventListener('blur', cancelDraft);
    return () => {
      window.removeEventListener('blur', cancelDraft);
      cancelDraft();
    };
  }, [cancelDraft]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const preview = previewRef.current;
    const previewDot = previewDotRef.current;
    if (!preview || !previewDot || draftRef.current || !event.isPrimary || event.button !== 0) return;

    const point = getDocumentPoint(event);
    if (!point) return;

    const surface = event.currentTarget;
    const {x, y} = point;
    const stroke = {
      tool,
      color: penColor,
      width: toolWidths[tool],
      points: [x, y],
    };
    event.preventDefault();
    surface.focus({preventScroll: true});
    surface.setPointerCapture(event.pointerId);
    draftRef.current = {surface, pointerId: event.pointerId, stroke};
    preview.setAttrs(lineAttrs(stroke));
    previewDot.setAttrs({...dotAttrs(stroke), visible: true});
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const draft = draftRef.current;
    if (!draft || draft.pointerId !== event.pointerId) return;

    appendPoint(draft.stroke, event);
    if (draft.stroke.points.length === 2) return;

    // 高频输入只更新预览节点，Konva 按帧合并重绘。
    previewRef.current?.points(draft.stroke.points);
    previewDotRef.current?.hide();
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const draft = draftRef.current;
    if (!draft || draft.pointerId !== event.pointerId) return;
    appendPoint(draft.stroke, event);
    releaseDraft();
    // 点集随整笔提交，离开 ref 后不再修改。
    onAppendStroke(draft.stroke);
  };

  const cancelPointer = (event: PointerEvent<HTMLDivElement>) => {
    if (draftRef.current?.pointerId === event.pointerId) cancelDraft();
  };

  const navigateHistory = (redo: boolean) => {
    if ((redo ? history.redoCount : history.undoCount) === 0) return;

    cancelDraft();
    if (redo) history.onRedo();
    else history.onUndo();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || (!event.metaKey && !event.ctrlKey)) return;

    const key = event.key.toLowerCase();
    if (key !== 'z' && key !== 'y') return;

    event.preventDefault();
    navigateHistory(key === 'y' || event.shiftKey);
  };

  const penCount = strokes.filter((stroke) => stroke.tool === 'pen').length;

  return (
    <div className="@container space-y-5">
      <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
        用画笔和橡皮编辑画布。保存 JSON 后可以继续编辑，也可以把当前画面导出为 PNG。
      </p>

      <div className="grid min-w-0 gap-6 @5xl:grid-cols-[minmax(0,1fr)_18rem]">
        <section className="min-w-0 space-y-3" aria-labelledby="free-drawing-preview-heading">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="free-drawing-preview-heading" className="font-medium">
              交互画布
            </h2>
            <div role="group" aria-label="绘制工具" className="flex flex-wrap gap-2">
              {tools.map(({value, label}) => (
                <Button
                  key={value}
                  variant={tool === value ? 'secondary' : 'outline'}
                  size="sm"
                  aria-pressed={tool === value}
                  onClick={() => setTool(value)}
                >
                  {label}
                </Button>
              ))}
            </div>
            <div role="group" aria-label="历史操作" className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={history.undoCount === 0}
                aria-keyshortcuts="Control+Z Meta+Z"
                onClick={() => navigateHistory(false)}
              >
                撤销
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={history.redoCount === 0}
                aria-keyshortcuts="Control+Shift+Z Meta+Shift+Z Control+Y Meta+Y"
                onClick={() => navigateHistory(true)}
              >
                重做
              </Button>
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={strokes.length === 0}
              onClick={() => {
                cancelDraft();
                onClear();
              }}
            >
              清空笔迹
            </Button>
          </div>

          <div className="bg-card has-[:focus-visible]:ring-ring w-full max-w-160 overflow-hidden rounded-xl border has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-offset-2">
            <div
              ref={surfaceRef}
              role="region"
              aria-label="手绘画布"
              aria-describedby="drawing-history-shortcuts"
              tabIndex={0}
              onKeyDown={handleKeyDown}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={cancelPointer}
              onLostPointerCapture={(event) => {
                if (event.target === event.currentTarget) cancelPointer(event);
              }}
              className="relative aspect-[5/3] cursor-crosshair touch-none outline-none select-none"
            >
              {scale > 0 ? (
                <div className="absolute inset-0" aria-hidden="true">
                  <Stage
                    ref={stageRef}
                    width={size.width}
                    height={boardSize.height * scale}
                    scaleX={scale}
                    scaleY={scale}
                  >
                    <Layer listening={false}>
                      <Rect {...boardSize} fill={colors.card} />
                      <Rect x={48} y={48} width={544} height={288} fill={colors.muted} cornerRadius={16} />
                      <Text x={72} y={72} text="底图" fontSize={remSize} fill={colors.mutedForeground} />
                      {guideRows.map((y) => (
                        <Line key={y} points={[72, y, 568, y]} stroke={colors.border} strokeWidth={1} />
                      ))}
                    </Layer>
                    {/* 橡皮和笔迹在同一层合成，底图画在另外一层。 */}
                    <Layer ref={inkLayerRef} listening={false}>
                      {strokes.map((stroke) =>
                        // 单点用圆绘制，移动轨迹用带圆端点的线绘制。
                        stroke.points.length === 2 ? (
                          <Circle key={stroke.id} {...dotAttrs(stroke)} />
                        ) : (
                          <Line key={stroke.id} {...lineAttrs(stroke)} lineCap="round" lineJoin="round" />
                        )
                      )}
                      <Group ref={previewGroupRef}>
                        <Line ref={previewRef} lineCap="round" lineJoin="round" />
                        <Circle ref={previewDotRef} visible={false} />
                      </Group>
                    </Layer>
                  </Stage>
                </div>
              ) : null}
            </div>
          </div>
          <div className="text-muted-foreground space-y-1 text-sm tabular-nums">
            <p role="status">
              画笔 {penCount} 笔，橡皮 {strokes.length - penCount} 笔
              {` · 可撤销 ${history.undoCount} 步，可重做 ${history.redoCount} 步`}
            </p>
            <p id="drawing-history-shortcuts">
              聚焦画布后，按 <kbd>{shortcut.replaceShortcutLabel('meta+z')}</kbd> 撤销，按{' '}
              <kbd>{shortcut.replaceShortcutLabel('meta+shift+z')}</kbd> 重做。
            </p>
          </div>
        </section>

        <section className="min-w-0 space-y-4" aria-labelledby="free-drawing-settings-heading">
          <h2 id="free-drawing-settings-heading" className="font-medium">
            工具设置
          </h2>
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="konva-free-drawing-color">画笔颜色</Label>
            <Input
              id="konva-free-drawing-color"
              type="color"
              className="h-8 w-14 p-1"
              value={penColor}
              disabled={tool === 'eraser'}
              onChange={(event) => setPenColor(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span id="free-drawing-width" className="font-medium">
                {tool === 'pen' ? '画笔粗细' : '橡皮大小'}
              </span>
              <span className="text-muted-foreground tabular-nums">{toolWidths[tool]} px</span>
            </div>
            <Slider
              aria-labelledby="free-drawing-width"
              min={2}
              max={48}
              step={2}
              value={[toolWidths[tool]]}
              onValueChange={(value) => {
                const next = typeof value === 'number' ? value : value[0];
                if (next !== undefined) setToolWidths((current) => ({...current, [tool]: next}));
              }}
            />
          </div>
          <div className="text-muted-foreground space-y-2 text-sm leading-relaxed">
            <p>
              橡皮用 <code>destination-out</code> 擦除笔迹层，底图保持可见。
            </p>
            <p>撤销后继续绘制、擦除或清空，都会清除旧的重做记录。</p>
          </div>
        </section>
      </div>
    </div>
  );
}
