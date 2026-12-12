import {useRef, useState, type KeyboardEvent} from 'react';
import {Group, Layer, Rect, Stage, Text} from 'react-konva';
import {Button, Input, Label, Slider} from '@badnpm/ui';
import {useRemSize} from '@/hooks/use-rem-size';
import {useThemeColors} from '@/hooks/use-theme-colors';

type Point = {x: number; y: number};
type Size = {width: number; height: number};
type RectItem = Point & Size & {id: number; fill: string};

const stageSize = {width: 560, height: 320};
const palette = ['#6989b8', '#dfa36c', '#79b6a1'];
const initialItems: RectItem[] = [
  {id: 1, x: 56, y: 56, width: 152, height: 104, fill: palette[0]},
  {id: 2, x: 128, y: 100, width: 144, height: 112, fill: palette[1]},
  {id: 3, x: 192, y: 144, width: 132, height: 96, fill: palette[2]},
];
const dimensions = [
  {key: 'width', label: '宽度', max: 240},
  {key: 'height', label: '高度', max: 200},
] as const;
const arrowMoves = new Map([
  ['ArrowLeft', {x: -8, y: 0}],
  ['ArrowRight', {x: 8, y: 0}],
  ['ArrowUp', {x: 0, y: -8}],
  ['ArrowDown', {x: 0, y: 8}],
]);

function keepInStage(position: Point, size: Size): Point {
  return {
    x: Math.max(0, Math.min(stageSize.width - size.width, position.x)),
    y: Math.max(0, Math.min(stageSize.height - size.height, position.y)),
  };
}

export default function ObjectEditor() {
  const colors = useThemeColors();
  const remSize = useRemSize();
  const [items, setItems] = useState(initialItems);
  const [selectedId, setSelectedId] = useState<number | null>(initialItems[0].id);
  // ID 只在新增时分配，改变层级不会改变 React key 或当前选择。
  const nextId = useRef(initialItems.length + 1);
  const selected = items.find((item) => item.id === selectedId);

  const updateItem = (id: number, patch: Partial<Omit<RectItem, 'id'>>) => {
    setItems((current) =>
      current.map((item) => {
        if (item.id !== id) return item;
        const next = {...item, ...patch};
        return {...next, ...keepInStage(next, next)};
      })
    );
  };

  const addItem = () => {
    const id = nextId.current++;
    const offset = ((id - initialItems.length - 1) % 6) * 16;
    const item = {id, x: 48 + offset, y: 40 + offset, width: 120, height: 88, fill: palette[(id - 1) % palette.length]};
    setItems((current) => [...current, item]);
    setSelectedId(id);
  };

  const moveToEdge = (top: boolean) => {
    setItems((current) => {
      const item = current.find(({id}) => id === selectedId);
      if (!item) return current;
      const others = current.filter(({id}) => id !== selectedId);
      // 后绘制的节点位于上层，层级变化只更新文档数组的顺序。
      return top ? [...others, item] : [item, ...others];
    });
  };

  const deleteSelected = () => {
    setItems((current) => current.filter(({id}) => id !== selectedId));
    setSelectedId(null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Escape') {
      setSelectedId(null);
      return;
    }

    const move = arrowMoves.get(event.key);
    if (!selected || !move) return;

    event.preventDefault();
    updateItem(selected.id, {x: selected.x + move.x, y: selected.y + move.y});
  };

  return (
    <div className="@container space-y-5">
      <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
        从画布或对象列表选中矩形，再移动、编辑或调整层级。画布与属性面板使用同一份对象数据。
      </p>

      <div className="grid min-w-0 gap-6 @5xl:grid-cols-[minmax(0,1fr)_18rem]">
        <section className="min-w-0 space-y-3" aria-labelledby="object-editor-preview-heading">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="object-editor-preview-heading" className="font-medium">
              交互画布
            </h2>
            <Button size="sm" onClick={addItem}>
              新增矩形
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setItems(initialItems);
                setSelectedId(initialItems[0].id);
              }}
            >
              重置示例
            </Button>
          </div>

          <div
            role="region"
            aria-label="对象编辑画布"
            aria-describedby="object-editor-help"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            className="bg-muted focus-visible:ring-ring w-fit max-w-full overflow-auto rounded-xl border bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[1.5rem_1.5rem] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <Stage
              {...stageSize}
              onPointerDown={(event) => {
                if (event.target === event.currentTarget) setSelectedId(null);
              }}
            >
              <Layer>
                {items.map((item) => (
                  <Group
                    key={item.id}
                    id={`rect-${item.id}`}
                    x={item.x}
                    y={item.y}
                    draggable
                    dragBoundFunc={(position) => keepInStage(position, item)}
                    onPointerDown={() => setSelectedId(item.id)}
                    // 拖动中由 Konva 更新节点，松手后将位置写回对象数据。
                    onDragEnd={({currentTarget}) => updateItem(item.id, currentTarget.position())}
                  >
                    <Rect
                      width={item.width}
                      height={item.height}
                      fill={item.fill}
                      cornerRadius={6}
                      stroke={colors.foreground}
                      strokeEnabled={item.id === selectedId}
                      strokeWidth={2}
                      dash={[6, 4]}
                    />
                    <Text
                      text={String(item.id)}
                      width={item.width}
                      height={item.height}
                      align="center"
                      verticalAlign="middle"
                      fontSize={remSize}
                      fill={colors.foreground}
                      stroke={colors.background}
                      strokeWidth={3}
                      fillAfterStrokeEnabled
                      listening={false}
                    />
                  </Group>
                ))}
              </Layer>
            </Stage>
          </div>
          <p id="object-editor-help" className="text-muted-foreground text-sm leading-relaxed">
            点击空白处或按 Esc 取消选择。聚焦画布后可用方向键移动选中的矩形，窄屏可横向滚动画布。
          </p>
        </section>

        <aside className="min-w-0 space-y-5" aria-label="对象列表与属性">
          <section className="space-y-3" aria-labelledby="object-editor-stack-heading">
            <h2 id="object-editor-stack-heading" className="font-medium">
              对象层级
            </h2>
            {items.length > 0 ? (
              <ol className="max-h-48 space-y-1 overflow-y-auto" aria-label="从最上层到最下层">
                {items.toReversed().map((item) => (
                  <li key={item.id}>
                    <Button
                      variant={item.id === selectedId ? 'secondary' : 'ghost'}
                      size="sm"
                      className="w-full justify-start"
                      aria-pressed={item.id === selectedId}
                      onClick={() => setSelectedId(item.id)}
                    >
                      <span
                        className="size-3 rounded-sm border"
                        style={{backgroundColor: item.fill}}
                        aria-hidden="true"
                      />
                      矩形 {item.id}
                    </Button>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-muted-foreground text-sm">画布为空，可以新增矩形。</p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={!selected || items.at(-1) === selected}
                onClick={() => moveToEdge(true)}
              >
                置顶
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={!selected || items[0] === selected}
                onClick={() => moveToEdge(false)}
              >
                置底
              </Button>
              <Button variant="outline" size="sm" disabled={!selected} onClick={deleteSelected}>
                删除
              </Button>
            </div>
          </section>

          <section className="space-y-3" aria-labelledby="object-editor-properties-heading">
            <h2 id="object-editor-properties-heading" className="font-medium">
              {selected ? `矩形 ${selected.id} 的属性` : '对象属性'}
            </h2>
            {selected ? (
              <>
                <p className="text-muted-foreground text-sm tabular-nums" role="status">
                  左上角 ({Math.round(selected.x)}, {Math.round(selected.y)}) px
                </p>
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="konva-object-fill">填充色</Label>
                  <Input
                    id="konva-object-fill"
                    type="color"
                    className="h-8 w-14 p-1"
                    value={selected.fill}
                    onChange={(event) => updateItem(selected.id, {fill: event.target.value})}
                  />
                </div>
                {dimensions.map(({key, label, max}) => (
                  <div key={key} className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span id={`konva-object-${key}`} className="font-medium">
                        {label}
                      </span>
                      <span className="text-muted-foreground tabular-nums">{selected[key]} px</span>
                    </div>
                    <Slider
                      aria-labelledby={`konva-object-${key}`}
                      min={44}
                      max={max}
                      step={4}
                      value={[selected[key]]}
                      onValueChange={(value) => {
                        const next = typeof value === 'number' ? value : value[0];
                        if (next !== undefined) updateItem(selected.id, {[key]: next});
                      }}
                    />
                  </div>
                ))}
              </>
            ) : (
              <p className="text-muted-foreground text-sm">选中矩形后可编辑尺寸和填充色。</p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
