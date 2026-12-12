import {useState} from 'react';
import {useMeasure} from 'react-use';
import {Group, Layer, Rect, Stage, Text as KonvaText} from 'react-konva';
import {Button, Label, RadioGroup, RadioGroupItem, Slider, Switch, Textarea} from '@badnpm/ui';
import {useRemSize} from '@/hooks/use-rem-size';
import {useThemeColors} from '@/hooks/use-theme-colors';

const sampleText = `早晨的街道还很安静，阳光越过屋顶，慢慢照亮窗边的书页。

Try different widths to see where each English word breaks.`;

const initialLayout = {widthPercent: 70, fontSize: 1.25, lineHeight: 1.5, align: 'left', wrap: 'word', ellipsis: true};
const sliders = [
  {key: 'widthPercent', label: '文本框宽度', min: 40, max: 100, step: 1, unit: '%'},
  {key: 'fontSize', label: '字号', min: 1, max: 2, step: 0.25, unit: ' rem'},
  {key: 'lineHeight', label: '行高', min: 1, max: 2.4, step: 0.1, unit: ' 倍'},
] as const;
const alignments = [
  {value: 'left', label: '左对齐'},
  {value: 'center', label: '居中'},
  {value: 'right', label: '右对齐'},
  {value: 'justify', label: '两端对齐'},
];
const wrapModes = [
  {value: 'word', label: '按词'},
  {value: 'char', label: '按字'},
  {value: 'none', label: '不自动换行'},
];

export default function TextLayout() {
  const colors = useThemeColors();
  const remSize = useRemSize();
  const [canvasRef, size] = useMeasure<HTMLDivElement>();
  const [text, setText] = useState(sampleText);
  const [layout, setLayout] = useState(initialLayout);
  const width = Math.floor(size.width);
  const height = Math.floor(size.height);
  const inset = Math.round(remSize);
  const textWidth = Math.floor((Math.max(0, width - inset * 2) * layout.widthPercent) / 100);
  const textHeight = Math.max(0, height - inset * 2);
  const fontSize = remSize * layout.fontSize;

  return (
    <div className="@container space-y-5">
      <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
        修改示例文字和排版设置，观察文字如何在虚线框内换行、对齐和截断。
      </p>

      <div className="grid min-w-0 gap-6 @5xl:grid-cols-[minmax(0,1fr)_18rem]">
        <section className="min-w-0 space-y-3" aria-labelledby="text-preview-heading">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="text-preview-heading" className="font-medium">
              文本预览
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setText(sampleText);
                setLayout(initialLayout);
              }}
            >
              重置示例
            </Button>
          </div>

          <div
            ref={canvasRef}
            role="region"
            aria-label="文本排版画布"
            aria-describedby="text-preview-size"
            className="bg-muted relative h-64 w-full overflow-hidden rounded-xl border sm:h-80"
          >
            {textWidth > 0 && textHeight > 0 ? (
              <div className="absolute inset-0" aria-hidden="true">
                <Stage width={width} height={height}>
                  <Layer listening={false}>
                    <Group x={(width - textWidth) / 2} y={inset}>
                      <Rect
                        width={textWidth}
                        height={textHeight}
                        fill={colors.card}
                        stroke={colors.mutedForeground}
                        strokeWidth={1}
                        dash={[6, 4]}
                      />
                      {/* 固定宽度约束换行，固定高度限制可显示的行数。 */}
                      <KonvaText
                        text={text}
                        width={textWidth}
                        height={textHeight}
                        padding={Math.min(remSize * 0.75, textWidth / 4, textHeight / 4)}
                        fontFamily="system-ui, sans-serif"
                        fontSize={fontSize}
                        lineHeight={layout.lineHeight}
                        align={layout.align}
                        wrap={layout.wrap}
                        ellipsis={layout.ellipsis}
                        fill={colors.cardForeground}
                      />
                    </Group>
                  </Layer>
                </Stage>
              </div>
            ) : null}
          </div>
          <p id="text-preview-size" className="text-muted-foreground text-sm tabular-nums">
            文本框 {textWidth} × {textHeight} px，实际行高 {Number((fontSize * layout.lineHeight).toFixed(1))} px
          </p>
          <div className="space-y-2">
            <Label htmlFor="konva-sample-text">示例文字</Label>
            <Textarea id="konva-sample-text" rows={3} value={text} onChange={(event) => setText(event.target.value)} />
          </div>
        </section>

        <section className="min-w-0 space-y-4" aria-labelledby="text-layout-heading">
          <h2 id="text-layout-heading" className="font-medium">
            排版设置
          </h2>
          <div className="space-y-4">
            {sliders.map(({key, label, min, max, step, unit}) => (
              <div key={key} className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span id={`konva-text-${key}`} className="font-medium">
                    {label}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {layout[key]}
                    {unit}
                  </span>
                </div>
                <Slider
                  aria-labelledby={`konva-text-${key}`}
                  min={min}
                  max={max}
                  step={step}
                  value={[layout[key]]}
                  onValueChange={(value) => {
                    const next = typeof value === 'number' ? value : value[0];
                    if (next !== undefined) setLayout((current) => ({...current, [key]: next}));
                  }}
                />
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <span id="konva-text-align" className="text-sm font-medium">
              对齐方式
            </span>
            <RadioGroup
              aria-labelledby="konva-text-align"
              className="flex flex-wrap gap-3"
              value={layout.align}
              onValueChange={(align: string) => setLayout((current) => ({...current, align}))}
            >
              {alignments.map(({value, label}) => (
                <Label key={value} className="flex items-center gap-2">
                  <RadioGroupItem value={value} aria-label={label} />
                  {label}
                </Label>
              ))}
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <span id="konva-text-wrap" className="text-sm font-medium">
              换行方式
            </span>
            <RadioGroup
              aria-labelledby="konva-text-wrap"
              className="flex flex-wrap gap-3"
              value={layout.wrap}
              onValueChange={(wrap: string) => setLayout((current) => ({...current, wrap}))}
            >
              {wrapModes.map(({value, label}) => (
                <Label key={value} className="flex items-center gap-2">
                  <RadioGroupItem value={value} aria-label={label} />
                  {label}
                </Label>
              ))}
            </RadioGroup>
          </div>

          <Label className="flex items-center gap-2">
            <Switch
              checked={layout.ellipsis}
              onCheckedChange={(ellipsis) => setLayout((current) => ({...current, ellipsis}))}
            />
            溢出时显示省略号
          </Label>
        </section>
      </div>
    </div>
  );
}
