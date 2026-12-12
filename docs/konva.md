# Konva 与 react-konva 知识点与实践指南

## 阅读范围与版本约定

本文以 **Konva 10.14.0、react-konva 19.3.2、React／React DOM 19.3.1** 为基线，版本核对日期为 **2026-12-12**。说明和代码以这一组合的公开API及类型声明为准，不混用早期版本或主分支尚未发布的特性。

| 项目 | 文档基线 |
| --- | --- |
| 绘图库 | Konva **10.14.0** |
| React渲染绑定 | react-konva **19.3.2** |
| React运行时 | React **19.3.1**、React DOM **19.3.1** |
| 类型与构建示例 | TypeScript **6.0.3**、Vite **8.0.1**、`@types/react`／`@types/react-dom` **19.3.0** |
| 许可证 | Konva与react-konva均为MIT |
| React兼容边界 | react-konva 19.3.2要求React与React DOM `^19.3.0`；React 19.2项目应使用官方建议的`~19.2.7`版本线，而不是`^19.2.7` |

版本依据：[Konva 10.14.0发布说明](https://github.com/konvajs/konva/releases/tag/10.14.0)、[对应包声明](https://github.com/konvajs/konva/blob/10.14.0/package.json)、[react-konva 19.3.2包声明](https://github.com/konvajs/react-konva/blob/v19.3.2/package.json)、[React版本升级说明](https://github.com/konvajs/react-konva/releases/tag/v19.3.0)。这些版本表示文档的固定基线，未来最新版本变化时不自动改变本文的API语义。

本文按“概念与职责 → 常用API → 代码示例 → 使用边界”的方式组织，面向已掌握React与TypeScript、准备在真实项目中使用Konva的读者。Konva负责Canvas场景、绘制与交互；react-konva让你通过React组件声明这些节点。两者的知识需要一起学习。

代码分为独立组件和局部片段。标有“完整示例文件”的代码可以独立保存；跨文件依赖会在对应章节注明。示例路径仅用于说明导入关系，无需创建整套目录。图片示例需要准备自己的资源。

建议按“场景树 → 图形属性 → React状态 → 事件与坐标 → 缩放、图片、选择变换 → 绘制与历史 → 保存及工程实践”阅读。先掌握单项能力，再阅读综合手绘板。业务需求另见[图文题答题专题目录](./图文题答题/README.md)。

### 内容导航

- [场景树与工作原理](#场景树与工作原理)
- [图形与常用属性](#图形与常用属性)
- [react-konva的组件与状态](#react-konva的组件与状态)
- [事件、命中检测与只读](#事件命中检测与只读)
- [坐标、尺寸与响应式](#坐标尺寸与响应式)
- [缩放与平移](#缩放与平移)
- [图片、文本与资源加载](#图片文本与资源加载)
- [选择、拖动与Transformer](#选择拖动与transformer)
- [对象增删、属性编辑与层级](#对象增删属性编辑与层级)
- [自由绘制与撤销重做](#自由绘制与撤销重做)
- [完整手绘板：画笔、橡皮与历史](#完整手绘板画笔橡皮与历史)
- [保存、恢复与图像导出](#保存恢复与图像导出)
- [裁剪、合成、滤镜与自定义图形](#裁剪合成滤镜与自定义图形)
- [动画与生命周期](#动画与生命周期)
- [React工程接入与组件封装](#react工程接入与组件封装)
- [性能与内存](#性能与内存)
- [测试、排错与学习路线](#测试排错与学习路线)
- [官方资料与API覆盖索引](#官方资料与api覆盖索引)

## 场景树与工作原理

### Stage、Layer、Group和Shape

```text
Stage：绑定页面容器，定义可见画布大小
├── Layer：具有独立绘图缓冲的图层
│   └── Group：共享位置、缩放、旋转及裁剪的节点组
│       ├── Rect
│       ├── Text
│       └── Image
└── Layer
    └── Line
```

| 概念 | 职责 | 选用原则 |
| --- | --- | --- |
| Stage | 场景根与输入入口，`width/height`定义视口 | 通常一块可见画布使用一个Stage |
| Layer | 独立绘制一组内容，通常同时维护显示与命中检测缓冲 | 按重绘、合成与交互边界分层，不按每个对象分层 |
| Group | 将子节点组成整体，统一变换、裁剪 | 分组本身不自动提供独立Canvas |
| Shape | 实际绘制的图形节点 | 图形是Canvas场景对象，不是HTML元素 |

绘制缓冲负责显示，命中检测负责判断输入落在哪个节点。无需交互的内容可关闭`listening`减少检测成本。Layer是合成边界：在一个透明Layer内使用擦除模式，并不会擦除另一Layer中的背景。

### React描述节点，Konva执行绘图

```text
业务数据／React state
  → JSX节点与属性
  → react-konva创建或更新Konva节点
  → Konva调度Canvas绘制及事件命中
```

React处理组件状态，Konva处理像素绘制。保存业务数据后可以重新生成节点树；不需要将每一个Canvas像素存入React state。

原生Konva的命令式形式如下，作为局部对照，不与同一个React Stage重复执行：

```ts
import Konva from 'konva';

const stage = new Konva.Stage({container: 'canvas-container', width: 800, height: 480});
const layer = new Konva.Layer();
stage.add(layer);
layer.add(new Konva.Rect({x: 20, y: 20, width: 100, height: 80, fill: 'blue'}));
// 所属页面销毁时调用stage.destroy()。
```

### 用节点组合表达一个场景

适用场景：理解图形属性、绘制顺序、Group的整体移动，以及拖动后将位置写回React状态。图形显示尺寸与Group局部坐标可结合下一节一起阅读。

**完整示例文件：`src/examples/basic-canvas.tsx`**

<!-- example: basic-canvas.tsx -->
```tsx
import {useState} from 'react';
import {Arrow, Circle, Group, Layer, Line, Rect, Stage, Text} from 'react-konva';

/** 图形、分组、文字以及拖动后的状态回写。 */
export const BasicCanvas = () => {
  const [position, setPosition] = useState({x: 60, y: 80});
  return (
    <Stage width={800} height={480}>
      <Layer>
        <Rect width={800} height={480} fill="#f8fafc" listening={false} />
        <Text x={24} y={24} text="拖动蓝色卡片" fontSize={20} fill="#0f172a" />
        <Group
          x={position.x}
          y={position.y}
          draggable
          onDragEnd={(event) => setPosition({x: event.target.x(), y: event.target.y()})}
        >
          <Rect width={180} height={100} cornerRadius={12} fill="#2563eb" />
          <Text x={16} y={32} text="Group 内的文字" fontSize={18} fill="white" listening={false} />
        </Group>
        <Circle x={360} y={130} radius={42} fill="#f59e0b" stroke="#92400e" strokeWidth={2} />
        <Line points={[300, 260, 400, 220, 480, 280]} stroke="#16a34a" strokeWidth={4} />
        <Arrow points={[540, 100, 700, 180]} stroke="#7c3aed" fill="#7c3aed" strokeWidth={3} />
      </Layer>
    </Stage>
  );
};
```

这个示例没有手动调用`new Konva.Stage()`。react-konva会创建节点、绑定事件并处理React子树的挂载／卸载。

参考：[Konva概述](https://konvajs.org/docs/overview.html)。

## 图形与常用属性

### 图形类型速查

| 节点 | 典型用途 | 重点属性 |
| --- | --- | --- |
| Rect | 矩形、卡片、背景 | `width`、`height`、`cornerRadius` |
| Circle／Ellipse | 圆、椭圆、标记 | `radius`或`radiusX/radiusY` |
| Line | 折线、自由笔迹、闭合多边形 | `points`、`closed`、`tension` |
| Arrow | 带箭头的连接线 | `points`、`pointerLength`、`pointerWidth` |
| Path | 已有SVG路径数据 | `data`，不是完整SVG文档字符串 |
| Text | Canvas文字、换行和对齐 | `text`、`fontSize`、`width`、`align`、`wrap` |
| TextPath | 沿路径排布文字 | `text`、`data` |
| Image | 位图或可绘制图像源 | `image`、`width/height`、`crop` |
| Label／Tag | 带背景指示的标签 | 组合Text与Tag |
| Arc／Wedge／Ring | 圆弧、扇形、圆环 | 角度与半径属性 |
| Star／RegularPolygon | 星形、规则多边形 | 顶点数和半径 |
| Shape | 自定义绘制 | `sceneFunc`，必要时配置命中区域 |
| Transformer | 选择后的缩放和旋转控制器 | `nodes`、`boundBoxFunc`、`enabledAnchors` |

### 通用属性与坐标含义

| 属性 | 含义与注意点 |
| --- | --- |
| `x/y` | 相对父节点的局部坐标，不一定是浏览器屏幕坐标 |
| `width/height` | 图形本身的尺寸，通常不包含scale后的显示结果 |
| `scaleX/scaleY` | 显示缩放，不自动改写width/height |
| `rotation` | 旋转角度，单位为度 |
| `offsetX/offsetY` | 改变变换原点；不同于移动图形位置 |
| `fill/stroke/strokeWidth` | 填充、边框、逻辑线宽；折线填充通常需配合closed |
| `lineCap/lineJoin` | 笔画端点、连接处样式 |
| `opacity/visible` | 透明度及是否参与显示；隐藏不是销毁 |
| `draggable` | 允许拖动，还需要决定拖动后如何保存状态 |
| `listening` | 是否参与命中检测，不是业务权限控制 |
| `id/name` | 节点查询标识，不等于React的key |
| `globalCompositeOperation` | Canvas合成方式，影响绘制结果 |

Rect的`x/y`通常是左上位置；Circle的`x/y`是圆心。不要对所有形状使用同一种“左上角”假设。

旋转矩形时如需以中心为原点，可设置`offsetX={width/2}`、`offsetY={height/2}`，此时`x/y`表示该变换原点的位置。要保持原视觉位置，应同时考虑位置补偿。

### 层次、查询与边界

同一父节点内，后面的子节点通常覆盖前面的。React中通过数组或JSX顺序调整层次；`zIndex()`只在兄弟节点之间生效，不是CSS全局层级。

常用节点方法：

| 方法 | 作用 |
| --- | --- |
| `getStage()`／`getLayer()` | 找到所属Stage／Layer，节点尚未挂载时可能为空 |
| `findOne('#id')`／`find('.name')` | 查询节点；数据驱动应用优先保留明确ref |
| `getClientRect()` | 获取包含变换等影响的包围盒，不能简单当作业务width |
| `getAbsoluteTransform()` | 获取完整变换矩阵，用于跨层坐标转换 |
| `batchDraw()` | 请求合并重绘，不代表数据库保存 |
| `remove()` | 从父节点移除，保留对象以便复用 |
| `destroy()` | 销毁不用的节点及其子树 |

参考：[图形API入口](https://konvajs.org/api/Konva.html)。

<a id="react-konva"></a>

## react-konva的组件与状态

### JSX映射与组件边界

`<Stage>`、`<Layer>`、`<Rect>`等由react-konva创建对应Konva实例。Stage内部使用Konva节点；按钮、工具栏、文件输入、错误提示等普通DOM放在外层。复杂DOM覆盖可单独设计覆盖层，不把`<input>`直接作为Layer子节点。

组件列表使用稳定的业务ID作为`key`。删除、恢复和重排时，数组下标不适合代表对象身份。`key`只用于React协调，若需查询Konva节点，还应另设`id`或保存ref。

### state与ref的分工

| 数据 | 适合的载体 | 变化时机 |
| --- | --- | --- |
| 已完成图形、选中对象、工具、只读状态 | React state／应用数据模型 | 用户操作及业务状态变化 |
| 正在采样的点集、pointerId、帧任务ID | ref | 高频输入过程 |
| Stage、Layer、当前预览Line | 节点ref | 挂载后访问实例方法 |
| 保存文档 | 可序列化业务对象 | 以应用保存规则为准 |

ref变化不会自动重绘；必须更新节点属性或提交React渲染状态。state变化也不等于业务保存成功，这两个阶段分别处理。

集合更新使用函数式形式：

```tsx
setShapes((current) => [...current, newShape]);
```

`newShape`应在更新函数之外形成；不要在更新函数内部产生随机ID、网络请求或修改共享数组，因为更新函数应是纯函数。

### 节点ref与事件类型

```tsx
import type Konva from 'konva';
import type {KonvaEventObject} from 'konva/lib/Node';
import {useRef} from 'react';

// 局部片段，放在组件中。
const stageRef = useRef<Konva.Stage | null>(null);
const handlePointerDown = (event: KonvaEventObject<PointerEvent>) => {
  console.log(event.evt.pointerType, event.target.getStage());
};
```

ref保存Konva实例而不是HTMLCanvasElement。`event.evt`是原生浏览器事件；`event.target`是命中的Konva节点；在节点尚未就绪时应处理null。

### 两种严格模式

React的`StrictMode`检查组件副作用及生命周期；react-konva的属性严格模式决定是否在更新时把所有传入属性重新写回节点。二者不同。

默认的react-konva更新只应用变化的props。命令式拖动后，如果未把位置写回state，旧值可能暂时没有覆盖它；不能因此认为数据已经保存。

局部启用属性严格模式的片段：

```tsx
<Rect x={position.x} y={position.y} width={120} height={80} fill="blue" draggable _useStrictMode />
```

此时必须在拖动结束时回写位置，否则下一次更新可能回到旧坐标。高频预览采用ref修改节点时，要避免又由旧props或全局属性严格模式覆盖同一组属性。本文手绘板使用默认非全局属性严格模式；React的StrictMode可以保留。

参考：[ref与实例](https://konvajs.org/docs/react/Access_Konva_Nodes.html)、[对应版本的react-konva说明](https://github.com/konvajs/react-konva/tree/v19.3.2)。

## 事件、命中检测与只读

### 输入事件与传播

react-konva的事件属性使用`onPointerDown`、`onDragEnd`等命名方式。鼠标、触摸与Pointer是不同接口，不应为同一次输入同时重复注册两套会执行同一业务的采样处理器。

| 事件 | 用途 |
| --- | --- |
| `onPointerDown/Move/Up` | 统一接入鼠标、触摸、笔的主要过程 |
| `onPointerCancel` | 输入被浏览器取消，例如手势接管 |
| `onLostPointerCapture` | 捕获丢失时清理当前输入 |
| `onClick/onTap` | 点击／轻触；移动端不必假定只有鼠标click |
| `onDragStart/Move/End` | 对象拖动过程与最终提交 |
| `onWheel` | 滚轮与触控板缩放策略 |
| `onTransform/End` | Transformer变化与最终数据归一化 |

子节点事件可以冒泡到父组和Stage。处理空白点击时可判断`event.target === event.target.getStage()`；若背景矩形参与命中，点击背景的target是矩形而不是Stage。

阻止Konva节点冒泡使用`event.cancelBubble = true`；阻止浏览器默认行为使用`event.evt.preventDefault()`。它们解决的问题不同。

### 命中检测和只读

`listening={false}`关闭节点命中检测，适合静态图片和由Stage统一处理输入的笔迹。它不会自动关闭Stage的输入处理器，因此只读状态必须在创建／编辑数据的入口再次判断。

只读画布仍可允许缩放、滚动、导出等阅读行为。可写权限应控制画笔、拖动、变换、清空和导入等所有文档修改入口，而不仅是一个画笔按钮；服务端权限另由业务系统保证。

### 点击选择与空白取消

下面是独立组件。点击矩形保存它的业务ID，点击空白清除选择。选中状态由数据决定，边框只是状态的可视化。

```tsx
import {useState} from 'react';
import {Layer, Rect, Stage} from 'react-konva';

export const SelectionCanvas = () => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return (
    <Stage width={600} height={320} onPointerDown={(event) => {
      if (event.target === event.target.getStage()) setSelectedId(null);
    }}>
      <Layer>
        <Rect x={40} y={40} width={140} height={80} fill="#60a5fa"
          stroke={selectedId === 'card' ? '#1d4ed8' : undefined}
          strokeWidth={3}
          onPointerDown={(event) => {
            event.cancelBubble = true;
            setSelectedId('card');
          }}
        />
      </Layer>
    </Stage>
  );
};
```

这里阻止冒泡便于后续增加父组交互；即使不阻止，Stage中的空白判断也不会把矩形误判为空白。需要右键菜单时先处理原生`contextmenu`默认行为，再保存菜单位置与目标ID。

### Pointer捕获及取消

跟踪一个活动`pointerId`，避免第二根手指接入同一条线。需要在画布外接到结束事件时，可以对原生事件目标调用Pointer捕获，完成后释放。清理捕获、帧任务和临时数据需要能重复执行。

绘图区域可使用`touch-action: none`，由应用接管手势；不要因此禁用整个页面的正常滚动。取消事件究竟提交当前笔画还是放弃，应明确策略。本文完整手绘示例采用“正常抬起提交，取消／失焦放弃尚未完成的一笔”，不是网络恢复的业务承诺。

参考：[React事件](https://konvajs.org/docs/react/Events.html)、[Pointer输入](https://konvajs.org/docs/events/Pointer_Events.html)、[Stage事件](https://konvajs.org/docs/events/Stage_Events.html)。

## 坐标、尺寸与响应式

### 三类坐标不能混用

| 坐标 | 含义 |
| --- | --- |
| 浏览器坐标 | 原生事件的clientX/clientY，相对浏览器视口 |
| Stage指针坐标 | `getPointerPosition()`得到的画布内位置，未自动逆转内容变换 |
| 文档逻辑坐标 | 内容自身的位置，不因屏幕缩放或DPR而改变 |

只有统一缩放和平移时，`逻辑点 =（视口点 - offset）/ scale`。复杂嵌套、旋转和不同父节点应使用变换矩阵，不只除以一个比例。

内容Group内可调用`group.getRelativePointerPosition()`；或复制其绝对变换矩阵，求逆后转换Stage指针。不要直接把`clientX/clientY`保存成业务笔迹。

缩放改变显示变换，不反复改写全部点集。设备像素比影响Canvas实际缓冲大小，不应再乘进持久化坐标。

### 在变换后的Group中准确落点

适用场景：图片标注、缩放后的白板、带旋转的分组。下面Group同时平移和缩放，点击后仍能把圆心放到指针处。

```tsx
import type Konva from 'konva';
import {useRef, useState} from 'react';
import {Circle, Group, Layer, Stage} from 'react-konva';

type Mark = {id: string; x: number; y: number};

export const RelativePointCanvas = () => {
  const groupRef = useRef<Konva.Group | null>(null);
  const [marks, setMarks] = useState<Mark[]>([]);
  return (
    <Stage width={600} height={360} onPointerDown={() => {
      const point = groupRef.current?.getRelativePointerPosition();
      if (!point) return;
      const mark = {id: crypto.randomUUID(), x: point.x, y: point.y};
      setMarks((current) => [...current, mark]);
    }}>
      <Layer>
        <Group ref={groupRef} x={80} y={40} scaleX={1.5} scaleY={1.5}>
          {marks.map((mark) => (
            <Circle key={mark.id} x={mark.x} y={mark.y} radius={6} fill="#ef4444" />
          ))}
        </Group>
      </Layer>
    </Stage>
  );
};
```

例如Stage内的点为`(230, 190)`，对应Group内的逻辑点为`(100, 100)`。保存的是后者，修改Group缩放不需要重写marks。

底层等价写法如下。复制矩阵再求逆，避免修改节点本身的变换；`group`为目标内容Group，`stage`为其所属Stage。

```ts
const pointer = stage.getPointerPosition();
if (pointer) {
  const local = group.getAbsoluteTransform().copy().invert().point(pointer);
  console.log(local);
}
```

参考：[相对指针坐标](https://konvajs.org/docs/sandbox/Relative_Pointer_Position.html)。

### 完整的容器尺寸Hook

下面两个文件放在同一目录。Hook以容器内容区为准，容器应具有明确高度，并避免因内部画布尺寸反过来撑开测量容器。

**完整示例文件：`src/examples/use-element-size.ts`**

<!-- example: use-element-size.ts -->
```ts
import {useLayoutEffect, useRef, useState} from 'react';

/** 读取无内边距容器的内容尺寸，并释放观察器。 */
export const useElementSize = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({width: 0, height: 0});
  useLayoutEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const width = Math.max(0, Math.floor(entry.contentRect.width));
      const height = Math.max(0, Math.floor(entry.contentRect.height));
      setSize((previous) => previous.width === width && previous.height === height
        ? previous : {width, height});
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return {containerRef, ...size};
};
```

**完整示例文件：`src/examples/responsive-canvas.tsx`**

<!-- example: responsive-canvas.tsx -->
```tsx
import {Group, Layer, Rect, Stage, Text} from 'react-konva';
import {useElementSize} from './use-element-size';

const DOCUMENT_WIDTH = 1000;
const DOCUMENT_HEIGHT = 600;

export const ResponsiveCanvas = () => {
  const {containerRef, width, height} = useElementSize();
  const scale = Math.min(width / DOCUMENT_WIDTH, height / DOCUMENT_HEIGHT);
  return (
    <div ref={containerRef} style={{width: '100%', height: 420, background: '#e2e8f0'}}>
      {width > 0 && height > 0 && (
        <Stage width={width} height={height}>
          <Layer>
            <Group
              x={(width - DOCUMENT_WIDTH * scale) / 2}
              y={(height - DOCUMENT_HEIGHT * scale) / 2}
              scaleX={scale}
              scaleY={scale}
            >
              <Rect width={DOCUMENT_WIDTH} height={DOCUMENT_HEIGHT} fill="white" />
              <Text x={60} y={60} text="逻辑尺寸始终为 1000 × 600" fontSize={30} />
              <Rect x={100} y={180} width={300} height={180} fill="#93c5fd" />
            </Group>
          </Layer>
        </Stage>
      )}
    </div>
  );
};
```

该例固定逻辑文档为1000×600，容器变窄时整体等比缩放并居中，图形位置不改变。Stage保持视口大小，Group负责内容变换。示例仅适配显示；若加入输入，应转换到该Group的逻辑坐标。

参考：[相对指针位置](https://konvajs.org/docs/sandbox/Relative_Pointer_Position.html)。

## 缩放与平移

### 让指针下的逻辑点保持不动

```text
logical = (pointer - oldOffset) / oldScale
newOffset = pointer - logical * newScale
```

滚轮缩放、按钮缩放和容器适配都是视口变换。需要区分“适配比例”和“用户缩放”，避免每次窗口变化把用户视口意外重置。

下例展示滚轮围绕指针缩放和Stage拖动平移。触控板的ctrlKey行为也纳入方向处理；双指捏合需另行组织多个触点，本例不把它作为已实现功能。

**完整示例文件：`src/examples/zoom-canvas.tsx`**

<!-- example: zoom-canvas.tsx -->
```tsx
import {useState} from 'react';
import {Circle, Layer, Rect, Stage, Text} from 'react-konva';

/** 滚轮围绕指针缩放，拖动空白画布平移。 */
export const ZoomCanvas = () => {
  const [view, setView] = useState({x: 0, y: 0, scale: 1});
  return (
    <Stage
      width={800}
      height={480}
      x={view.x}
      y={view.y}
      scaleX={view.scale}
      scaleY={view.scale}
      draggable
      onDragEnd={(event) => {
        const stage = event.target.getStage();
        if (stage && event.target === stage) {
          setView((previous) => ({...previous, x: stage.x(), y: stage.y()}));
        }
      }}
      onWheel={(event) => {
        event.evt.preventDefault();
        const stage = event.target.getStage();
        const pointer = stage?.getPointerPosition();
        if (!stage || !pointer) return;
        const oldScale = stage.scaleX();
        const logical = {
          x: (pointer.x - stage.x()) / oldScale,
          y: (pointer.y - stage.y()) / oldScale,
        };
        const direction = event.evt.deltaY < 0 ? 1 : -1;
        const corrected = event.evt.ctrlKey ? -direction : direction;
        const scale = Math.min(4, Math.max(0.25, oldScale * (corrected > 0 ? 1.1 : 1 / 1.1)));
        setView({x: pointer.x - logical.x * scale, y: pointer.y - logical.y * scale, scale});
      }}
    >
      <Layer listening={false}>
        <Rect width={1000} height={700} fill="#f1f5f9" />
        <Text x={40} y={40} text="滚轮缩放，拖动平移" fontSize={24} />
        <Circle x={300} y={220} radius={70} fill="#38bdf8" />
      </Layer>
    </Stage>
  );
};
```

图形Layer不参与命中，Stage作为平移输入入口。若又允许内部对象拖动，需要区分拖对象与拖画布，并在手绘模式中关闭Stage拖动，否则一次移动会同时移动视口和画线。

参考：[官方缩放示例](https://konvajs.org/docs/sandbox/Zooming_Relative_To_Pointer.html)。

## 图片、文本与资源加载

### 图片加载、CORS与过期回调

`Konva.Image`需要已加载的图像对象，不会把`image="/sample.png"`当作可直接使用的图片。下面Hook独立处理加载和失败，并在URL切换后忽略旧回调。

**完整示例文件：`src/examples/use-loaded-image.ts`**

<!-- example: use-loaded-image.ts -->
```ts
import {useEffect, useState} from 'react';

type ImageState =
  | {src: string; status: 'loading'; image: null}
  | {src: string; status: 'loaded'; image: HTMLImageElement}
  | {src: string; status: 'failed'; image: null};

/** 处理切换资源后的旧回调，状态始终归属于对应的src。 */
export const useLoadedImage = (src: string): ImageState => {
  const [state, setState] = useState<ImageState>({src, status: 'loading', image: null});
  useEffect(() => {
    let disposed = false;
    const image = new window.Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      if (!disposed) setState({src, status: 'loaded', image});
    };
    image.onerror = () => {
      if (!disposed) setState({src, status: 'failed', image: null});
    };
    image.src = src;
    return () => {
      disposed = true;
      image.onload = null;
      image.onerror = null;
    };
  }, [src]);
  return state.src === src ? state : {src, status: 'loading', image: null};
};
```

**完整示例文件：`src/examples/image-canvas.tsx`**

<!-- example: image-canvas.tsx -->
```tsx
import {Image as KonvaImage, Layer, Rect, Stage} from 'react-konva';
import {useLoadedImage} from './use-loaded-image';

/** 准备public/sample.png，或通过src传入具备CORS许可的资源。 */
export const ImageCanvas = ({src = '/sample.png'}: {src?: string}) => {
  const state = useLoadedImage(src);
  if (state.status === 'loading') return <p>图片加载中</p>;
  if (state.status === 'failed') return <p role="alert">图片加载失败，请检查路径与CORS配置。</p>;
  const image = state.image;
  const scale = Math.min(800 / image.naturalWidth, 480 / image.naturalHeight);
  return (
    <Stage width={800} height={480}>
      <Layer listening={false}>
        <Rect width={800} height={480} fill="#e2e8f0" />
        <KonvaImage
          image={image}
          x={(800 - image.naturalWidth * scale) / 2}
          y={(480 - image.naturalHeight * scale) / 2}
          width={image.naturalWidth * scale}
          height={image.naturalHeight * scale}
        />
      </Layer>
    </Stage>
  );
};
```

同源资源放在`public/sample.png`即可体验。跨域图像需要服务端允许对应CORS请求；前端设置`crossOrigin='anonymous'`不能替代服务端响应头。

同一URL需重试时，可给上层加载组件设置新的key或设计显式重试参数。当前Hook关注URL切换，不承诺失败后自行重试。多个图片共享缓存、取消网络请求和资源寿命也属于应用层职责。

Canvas导出或像素滤镜访问可能受跨域污染限制。应在加载前确定跨域方式，不是在导出失败后才修改已经加载的image对象。

### 文字、HTML与公式

`Text`适合标签和画布内文字，可配置`width`、`fontSize`、`fontFamily`、`align`、`wrap`和`lineHeight`。设置宽度后可以自动换行，但它不是HTML排版引擎，也不会自动渲染Markdown和LaTeX。

下面是Layer内的局部片段：固定宽度、按字换行。行高使用比例，`lineHeight={1.5}`表示字号的1.5倍。

```tsx
<Text
  x={24} y={24} width={260}
  text="这是一段需要自动换行的画布文字。"
  fontSize={20} fontFamily="sans-serif"
  lineHeight={1.5} wrap="char" align="left"
  fill="#0f172a"
/>
```

字体异步加载会影响测量和换行；需要稳定排版时先等待相应字体就绪，再确定资源或布局。可编辑文字常用DOM输入框叠加在对应位置，结束编辑后写回Text数据；普通Text节点本身不是原生textarea。

参考：[React图片](https://konvajs.org/docs/react/Images.html)、[跨域画布](https://konvajs.org/docs/posts/Tainted_Canvas.html)、[Text API](https://konvajs.org/api/Konva.Text.html)。

## 选择、拖动与Transformer

### 选中对象由业务数据决定

常见状态是`selectedId`，而不是把“选中”只存在于节点描边或控制器内部。多选可以用ID集合；下面用一个对象展示关键过程。

Transformer需要通过ref将`nodes([...])`关联到目标节点，不能仅把它放在JSX里就认为会自动选择相邻对象。布局Effect适合在节点挂载后关联，并在切换／卸载时解绑。

### 变换尺寸归一化

Transformer通常改变`scaleX/scaleY`，不会自动替你修改数据里的width/height。若采用“尺寸存真实宽高，scale归1”的模型，应在结束时计算宽高，再重置scale并保存位置、角度和尺寸。

也可以选择持久化scale，但整套模型、导入导出和后续变换必须保持同一约定。旋转后的包围盒尺寸不等于矩形自身宽高。

**完整示例文件：`src/examples/transform-canvas.tsx`**

<!-- example: transform-canvas.tsx -->
```tsx
import type Konva from 'konva';
import {useLayoutEffect, useRef, useState} from 'react';
import {Layer, Rect, Stage, Transformer} from 'react-konva';

/** 单对象选择、拖动、旋转和尺寸归一化。 */
export const TransformCanvas = () => {
  const rectangleRef = useRef<Konva.Rect | null>(null);
  const transformerRef = useRef<Konva.Transformer | null>(null);
  const [selected, setSelected] = useState(false);
  const [rectangle, setRectangle] = useState({x: 120, y: 100, width: 180, height: 100, rotation: 0});
  useLayoutEffect(() => {
    const transformer = transformerRef.current;
    if (!transformer) return;
    transformer.nodes(selected && rectangleRef.current ? [rectangleRef.current] : []);
    return () => { transformer.nodes([]); };
  }, [selected]);
  return (
    <Stage
      width={800}
      height={480}
      onPointerDown={(event) => {
        if (event.target === event.target.getStage()) setSelected(false);
      }}
    >
      <Layer>
        <Rect
          ref={rectangleRef}
          {...rectangle}
          fill="#60a5fa"
          draggable
          onPointerDown={() => setSelected(true)}
          onDragEnd={(event) => {
            setRectangle((previous) => ({...previous, x: event.target.x(), y: event.target.y()}));
          }}
          onTransformEnd={() => {
            const node = rectangleRef.current;
            if (!node) return;
            const width = Math.max(30, node.width() * node.scaleX());
            const height = Math.max(30, node.height() * node.scaleY());
            node.scale({x: 1, y: 1});
            setRectangle({x: node.x(), y: node.y(), width, height, rotation: node.rotation()});
          }}
        />
        <Transformer
          ref={transformerRef}
          flipEnabled={false}
          keepRatio={false}
          boundBoxFunc={(previous, next) => (
            Math.abs(next.width) < 30 || Math.abs(next.height) < 30 ? previous : next
          )}
        />
      </Layer>
    </Stage>
  );
};
```

点击矩形选择，点击空白取消；拖动保存位置，控制点修改尺寸，旋转手柄修改角度。该例关闭翻转，最小包围尺寸为30。`boundBoxFunc`处理的是变换包围盒，复杂嵌套、旋转及缩放下的业务约束还需额外换算。

参考：[React Transformer](https://konvajs.org/docs/react/Transformer.html)。

## 对象增删、属性编辑与层级

### 用数组管理场景，用ID识别对象

适用场景：海报编辑器、图片标注、简单流程图。一个对象的数据应足以重建对应节点。选中ID属于编辑器状态，位置、尺寸、颜色属于文档数据；属性面板和拖动事件修改同一份数据。

下面是独立组件，串联新增、选择、拖动、颜色修改、置顶、删除与DOM工具栏。Transformer可沿用上一节的绑定方式扩展。

```tsx
import {useState} from 'react';
import {Layer, Rect, Stage} from 'react-konva';

type RectItem = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
};

export const ObjectEditor = () => {
  const [items, setItems] = useState<RectItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = items.find((item) => item.id === selectedId);
  const updateItem = (id: string, patch: Partial<Omit<RectItem, 'id'>>) => {
    setItems((current) => current.map((item) => item.id === id ? {...item, ...patch} : item));
  };
  return (
    <div>
      <button onClick={() => {
        const item: RectItem = {
          id: crypto.randomUUID(), x: 40, y: 40,
          width: 120, height: 80, fill: '#60a5fa',
        };
        setItems((current) => [...current, item]);
        setSelectedId(item.id);
      }}>新增矩形</button>
      <button disabled={!selected} onClick={() => {
        setItems((current) => current.filter((item) => item.id !== selectedId));
        setSelectedId(null);
      }}>删除</button>
      <button disabled={!selected} onClick={() => {
        setItems((current) => {
          const target = current.find((item) => item.id === selectedId);
          return target ? [...current.filter((item) => item.id !== selectedId), target] : current;
        });
      }}>置顶</button>
      {selected && (
        <label>填充色
          <input type="color" value={selected.fill}
            onChange={(event) => updateItem(selected.id, {fill: event.target.value})} />
        </label>
      )}
      <Stage width={600} height={360} onPointerDown={(event) => {
        if (event.target === event.target.getStage()) setSelectedId(null);
      }}>
        <Layer>
          {items.map((item) => (
            <Rect key={item.id} {...item} draggable
              stroke={item.id === selectedId ? '#1d4ed8' : undefined}
              strokeWidth={2}
              onPointerDown={() => setSelectedId(item.id)}
              onDragEnd={(event) => updateItem(item.id, {
                x: event.target.x(), y: event.target.y(),
              })}
            />
          ))}
        </Layer>
      </Stage>
    </div>
  );
};
```

数组后面的对象后绘制，所以置顶操作把对象移到末尾。React场景应通过数据顺序控制层级，避免仅调用`moveToTop()`导致保存数据与界面顺序不一致。这里selected由items和selectedId直接推导，无需再保存一份选中对象副本。

### 拖动边界、吸附与多选

约束需要先确定坐标系。对于没有旋转、缩放、嵌套Group的矩形，下面的局部片段限制它留在`600 × 360`的Stage中；`item`来自上述列表。约束在拖动过程中生效，结束时仍通过`onDragEnd`写回状态。

```tsx
<Rect {...item} draggable dragBoundFunc={(position) => ({
  x: Math.max(0, Math.min(600 - item.width, position.x)),
  y: Math.max(0, Math.min(360 - item.height, position.y)),
})} />
```

`dragBoundFunc`接收和返回的是绝对位置。存在父级变换时，先转换到文档坐标执行约束，再转回绝对坐标；不能直接拿局部width去限制绝对坐标。网格吸附可在文档坐标中使用`Math.round(x / gridSize) * gridSize`，并决定是在拖动过程中还是结束时吸附。

多选需要保存ID集合，并把对应节点一次交给`transformer.nodes(nodes)`。框选可用`getClientRect()`与选择框做包围盒相交测试，但这只是矩形近似；旋转对象、线和透明区域的精确选择需要另外定义规则。

参考：[React层级顺序](https://konvajs.org/docs/react/zIndex.html)、[拖动约束](https://konvajs.org/docs/drag_and_drop/Simple_Drag_Bounds.html)。

## 自由绘制与撤销重做

### 一笔线就是一份点集

`Line.points`使用扁平数组`[x1, y1, x2, y2, ...]`。按下时创建一笔，移动时追加点，抬起时结束。画笔和橡皮都可以表示为Line，区别是合成模式。先理解这一过程，再考虑帧调度和Pointer捕获。

下面是面向鼠标的独立学习组件，离开画布即结束当前笔画。它没有缩放、触摸接管和历史管理；后面的综合示例会补齐这些能力。

```tsx
import {useRef, useState} from 'react';
import {Layer, Line, Stage} from 'react-konva';

type SimpleStroke = {
  id: string;
  tool: 'pen' | 'eraser';
  points: number[];
};

export const SimpleDrawing = () => {
  const [tool, setTool] = useState<SimpleStroke['tool']>('pen');
  const [strokes, setStrokes] = useState<SimpleStroke[]>([]);
  const activeId = useRef<string | null>(null);
  const endStroke = () => { activeId.current = null; };
  return (
    <div>
      <button onClick={() => setTool('pen')}>画笔</button>
      <button onClick={() => setTool('eraser')}>橡皮</button>
      <Stage width={600} height={360}
        onMouseDown={(event) => {
          if (event.evt.button !== 0) return;
          const point = event.target.getStage()?.getPointerPosition();
          if (!point) return;
          const stroke: SimpleStroke = {
            id: crypto.randomUUID(), tool,
            points: [point.x, point.y, point.x, point.y],
          };
          activeId.current = stroke.id;
          setStrokes((current) => [...current, stroke]);
        }}
        onMouseMove={(event) => {
          if ((event.evt.buttons & 1) === 0) { endStroke(); return; }
          const id = activeId.current;
          const point = event.target.getStage()?.getPointerPosition();
          if (!id || !point) return;
          setStrokes((current) => current.map((stroke) => stroke.id === id
            ? {...stroke, points: [...stroke.points, point.x, point.y]}
            : stroke));
        }}
        onMouseUp={endStroke}
        onMouseLeave={endStroke}
      >
        <Layer>
          {strokes.map((stroke) => (
            <Line key={stroke.id} points={stroke.points} stroke="#2563eb"
              strokeWidth={stroke.tool === 'eraser' ? 20 : 4}
              lineCap="round" lineJoin="round" listening={false}
              globalCompositeOperation={stroke.tool === 'eraser' ? 'destination-out' : 'source-over'}
            />
          ))}
        </Layer>
      </Stage>
    </div>
  );
};
```

起点重复一次是为了让点按也有可见笔迹。这里每次移动都更新React状态，便于理解；长笔画、大量历史笔迹应改为ref暂存与按帧预览。不能直接`push`进历史中的points，否则撤销时旧记录也会变化。

### 历史记录保存什么

撤销重做保存业务状态，不要求对Stage做JSON快照。最直观的结构是：

```ts
type History<T> = {past: T[]; present: T; future: T[]};

// 纯函数：一次完整用户操作结束后提交。
const commit = <T,>(history: History<T>, next: T): History<T> => ({
  past: [...history.past, history.present],
  present: next,
  future: [],
});
```

| 动作 | 状态变化 | 提交时机 |
| --- | --- | --- |
| 新增笔画 | present加入完整笔画，旧present进入past | 抬笔时 |
| 拖动图形 | 替换目标图形的位置 | dragend时 |
| 缩放旋转 | 写入归一化尺寸与角度 | transformend时 |
| 撤销 | past最后一项成为present，旧present进入future | 点击撤销 |
| 重做 | future第一项成为present，旧present进入past | 点击重做 |
| 撤销后继续编辑 | 提交新状态并清空future | 新操作完成时 |

不要每个移动点都生成一次历史，否则一次撤销只会退回一个采样点。大型文档可保存操作或差量，并限制历史长度；下面的drawing-model给出可直接配合手绘板使用的撤销、重做实现。

参考：[React自由绘画](https://konvajs.org/docs/react/Free_Drawing.html)、[React撤销重做](https://konvajs.org/docs/react/Undo-Redo.html)。

## 完整手绘板：画笔、橡皮与历史

### 示例能力和文件关系

接下来的两个文件构成完整组件：鼠标／单指／笔输入、颜色和粗细、透明橡皮、撤销重做、清空、只读、JSON恢复和PNG导出。该示例聚焦本地画板，不包含网络、压感、防误触、缩放及完整存储配额管理。

```text
src/examples/drawing-model.ts：业务类型、历史状态、JSON校验
src/examples/sketch-board.tsx：输入与Konva绘制、工具栏
```

使用时导入并渲染`<SketchBoard />`。浏览器使用localhost或HTTPS，以便支持`crypto.randomUUID()`及现代Pointer API。

### 数据模型与历史

一条记录表示一笔画笔或橡皮轨迹，按原顺序保存。点集是逻辑坐标；完成后不再原地修改，历史状态才可安全共享已有记录。新增操作会清除旧的重做分支；加载文档重置撤销历史。

**完整示例文件：`src/examples/drawing-model.ts`**

<!-- example: drawing-model.ts -->
```ts
export interface Stroke {
  id: string;
  tool: 'pen' | 'eraser';
  color: string;
  width: number;
  points: number[];
}

export interface HistoryState {
  past: Stroke[][];
  present: Stroke[];
  future: Stroke[][];
}

export type HistoryAction =
  | {type: 'append'; stroke: Stroke}
  | {type: 'clear'}
  | {type: 'undo'}
  | {type: 'redo'}
  | {type: 'load'; strokes: Stroke[]};

export const initialHistory: HistoryState = {past: [], present: [], future: []};

/** 历史中的笔画与点集提交后不再原地修改。 */
export const historyReducer = (state: HistoryState, action: HistoryAction): HistoryState => {
  if (action.type === 'load') return {past: [], present: action.strokes, future: []};
  if (action.type === 'undo') {
    const previous = state.past.at(-1);
    if (!previous) return state;
    return {past: state.past.slice(0, -1), present: previous, future: [state.present, ...state.future]};
  }
  if (action.type === 'redo') {
    const next = state.future[0];
    if (!next) return state;
    return {past: [...state.past, state.present], present: next, future: state.future.slice(1)};
  }
  if (action.type === 'clear' && state.present.length === 0) return state;
  const present = action.type === 'append' ? [...state.present, action.stroke] : [];
  return {past: [...state.past, state.present], present, future: []};
};

/** 导出业务数据，包含橡皮轨迹及绘制顺序。 */
export const serializeDrawing = (strokes: Stroke[]) => JSON.stringify({schemaVersion: 1, strokes}, null, 2);

const isRecord = (value: unknown): value is Record<string, unknown> => (
  typeof value === 'object' && value !== null && !Array.isArray(value)
);

/** JSON.parse后的数据需要运行时校验，不能只做类型断言。 */
export const parseDrawing = (text: string): Stroke[] => {
  const data: unknown = JSON.parse(text);
  if (!isRecord(data) || data.schemaVersion !== 1 || !Array.isArray(data.strokes)) {
    throw new Error('不支持的文档格式');
  }
  const ids = new Set<string>();
  return data.strokes.map((value: unknown): Stroke => {
    if (!isRecord(value)
      || typeof value.id !== 'string' || ids.has(value.id)
      || (value.tool !== 'pen' && value.tool !== 'eraser')
      || typeof value.color !== 'string'
      || typeof value.width !== 'number' || !Number.isFinite(value.width) || value.width <= 0
      || !Array.isArray(value.points) || value.points.length < 4 || value.points.length % 2 !== 0) {
      throw new Error('存在不合法的笔画');
    }
    const points = value.points.map((point: unknown) => {
      if (typeof point !== 'number' || !Number.isFinite(point)) throw new Error('坐标必须是有限数值');
      return point;
    });
    ids.add(value.id);
    return {id: value.id, tool: value.tool, color: value.color, width: value.width, points};
  });
};
```

此校验器检查版本、工具、有限数值、坐标成对和重复ID。实际接收不可信大文件时还应按应用限制文件大小、记录数量、单笔点数及允许样式；不要用`JSON.parse(text) as SavedDocument`代替校验。

### 输入采样和动画帧预览

临时点集保存在ref中，按动画帧更新最后一个预览Line；抬笔后一次提交完整记录给React业务状态。预览和已完成笔迹使用同一个批注Layer，背景单独一层。

下例只对导出前必须立即看到最新React场景的操作使用`flushSync`。不要将它用于每个pointermove，否则会破坏批量更新的收益。

**完整示例文件：`src/examples/sketch-board.tsx`**

<!-- example: sketch-board.tsx -->
```tsx
import type Konva from 'konva';
import type {KonvaEventObject} from 'konva/lib/Node';
import {useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState} from 'react';
import {flushSync} from 'react-dom';
import {Group, Layer, Line, Rect, Stage} from 'react-konva';
import {historyReducer, initialHistory, parseDrawing, serializeDrawing} from './drawing-model';
import type {Stroke} from './drawing-model';

const WIDTH = 800;
const HEIGHT = 480;
const EMPTY_POINTS: number[] = [];

/** 独立学习画板：单指／鼠标书写、橡皮、历史、只读、JSON与PNG。 */
export const SketchBoard = () => {
  const stageRef = useRef<Konva.Stage | null>(null);
  const contentRef = useRef<Konva.Group | null>(null);
  const previewRef = useRef<Konva.Line | null>(null);
  const draftRef = useRef<{pointerId: number; stroke: Stroke} | null>(null);
  const captureRef = useRef<{element: Element; pointerId: number} | null>(null);
  const frameRef = useRef<number | null>(null);
  const [history, dispatch] = useReducer(historyReducer, initialHistory);
  const [tool, setTool] = useState<Stroke['tool']>('pen');
  const [color, setColor] = useState('#1d4ed8');
  const [width, setWidth] = useState(4);
  const [readOnly, setReadOnly] = useState(false);
  const [documentText, setDocumentText] = useState('');
  const [message, setMessage] = useState('');

  const releaseCapture = useCallback(() => {
    const capture = captureRef.current;
    captureRef.current = null;
    if (capture?.element.hasPointerCapture(capture.pointerId)) {
      capture.element.releasePointerCapture(capture.pointerId);
    }
  }, []);

  const cancelDraft = useCallback(() => {
    draftRef.current = null;
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    previewRef.current?.points([]);
    releaseCapture();
  }, [releaseCapture]);

  const schedulePreview = useCallback(() => {
    if (frameRef.current !== null) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;
      const stroke = draftRef.current?.stroke;
      if (!stroke) return;
      previewRef.current?.setAttrs({
        points: [...stroke.points],
        stroke: stroke.color,
        strokeWidth: stroke.width,
        globalCompositeOperation: stroke.tool === 'eraser' ? 'destination-out' : 'source-over',
      });
      previewRef.current?.getLayer()?.batchDraw();
    });
  }, []);

  const finishStroke = useCallback(() => {
    const draft = draftRef.current;
    if (!draft) return;
    const completed: Stroke = {...draft.stroke, points: [...draft.stroke.points]};
    draftRef.current = null;
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    releaseCapture();
    dispatch({type: 'append', stroke: completed});
  }, [releaseCapture]);

  // 已提交笔画进入场景后，再清除临时预览，避免抬笔时短暂消失。
  useLayoutEffect(() => {
    if (!draftRef.current) previewRef.current?.points([]);
  }, [history.present]);

  useEffect(() => {
    window.addEventListener('blur', cancelDraft);
    return () => {
      window.removeEventListener('blur', cancelDraft);
      cancelDraft();
    };
  }, [cancelDraft]);

  const handlePointerDown = (event: KonvaEventObject<PointerEvent>) => {
    const pointer = event.evt;
    if (readOnly || draftRef.current || !pointer.isPrimary
      || (pointer.pointerType === 'mouse' && pointer.button !== 0)) return;
    const point = contentRef.current?.getRelativePointerPosition();
    if (!point || point.x < 0 || point.y < 0 || point.x > WIDTH || point.y > HEIGHT) return;
    pointer.preventDefault();
    draftRef.current = {
      pointerId: pointer.pointerId,
      stroke: {
        id: crypto.randomUUID(), tool, color, width,
        points: [point.x, point.y, point.x, point.y],
      },
    };
    if (pointer.target instanceof Element) {
      pointer.target.setPointerCapture(pointer.pointerId);
      captureRef.current = {element: pointer.target, pointerId: pointer.pointerId};
    }
    schedulePreview();
  };

  const handlePointerMove = (event: KonvaEventObject<PointerEvent>) => {
    const draft = draftRef.current;
    if (!draft || draft.pointerId !== event.evt.pointerId) return;
    const point = contentRef.current?.getRelativePointerPosition();
    if (!point) return;
    if (point.x < 0 || point.y < 0 || point.x > WIDTH || point.y > HEIGHT) {
      finishStroke();
      return;
    }
    draft.stroke.points.push(point.x, point.y);
    schedulePreview();
  };

  const exportImage = () => {
    // 导出前等待当前笔画进入React场景；仅用于这类明确要求同步提交的操作。
    flushSync(() => finishStroke());
    const uri = stageRef.current?.toDataURL({pixelRatio: 2});
    if (!uri) return;
    const link = document.createElement('a');
    link.download = 'drawing.png';
    link.href = uri;
    link.click();
  };

  return (
    <section>
      <div style={{display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8}}>
        <button type="button" disabled={readOnly} onClick={() => {finishStroke(); setTool('pen');}}>画笔</button>
        <button type="button" disabled={readOnly} onClick={() => {finishStroke(); setTool('eraser');}}>橡皮</button>
        <label>颜色 <input type="color" value={color} disabled={readOnly} onChange={(event) => setColor(event.target.value)} /></label>
        <label>粗细 <input type="range" min={1} max={40} value={width} disabled={readOnly} onChange={(event) => setWidth(Number(event.target.value))} /></label>
        <button type="button" disabled={readOnly || history.past.length === 0} onClick={() => {cancelDraft(); dispatch({type: 'undo'});}}>撤销</button>
        <button type="button" disabled={readOnly || history.future.length === 0} onClick={() => {cancelDraft(); dispatch({type: 'redo'});}}>重做</button>
        <button type="button" disabled={readOnly} onClick={() => {cancelDraft(); dispatch({type: 'clear'});}}>清空</button>
        <label><input type="checkbox" checked={readOnly} onChange={(event) => {finishStroke(); setReadOnly(event.target.checked);}} />只读</label>
        <button type="button" onClick={() => setDocumentText(serializeDrawing(history.present))}>生成JSON</button>
        <button type="button" onClick={exportImage}>导出PNG</button>
      </div>
      <Stage
        ref={stageRef}
        width={WIDTH}
        height={HEIGHT}
        style={{touchAction: 'none', border: '1px solid #cbd5e1', marginTop: 12}}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(event) => {
          if (draftRef.current?.pointerId === event.evt.pointerId) finishStroke();
        }}
        onPointerCancel={(event) => {
          if (draftRef.current?.pointerId === event.evt.pointerId) cancelDraft();
        }}
        onLostPointerCapture={(event) => {
          if (draftRef.current?.pointerId === event.evt.pointerId) cancelDraft();
        }}
      >
        <Layer listening={false}>
          <Rect width={WIDTH} height={HEIGHT} fill="white" />
          <Rect x={80} y={60} width={220} height={120} fill="#dbeafe" />
        </Layer>
        <Layer listening={false}>
          <Group ref={contentRef} clip={{x: 0, y: 0, width: WIDTH, height: HEIGHT}}>
            {history.present.map((stroke) => (
              <Line
                key={stroke.id}
                points={stroke.points}
                stroke={stroke.color}
                strokeWidth={stroke.width}
                lineCap="round"
                lineJoin="round"
                tension={0}
                globalCompositeOperation={stroke.tool === 'eraser' ? 'destination-out' : 'source-over'}
              />
            ))}
            <Line ref={previewRef} points={EMPTY_POINTS} stroke="#1d4ed8" lineCap="round" lineJoin="round" tension={0} />
          </Group>
        </Layer>
      </Stage>
      <p>有效绘制记录：{history.present.length}；{readOnly ? '只读' : '可书写'}。取消事件会放弃尚未完成的一笔。</p>
      <label style={{display: 'block'}}>
        文档JSON
        <textarea rows={7} style={{display: 'block', width: '100%'}} value={documentText} onChange={(event) => setDocumentText(event.target.value)} />
      </label>
      <button type="button" disabled={readOnly} onClick={() => {
        try {
          const strokes = parseDrawing(documentText);
          cancelDraft();
          dispatch({type: 'load', strokes});
          setMessage('恢复成功，撤销历史已重置');
        } catch (error) {
          setMessage(error instanceof Error ? error.message : '恢复失败');
        }
      }}>从JSON恢复</button>
      <p role="status">{message}</p>
    </section>
  );
};
```

### 运行后应验证什么

1. 普通点按也留下一个点，连续拖动形成一条记录。
2. 橡皮擦掉笔迹但保留蓝色背景块；之后新写的内容不会被早先橡皮擦除。
3. 撤销最后一笔、重做、清空及撤销清空都能还原预期结果。
4. 点击“生成JSON”，清空后从JSON恢复，画面与顺序一致；错误JSON有明确提示。
5. 只读时不能画、清空、撤销或导入，但可以查看、生成JSON和导出PNG。
6. 指针离开逻辑范围会结束当前笔画；取消、失焦会放弃未完成的一笔并释放输入状态。

示例采用固定逻辑视口，离开再进入不会在中间突然补一条连接线。若要允许自动滚动、无限画布或触摸缩放，需要在这一基础上设计不同输入模式。

### 为什么橡皮必须保留顺序

`destination-out`对当前绘制目标已经存在的像素执行透明擦除；白色画笔只会涂白，不是真正擦除。若背景和笔迹在同一Layer，背景也可能被擦掉。

恢复时应按“画笔1 → 橡皮 → 画笔2”重放当前有效记录，不能把所有橡皮挪到最后。将橡皮放进另一独立透明Layer，也不会直接擦掉下面Layer中的笔迹。

撤销橡皮等价于从有效记录中移除该次擦除，而不是重新用白色补图。网络场景还需要将这些变化同步为正式操作，本地历史本身不等于协同协议。

参考：[自由绘画与合成](https://konvajs.org/docs/react/Free_Drawing.html)、[撤销重做](https://konvajs.org/docs/react/Undo-Redo.html)。

## 保存、恢复与图像导出

### 业务数据与场景JSON

`stage.toJSON()`和`Konva.Node.create()`适合简单场景演示；复杂React应用更适合保存自己的数据模型，再由组件生成节点。事件函数、DOM引用、图片实例与ref不是可直接JSON化的答案数据。

保存内容一般包括文档版本、逻辑尺寸、资源标识、有序图形及必要业务属性。个人视口、选中对象和当前工具通常另存，不强制与所有用户共享。

### 本地保存片段

在已经导入模型函数和持有`strokes`的应用模块中，可使用如下逻辑；API可能抛出配额或权限异常，由调用方提示处理：

```ts
localStorage.setItem('drawing:v1', serializeDrawing(strokes));
const saved = localStorage.getItem('drawing:v1');
const restored = saved === null ? [] : parseDrawing(saved);
```

大量点集与未上传操作队列更适合评估IndexedDB。localStorage为同步接口，不要每采样一个点就序列化整份历史。服务器保存必须另外定义确认与恢复语义。

### PNG、裁剪和导出分辨率

`stage.toDataURL({pixelRatio: 2})`生成图像数据URL。节点还提供`toCanvas`、`toImage`及`toBlob`等导出途径，具体返回方式以本版API为准。

导出受当前场景、视口变换、透明背景和跨域资源影响。需要导出完整逻辑文档时，不应只截取当前放大后的可见区域；可使用专用导出场景或明确设置导出范围与变换。

提高导出pixelRatio可以提高矢量笔迹的像素分辨率，但不能让低分辨率底图凭空增加细节。导出图片也不能替代继续编辑所需的业务数据。

参考：[序列化最佳实践](https://konvajs.org/docs/data_and_serialization/Best_Practices.html)、[React导出](https://konvajs.org/docs/react/Canvas_Export.html)、[高清导出](https://konvajs.org/docs/data_and_serialization/High-Quality-Export.html)。

## 裁剪、合成、滤镜与自定义图形

### 裁剪是显示约束

Group或Layer可配置矩形`clip`或自定义`clipFunc`。裁剪外的部分不显示，但原始点集仍可能存在，输入校验和业务边界需要自己控制。

```tsx
<Group clip={{x: 0, y: 0, width: 800, height: 480}}>
  {/* 放置需要裁剪的Konva节点 */}
</Group>
```

普通Group不是独立合成画布。需要保护不同内容或隔离擦除时，先明确Layer边界，而不是仅增加一个Group。

### 像素滤镜和缓存

Konva支持像素滤镜，例如Blur、Grayscale等。本文示例使用明确的函数滤镜：先缓存节点，再设置filters与参数。位置、缩放变化通常可以复用缓存；节点内部图形或样式变化时，需要重新评估缓存有效性。

缓存范围要容纳滤镜扩散，例如模糊可需要额外边距。跨域污染可能让像素读取失败。不要给不断变动的全部笔迹盲目加缓存。

**完整示例文件：`src/examples/filter-canvas.tsx`**

<!-- example: filter-canvas.tsx -->
```tsx
import Konva from 'konva';
import {useLayoutEffect, useRef, useState} from 'react';
import {Layer, Rect, Stage} from 'react-konva';

export const FilterCanvas = () => {
  const rectangleRef = useRef<Konva.Rect | null>(null);
  const [blur, setBlur] = useState(4);
  useLayoutEffect(() => {
    const node = rectangleRef.current;
    if (!node) return;
    node.cache({offset: 24});
    return () => { node.clearCache(); };
  }, []);
  return (
    <div>
      <label>模糊 <input type="range" min={0} max={16} value={blur} onChange={(event) => setBlur(Number(event.target.value))} /></label>
      <Stage width={600} height={300}>
        <Layer>
          <Rect ref={rectangleRef} x={80} y={70} width={220} height={130} fill="#a855f7" filters={[Konva.Filters.Blur]} blurRadius={blur} />
        </Layer>
      </Stage>
    </div>
  );
};
```

这个矩形示例只改变模糊参数，初始图形缓存保持稳定。若加入改变尺寸／内容的操作，应重新生成相应缓存，而不是将此Effect原样当作任意图像编辑器的缓存策略。

### 自定义Shape

自定义绘制函数接收Konva上下文与Shape，绘制完成后使用`fillStrokeShape(shape)`应用节点的填充和描边配置。不要在`sceneFunc`里修改React state、触发网络或创建新的业务对象，它可能随重绘多次运行。

**完整示例文件：`src/examples/custom-shape.tsx`**

<!-- example: custom-shape.tsx -->
```tsx
import {Layer, Shape, Stage} from 'react-konva';

/** 为复杂图形提供自定义绘制，尺寸仍由节点属性表达。 */
export const CustomShapeCanvas = () => (
  <Stage width={600} height={300}>
    <Layer>
      <Shape
        x={80}
        y={60}
        width={220}
        height={140}
        fill="#fbbf24"
        stroke="#92400e"
        strokeWidth={3}
        sceneFunc={(context, shape) => {
          const width = shape.width();
          const height = shape.height();
          context.beginPath();
          context.moveTo(0, height);
          context.lineTo(width / 2, 0);
          context.lineTo(width, height);
          context.closePath();
          context.fillStrokeShape(shape);
        }}
      />
    </Layer>
  </Stage>
);
```

复杂图形如需与视觉不同的命中区域，可以另外定义`hitFunc`；视觉透明度、合成和事件命中不是完全相同的概念。自定义绘制仍应显式提供合理尺寸，便于变换、缓存与边界计算。

参考：[矩形裁剪](https://konvajs.org/docs/clipping/Clipping_Regions.html)、[React滤镜](https://konvajs.org/docs/react/Filters.html)、[Shape API](https://konvajs.org/api/Konva.Shape.html)。

## 动画与生命周期

### 连续动画

Konva.Animation适合逐帧更新节点。React保留稳定结构，动画循环直接修改明确由动画拥有的属性；结束时停止循环。不要为了一个运动节点每帧更新整个业务页面。

**完整示例文件：`src/examples/animated-canvas.tsx`**

<!-- example: animated-canvas.tsx -->
```tsx
import Konva from 'konva';
import {useEffect, useRef} from 'react';
import {Circle, Layer, Stage} from 'react-konva';

/** 连续动画由Konva更新节点，不让React逐帧重渲染。 */
export const AnimatedCanvas = () => {
  const circleRef = useRef<Konva.Circle | null>(null);
  useEffect(() => {
    const node = circleRef.current;
    const layer = node?.getLayer();
    if (!node || !layer) return;
    const animation = new Konva.Animation((frame) => {
      if (frame) node.x(300 + Math.sin(frame.time / 700) * 180);
    }, layer);
    animation.start();
    return () => { animation.stop(); };
  }, []);
  return (
    <Stage width={600} height={240}>
      <Layer>
        <Circle ref={circleRef} x={300} y={120} radius={36} fill="#10b981" />
      </Layer>
    </Stage>
  );
};
```

本例让动画独占圆的x坐标，使用默认属性更新模式；不要同时用变化中的React x属性和动画争夺位置。Effect清理用块体调用`animation.stop()`，不把Animation实例作为Effect清理函数的返回值。

### Tween和一次性过渡

一次性过渡可使用`node.to({x: 400, duration: 0.3})`；需要暂停、反转或控制销毁时，使用显式Tween实例并管理其生命周期。过渡结束后若位置需要持久化，仍应回写业务数据。

组件卸载、切换页面或重新建立Effect时，清理动画、Tween、Pointer捕获、帧任务、观察器及额外事件监听。原生创建节点使用destroy释放，不把remove当作完整销毁；react-konva拥有的节点通过React卸载管理。

参考：[React动画](https://konvajs.org/docs/react/Simple_Animations.html)、[Tween示例](https://konvajs.org/docs/tweens/All_Easings.html)、[内存释放](https://konvajs.org/docs/performance/Avoid_Memory_Leaks.html)。

## React工程接入与组件封装

### 推荐的职责结构

```text
CanvasPage：DOM工具栏、业务状态、保存与加载
└── CanvasViewport：容器尺寸、Stage ref、视口变换
    ├── BackgroundLayer：图片及静态内容
    └── DrawingLayer：图形列表与临时预览
```

输入采样、历史操作和存储可以分别封装为Hook或模块。不要为了每个基础属性创建大量转发组件；先分清数据流，再按实测隔离高频热点。

组件对外可以接收业务数据、可写状态、视口及操作回调。不要直接把整个Stage JSON定义成所有应用唯一的数据接口，否则节点结构变化会变成业务兼容性问题。

### Context、错误边界与Suspense

本基线中Stage内部组件可以读取外层React Context，并使用state、ref和Effect。Stage有独立的Canvas渲染根，不能假定DOM树中的所有边界行为都与普通div相同。

如果Canvas子树可能抛错或挂起，应在Stage内部放置对应边界，fallback使用Konva节点；DOM错误提示和页面加载状态在画布外组织。业务中不要随意在渲染过程中创建新Promise，造成反复挂起。

版本依据：[react-konva 19.3.2的React兼容说明](https://github.com/konvajs/react-konva/blob/v19.3.2/docs/react-compatibility.md)。此说明不等于每种框架插件组合都已验证。

### Next.js与客户端边界

Konva 10及本版react-konva的官方说明支持Next.js接入，不应照抄旧教程一律安装Node canvas后端。交互组件使用Client Component，服务端渲染与客户端加载策略按框架版本处理。

下面是Next.js的局部接入形式，不参与本文Vite示例构建：

```tsx
'use client';
import {Layer, Rect, Stage} from 'react-konva';

export const ClientCanvas = () => (
  <Stage width={600} height={360}>
    <Layer><Rect x={20} y={20} width={120} height={80} fill="blue" /></Layer>
  </Stage>
);
```

浏览器中的图像加载、容器测量和窗口事件放在客户端生命周期。不要在可服务端执行的模块顶层直接访问window或创建HTMLImageElement。

### 体积与按需加载

可以按路由懒加载较大的画板功能。需要进一步裁剪时，react-konva提供Core入口，并显式导入用到的Konva形状；这属于高级打包优化，应先确认收益与构建兼容性。

```tsx
import {Layer, Rect, Stage} from 'react-konva/lib/ReactKonvaCore';
import 'konva/lib/shapes/Rect';
```

遗漏形状注册会导致运行时找不到节点。TypeScript的`import type Konva`不会注册图形；也不要依赖某个无关页面偶然导入完整包来弥补注册遗漏。

参考：[固定版本React接入说明](https://github.com/konvajs/react-konva/tree/v19.3.2)。

## 性能与内存

### 先测量，再决定优化方向

| 现象 | 优先检查 |
| --- | --- |
| 每画一个点整个页面更新 | 状态订阅是否过大、是否逐点setState复制全部记录 |
| 高分屏卡顿或内存高 | 视口面积、DPR、Layer数量及缓存大小 |
| 图形很多时输入迟缓 | 无需交互的节点是否关闭listening、可见节点数量 |
| 切页后越来越慢 | Stage、监听、动画、RAF、观察器是否释放 |
| 缩放后橡皮错位 | 坐标是否转到逻辑空间、合成与裁剪是否一致 |
| 过度缓存仍卡顿 | 是否每个输入点都重建缓存，缓存面积是否过大 |

Canvas的像素缓冲量随宽高和像素比增长。仅RGBA显示缓冲的粗略大小就是`width × height × DPR² × 4`字节，命中画布、缓存和浏览器内部资源还会增加内存。不要仅根据逻辑尺寸判断开销。

### 分层和绘制调度

静态背景与高频笔迹可独立Layer；但Layer越多缓冲成本越高，不能为每一笔建一个Layer。需要合成擦除的记录应保留在正确合成目标中，不能为了分层优化破坏擦除语义。

Konva默认自动调度绘制。直接修改节点属性后一般不需要每次调用立即draw；必要时batchDraw合并请求。自行用requestAnimationFrame组织高频数据时，不再叠加多个重复的帧循环。

### React优化边界

- state用于需要React响应的业务状态，ref用于瞬时采样和调度标识。
- 已提交图形使用稳定key和稳定数据，避免无意义地重建大型集合。
- React.memo适合已确认的热点组件，不给每个基础节点机械套一层memo。
- history保存的是不可变完成记录，避免每次移动保存整份画布快照。
- 图形过多时评估可见区域管理、分片或位图缓存，并验证恢复、橡皮和导出语义。
- 只有测量证明必要时才调整pixelRatio、perfectDraw等选项，同时核对输出质量。

参考：[官方性能指南](https://konvajs.org/docs/performance/All_Performance_Tips.html)。本文不据此承诺任意平板在任意笔画数量下都流畅。

## 测试、排错与学习路线

### 检查层次

| 层次 | 适合检查什么 |
| --- | --- |
| TypeScript | API、ref、事件类型、组件props和模型分支 |
| 模型逻辑 | 撤销重做、导入校验、序列化往返及操作顺序 |
| 生产构建 | 包导出、TSX转换、模块解析、浏览器资源打包 |
| 真实浏览器 | Pointer事件、捕获、图层合成、坐标变换、导出与CORS |
| 真实设备 | 手指／笔、触控板、长时间书写、DPR和浏览器差异 |

DOM模拟环境不自动具备完整Canvas绘图。需要像素、命中和真实输入验证时使用真实浏览器；不要把组件能在jsdom挂载等同于实际画面正确。

### 常见问题对照

| 问题 | 排查方向 |
| --- | --- |
| 一片空白 | Stage尺寸、父容器高度、fill/stroke、节点visible、图片加载状态 |
| TS类型通过但运行时报React内部错误 | React／React DOM／react-konva版本和重复React实例 |
| 图形拖完又回原位 | 是否将位置回写state，是否开启属性严格模式 |
| 放大后落笔错位 | getPointerPosition是否转到内容Group坐标 |
| 橡皮把背景擦掉 | 背景是否与笔迹处在同一合成Layer |
| 橡皮没有效果 | 橡皮是否被放在与目标笔迹不同的透明Layer |
| 刷新后擦除结果不一致 | 是否保存了橡皮记录、绘制顺序及有效历史 |
| 图片能看却不能导出 | CORS、资源响应头、是否已经污染画布 |
| 点按没笔迹 | 单点笔画是否提供可见圆点或重复坐标 |
| 偶尔一直画线 | pointerup/cancel、捕获释放及窗口失焦清理 |
| 只读仍可修改 | Stage处理器、拖动、Transformer和导入／清空入口是否全部检查 |
| 内存持续增长 | 缓存、历史、未卸载Stage及未清理副作用 |

### 建议练习路线

1. 修改BasicCanvas的图形属性和分组原点，解释局部坐标和绘制顺序。
2. 在SelectionCanvas中增加第二个对象，在RelativePointCanvas中增加旋转，验证选择与落点。
3. 运行ResponsiveCanvas，区分文档尺寸与容器尺寸。
4. 运行ZoomCanvas，验证缩放时指针下的内容不漂移。
5. 运行ImageCanvas，分别测试存在的图片、错误路径和跨域资源。
6. 运行TransformCanvas，检查保存数据中的尺寸、scale及角度。
7. 用ObjectEditor做一个标注编辑器，增加尺寸面板和拖动边界，再接入Transformer。
8. 阅读SimpleDrawing后再运行SketchBoard，验证橡皮顺序、历史、JSON往返及只读。
9. 尝试多画布切换，确认临时输入和Effect被清理。
10. 最后再接入真实应用的身份、权限、网络、保存与恢复。

### 本文示例验证范围

原有完整示例曾按文首固定版本进行严格TypeScript检查、Vite生产构建及模型往返检查。本次调整对照官方API，检查了全文28个TypeScript／TSX代码块的转译语法、Markdown代码围栏及导航锚点，均通过。转译语法检查不包含依赖解析与语义类型检查；新增示例尚未进行完整类型检查或浏览器运行验证，不能把原有验证结论扩展到新增示例。仓库业务代码和依赖未因此修改。

上述检查不能代替真实浏览器及手写笔设备验证。Pointer捕获、移动端手势、图层合成效果、跨域导出和长时性能需要按目标浏览器／设备完成运行验证，本文不将未执行的验证记为通过。

## 官方资料与API覆盖索引

| 主题 | 本文位置 | 官方入口 |
| --- | --- | --- |
| 场景树、图形与属性 | 场景树与工作原理、图形与常用属性 | [文档首页](https://konvajs.org/docs/) |
| 组件、ref、事件 | react-konva的组件与状态、事件命中检测与只读 | [React教程](https://konvajs.org/docs/react/index.html) |
| 坐标与缩放 | 坐标尺寸与响应式、缩放与平移 | [相对坐标](https://konvajs.org/docs/sandbox/Relative_Pointer_Position.html) |
| 图片与CORS | 图片文本与资源加载 | [图片](https://konvajs.org/docs/react/Images.html) |
| Transformer | 选择拖动与Transformer | [变换示例](https://konvajs.org/docs/react/Transformer.html) |
| 画笔与橡皮 | 完整手绘板 | [自由绘画](https://konvajs.org/docs/react/Free_Drawing.html) |
| 序列化与历史 | 保存恢复与图像导出 | [保存最佳实践](https://konvajs.org/docs/data_and_serialization/Best_Practices.html) |
| 裁剪、滤镜、自定义Shape | 裁剪合成滤镜与自定义图形 | [API索引](https://konvajs.org/api/Konva.html) |
| 动画 | 动画与生命周期 | [React动画](https://konvajs.org/docs/react/Simple_Animations.html) |
| 性能 | 性能与内存 | [性能建议](https://konvajs.org/docs/performance/All_Performance_Tips.html) |
| 固定版本源码与类型 | 阅读范围与版本约定 | [Konva 10.14.0](https://github.com/konvajs/konva/tree/10.14.0)、[react-konva 19.3.2](https://github.com/konvajs/react-konva/tree/v19.3.2) |

业务应用文档：[图文题答题专题目录](./图文题答题/README.md)、[Konva图文答题技术设计](./图文题答题/Konva图文答题技术设计.md)。库的通用知识在本文维护，业务规则和同步协议在专题文档维护。
