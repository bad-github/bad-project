import {useState} from 'react';
import {
  Arc,
  Arrow,
  Circle,
  Ellipse,
  Layer,
  Line,
  Path,
  Rect,
  RegularPolygon,
  Ring,
  Stage,
  Star,
  Text,
  Wedge,
} from 'react-konva';
import {Button, Slider, Switch} from '@badnpm/ui';
import {useRemSize} from '@/hooks/use-rem-size';
import {useThemeColors} from '@/hooks/use-theme-colors';

// 固定逻辑画布，四列三行；窄屏滚动查看，避免在这里展开响应式画布的知识点。
const stageSize = {width: 800, height: 528};
const shapeNames = [
  '矩形',
  '圆',
  '椭圆',
  '正多边形',
  '开放折线',
  '箭头',
  '星形',
  '圆环',
  '闭合折线',
  '圆弧',
  '扇形',
  '路径',
];
const initialStyle = {
  fillEnabled: true,
  strokeEnabled: true,
  dashed: false,
  strokeWidth: 2,
  opacity: 1,
  cornerRadius: 12,
};

export default function Shapes() {
  const colors = useThemeColors();
  const remSize = useRemSize();
  const [style, setStyle] = useState(initialStyle);

  // 通用外观直接作为节点props更新；无需重新创建Stage，也不改变各图形的几何数据。
  // opacity为0～1，同时影响节点的填充与描边；图形名称单独绘制，不受这些设置影响。
  const shapeStyle = {
    fill: colors.primary,
    stroke: colors.mutedForeground,
    fillEnabled: style.fillEnabled,
    strokeEnabled: style.strokeEnabled,
    strokeWidth: style.strokeWidth,
    opacity: style.opacity,
    // dash是交替的实线段长度和空隙长度，单位与画布坐标一致，不是CSS边框样式。
    dash: [10, 6],
    dashEnabled: style.dashed,
  };
  const hasStroke = style.strokeEnabled && style.strokeWidth > 0;

  return (
    <div className="space-y-5">
      <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
        对比常用几何图形，调整填充、描边、透明度和圆角，观察相同样式在不同图形上的效果。
      </p>

      <section className="min-w-0 space-y-5" aria-labelledby="shapes-preview-heading">
        <div className="flex flex-wrap items-center gap-4">
          <h2 id="shapes-preview-heading" className="font-medium">
            图形预览
          </h2>
          <label className="flex items-center gap-2 text-sm">
            <Switch
              checked={style.fillEnabled}
              onCheckedChange={(fillEnabled) => setStyle((current) => ({...current, fillEnabled}))}
            />
            显示填充
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Switch
              checked={style.strokeEnabled}
              onCheckedChange={(strokeEnabled) => setStyle((current) => ({...current, strokeEnabled}))}
            />
            显示描边
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Switch
              checked={style.dashed}
              disabled={!hasStroke}
              onCheckedChange={(dashed) => setStyle((current) => ({...current, dashed}))}
            />
            虚线描边
          </label>
          <Button variant="outline" size="sm" onClick={() => setStyle(initialStyle)}>
            重置样式
          </Button>
        </div>

        <div className="flex flex-wrap gap-x-8 gap-y-5">
          <div className="w-48 max-w-full space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <span id="shapes-stroke-label">描边宽度</span>
              <output className="text-muted-foreground tabular-nums">{style.strokeWidth}</output>
            </div>
            <Slider
              aria-labelledby="shapes-stroke-label"
              min={0}
              max={12}
              step={1}
              value={[style.strokeWidth]}
              onValueChange={(value) =>
                setStyle((current) => ({
                  ...current,
                  strokeWidth: typeof value === 'number' ? value : (value[0] ?? 0),
                }))
              }
            />
          </div>
          <div className="w-48 max-w-full space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <span id="shapes-opacity-label">不透明度</span>
              <output className="text-muted-foreground tabular-nums">{Math.round(style.opacity * 100)}%</output>
            </div>
            <Slider
              aria-labelledby="shapes-opacity-label"
              min={0}
              max={1}
              step={0.05}
              value={[style.opacity]}
              format={{style: 'percent'}}
              onValueChange={(value) =>
                setStyle((current) => ({
                  ...current,
                  opacity: typeof value === 'number' ? value : (value[0] ?? 0),
                }))
              }
            />
          </div>
          <div className="w-48 max-w-full space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <span id="shapes-radius-label">矩形圆角</span>
              <output className="text-muted-foreground tabular-nums">{style.cornerRadius}</output>
            </div>
            <Slider
              aria-labelledby="shapes-radius-label"
              min={0}
              max={34}
              step={2}
              value={[style.cornerRadius]}
              onValueChange={(value) =>
                setStyle((current) => ({
                  ...current,
                  cornerRadius: typeof value === 'number' ? value : (value[0] ?? 0),
                }))
              }
            />
          </div>
        </div>

        <div
          role="region"
          aria-label="基础图形与样式画布"
          aria-describedby="shapes-gallery-description shapes-preview-help"
          tabIndex={0}
          className="bg-muted focus-visible:ring-ring w-fit max-w-full overflow-auto rounded-xl border focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <p id="shapes-gallery-description" className="sr-only">
            画布从左到右、从上到下依次展示：{shapeNames.join('、')}。
          </p>
          <Stage width={stageSize.width} height={stageSize.height}>
            {/* Layer画布自动采用Stage尺寸；本例只比较外观，无需为每个图形创建独立图层。 */}
            <Layer listening={false}>
              <Rect {...stageSize} fill={colors.muted} />

              {/* Rect以左上角定位，width/height定义尺寸；cornerRadius可为数字或四角数组。 */}
              <Rect x={50} y={30} width={100} height={68} cornerRadius={style.cornerRadius} {...shapeStyle} />
              {/* Circle/Ellipse以圆心定位，用半径定义尺寸；不要将x/y理解为左上角。 */}
              <Circle x={300} y={64} radius={42} {...shapeStyle} />
              <Ellipse x={500} y={64} radiusX={58} radiusY={36} {...shapeStyle} />
              {/* 正多边形用sides指定边数，radius为中心到顶点的距离。 */}
              <RegularPolygon x={700} y={64} sides={6} radius={46} {...shapeStyle} />

              {/*
                points为[x1,y1,x2,y2,...]，坐标相对Line的x/y，而不是整个Stage。
                开放折线只绘制描边，fill不会填充它；lineCap/lineJoin控制端点与转角。
                tension默认0，即按直线连接；大于0时可将折线插值为曲线。
              */}
              <Line
                x={100}
                y={240}
                points={[-60, 28, -22, -28, 18, 16, 60, -24]}
                lineCap="round"
                lineJoin="round"
                {...shapeStyle}
              />
              {/* Arrow沿用Line的点集；pointerLength/pointerWidth控制箭头头部尺寸。 */}
              <Arrow
                x={300}
                y={240}
                points={[-62, 20, 0, -22, 60, 16]}
                pointerLength={14}
                pointerWidth={14}
                lineJoin="round"
                {...shapeStyle}
              />
              {/* 星形交替使用内外半径，numPoints指定外侧尖角数量。 */}
              <Star x={500} y={240} numPoints={5} innerRadius={22} outerRadius={46} {...shapeStyle} />
              {/* Ring通过内外半径形成完整圆环，内半径应小于外半径。 */}
              <Ring x={700} y={240} innerRadius={26} outerRadius={46} {...shapeStyle} />

              {/* closed让终点与起点连接，形成可填充的自定义多边形，不必在points中重复起点。 */}
              <Line
                x={100}
                y={416}
                points={[-58, 30, -36, -28, 12, -40, 58, 16, 10, 38]}
                closed
                lineJoin="round"
                {...shapeStyle}
              />
              {/* Arc是部分圆环；angle单位为度，定义弧段扫过的角度。 */}
              <Arc x={300} y={416} innerRadius={26} outerRadius={46} angle={240} {...shapeStyle} />
              {/* Wedge是从圆心展开的扇形，仅需要一个半径及角度。 */}
              <Wedge x={500} y={416} radius={46} angle={110} {...shapeStyle} />
              {/* Path读取SVG的路径data（d属性），不是<svg>文档；M移动、Q/T二次曲线、L直线、Z闭合。 */}
              <Path x={700} y={416} data="M -58 30 Q -18 -54 12 -12 T 58 -18 L 58 34 Z" {...shapeStyle} />

              {/* 名称仅用于标识图形，不参与上方样式控制；字体通过rem换算以跟随界面缩放。 */}
              {shapeNames.map((name, index) => (
                <Text
                  key={name}
                  x={(index % 4) * 200}
                  y={Math.floor(index / 4) * 176 + 130}
                  width={200}
                  text={name}
                  align="center"
                  fontSize={remSize * 0.875}
                  fill={colors.foreground}
                />
              ))}
            </Layer>
          </Stage>
        </div>
        <p id="shapes-preview-help" role="status" className="text-muted-foreground text-sm leading-relaxed">
          {style.opacity === 0
            ? '不透明度为零，所有图形完全透明，图形名称仍然显示。'
            : !style.fillEnabled && !hasStroke
              ? '填充与描边均未显示，图形不可见；可以重新开启填充或描边。'
              : !hasStroke
                ? '描边未显示，开放折线会消失；其他封闭图形仍可通过填充显示。'
                : '矩形圆角仅影响左上角的矩形，其余设置作用于所有图形。窄屏下可横向滚动画布。'}
        </p>
      </section>
    </div>
  );
}
