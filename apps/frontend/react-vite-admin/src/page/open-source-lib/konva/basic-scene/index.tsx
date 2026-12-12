import {useState, type KeyboardEvent} from 'react';
import {Circle, Group, Layer, Rect, Stage, Text} from 'react-konva';
import {Button, Switch} from '@badnpm/ui';
import {useRemSize} from '@/hooks/use-rem-size';
import {useThemeColors} from '@/hooks/use-theme-colors';

// 固定逻辑画布，窄屏通过容器滚动查看；响应式画布由后续示例单独讲解。
const stageSize = {width: 640, height: 360};
// 仅用于卡片Rect的尺寸与拖动边界，不设置Group或Layer的宽高。
const groupSize = {width: 240, height: 144};
const initialPosition = {x: 80, y: 120};

/**
 * react-konva根据JSX创建和管理Konva节点，无需手动new或销毁Stage。
 * 本例用两个Layer分别承载背景与图形；Group只负责组织图形节点。
 */
export default function BasicScene() {
  // Canvas文字API接收像素值，将rem转为像素以跟随应用字号缩放。
  const remSize = useRemSize();
  // Canvas不能直接解析var(--...)；传入主题变量的实际颜色，变化时更新原节点属性。
  const colors = useThemeColors();
  const [position, setPosition] = useState(initialPosition);
  const [layerVisible, setLayerVisible] = useState(true);

  // 为拖动提供键盘替代操作，只在画布聚焦且图形层可见时处理方向键。
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, {x: number; y: number}> = {
      ArrowLeft: {x: -10, y: 0},
      ArrowRight: {x: 10, y: 0},
      ArrowUp: {x: 0, y: -10},
      ArrowDown: {x: 0, y: 10},
    };
    const move = moves[event.key];
    if (!move || !layerVisible) return;
    event.preventDefault();
    setPosition((current) => ({
      x: Math.max(0, Math.min(stageSize.width - groupSize.width, current.x + move.x)),
      y: Math.max(0, Math.min(stageSize.height - groupSize.height, current.y + move.y)),
    }));
  };

  return (
    <div className="@container space-y-6">
      <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
        Stage 容纳图层，Layer 承载绘制内容，Group 将多个节点组织成一个整体。拖动下面的分组，观察子节点如何一起移动。
      </p>

      <div className="grid min-w-0 gap-6 @5xl:grid-cols-[minmax(0,1fr)_18rem]">
        <section className="min-w-0 space-y-3" aria-labelledby="scene-preview-heading">
          <div className="flex flex-wrap items-center gap-4">
            <h2 id="scene-preview-heading" className="font-medium">
              交互画布
            </h2>
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={layerVisible} onCheckedChange={setLayerVisible} />
                显示图形层
              </label>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setPosition(initialPosition);
                  setLayerVisible(true);
                }}
              >
                重置示例
              </Button>
            </div>
          </div>

          <div
            role="region"
            aria-label="场景树与分组交互画布"
            aria-describedby="scene-preview-help"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            className="bg-muted focus-visible:ring-ring w-fit max-w-full overflow-auto rounded-xl border focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            {/* Stage是场景根节点，width/height定义画布的逻辑显示尺寸。 */}
            <Stage width={stageSize.width} height={stageSize.height}>
              {/*
                Konva特性：每个Layer的绘图Canvas尺寸由Stage统一管理，加入Stage和Stage尺寸变化时自动同步。
                Layer的width/height不能单独设置，子节点也不会撑大它；本例两层都是640×360，按声明顺序叠放。
              */}
              {/* 背景使用独立Layer，且不参与命中检测，避免拦截图形层的交互。 */}
              <Layer listening={false}>
                {/* Rect不会决定Layer的尺寸；这里显式采用Stage尺寸，只是为了将背景色铺满画布。 */}
                <Rect {...stageSize} fill={colors.muted} />
                <Text x={24} y={24} text="背景层 · 保持不动" fontSize={remSize * 0.875} fill={colors.mutedForeground} />
              </Layer>
              {/* visible作用于整层；隐藏这层时，背景层与节点数据保持不变。 */}
              <Layer visible={layerVisible}>
                {/* Group不创建独立Canvas；只给父组设置draggable，子节点会整体移动。 */}
                <Group
                  x={position.x}
                  y={position.y}
                  draggable
                  // 仅用于防止演示内容被拖出画布；此例的父节点没有其他变换。
                  dragBoundFunc={(next) => ({
                    x: Math.max(0, Math.min(stageSize.width - groupSize.width, next.x)),
                    y: Math.max(0, Math.min(stageSize.height - groupSize.height, next.y)),
                  })}
                  // 拖动时Konva直接更新节点，结束后回写React状态以同步位置和重置行为。
                  onDragEnd={(event) => setPosition(event.currentTarget.position())}
                >
                  {/* 以下x/y均相对Group，移动父组不需要修改各个子节点的坐标。 */}
                  <Rect {...groupSize} fill={colors.card} stroke={colors.border} strokeWidth={1} cornerRadius={12} />
                  <Circle x={44} y={44} radius={20} fill={colors.primary} />
                  <Text x={80} y={32} width={144} text="同一分组" fontSize={remSize} fill={colors.cardForeground} />
                  <Text
                    x={24}
                    y={100}
                    width={216}
                    text="拖动任意图形"
                    fontSize={remSize * 0.875}
                    fill={colors.mutedForeground}
                  />
                </Group>
              </Layer>
            </Stage>
          </div>
          <p id="scene-preview-help" className="text-muted-foreground text-sm leading-relaxed">
            拖动卡片、圆或文字，都只会移动它们的父组。也可聚焦画布后使用方向键移动；窄屏下可横向滚动画布。
          </p>
          <p role="status" className="text-sm tabular-nums">
            {layerVisible
              ? `分组位置：x = ${Math.round(position.x)}，y = ${Math.round(position.y)}`
              : '图形层已隐藏，背景层仍然显示。'}
            {layerVisible && <span className="text-muted-foreground">（拖动结束后更新）</span>}
          </p>
        </section>

        <aside className="min-w-0 space-y-5" aria-label="场景结构说明">
          <section className="space-y-3" aria-labelledby="scene-tree-heading">
            <h2 id="scene-tree-heading" className="font-medium">
              当前场景树
            </h2>
            <pre className="bg-muted overflow-x-auto rounded-lg p-4 text-xs leading-7">
              <code>{`Stage
├─ Layer（背景层）
│  ├─ Rect（底色）
│  └─ Text（背景说明）
└─ Layer（图形层${layerVisible ? '' : '，已隐藏'}）
   └─ Group（可拖动）
      ├─ Rect（卡片）
      ├─ Circle（圆）
      ├─ Text（标题）
      └─ Text（提示）`}</code>
            </pre>
          </section>
          <dl className="space-y-4 text-sm leading-relaxed">
            <div>
              <dt className="font-medium">Stage：场景入口</dt>
              <dd className="text-muted-foreground mt-1">定义这块画布的显示尺寸，图层都放在它里面。</dd>
            </div>
            <div>
              <dt className="font-medium">Layer：独立图层</dt>
              <dd className="text-muted-foreground mt-1">
                关闭“显示图形层”，这一层的所有子节点一起隐藏，背景层不受影响。
              </dd>
            </div>
            <div>
              <dt className="font-medium">Group：逻辑分组</dt>
              <dd className="text-muted-foreground mt-1">
                不单独创建 Canvas。移动父组时，子节点整体移动，它们在组内的位置保持不变。
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
