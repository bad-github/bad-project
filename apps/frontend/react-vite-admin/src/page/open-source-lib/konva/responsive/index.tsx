import {useState} from 'react';
import {useMeasure} from 'react-use';
import {Circle, Group, Layer, Line, Rect, Stage, Text} from 'react-konva';
import {Button} from '@badnpm/ui';
import {useRemSize} from '@/hooks/use-rem-size';
import {useThemeColors} from '@/hooks/use-theme-colors';

const documentSize = {width: 1000, height: 600};
const containerPresets = [
  {label: '跟随页面', className: 'h-80'},
  {label: '窄容器', className: 'h-80 max-w-sm'},
  {label: '矮容器', className: 'h-36'},
];

export default function Responsive() {
  const colors = useThemeColors();
  const remSize = useRemSize();
  const [preset, setPreset] = useState(containerPresets[0]);
  // useMeasure 监听容器内容区，切换预设或调整侧栏时也会更新。
  const [containerRef, containerSize] = useMeasure<HTMLDivElement>();
  const width = Math.floor(containerSize.width);
  const height = Math.floor(containerSize.height);
  const scale = Math.min(width / documentSize.width, height / documentSize.height);
  const displayWidth = documentSize.width * scale;
  const displayHeight = documentSize.height * scale;

  return (
    <div className="@container space-y-5">
      <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
        切换容器尺寸，观察 Stage 如何填满容器，以及固定尺寸的文档如何在其中等比缩放并居中。
      </p>

      <div className="grid min-w-0 gap-6 @5xl:grid-cols-[minmax(0,1fr)_18rem]">
        <section className="min-w-0 space-y-3" aria-labelledby="responsive-preview-heading">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="responsive-preview-heading" className="font-medium">
              画布预览
            </h2>
            <div role="group" aria-label="容器尺寸" className="flex flex-wrap gap-2">
              {containerPresets.map((option) => (
                <Button
                  key={option.label}
                  variant={preset === option ? 'secondary' : 'outline'}
                  size="sm"
                  aria-pressed={preset === option}
                  onClick={() => setPreset(option)}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </div>

          <div
            ref={containerRef}
            role="region"
            aria-label="尺寸适配画布"
            className={`bg-muted relative w-full overflow-hidden rounded-xl border ${preset.className}`}
          >
            {/* 由 CSS 决定容器尺寸，绝对定位使内部画布不参与容器布局。 */}
            {scale > 0 ? (
              <div className="absolute inset-0" aria-hidden="true">
                <Stage width={width} height={height}>
                  <Layer listening={false}>
                    {/* Stage 使用实测像素值，文档与图形使用固定逻辑尺寸。 */}
                    <Group
                      x={(width - displayWidth) / 2}
                      y={(height - displayHeight) / 2}
                      scaleX={scale}
                      scaleY={scale}
                    >
                      <Rect {...documentSize} fill={colors.card} />
                      <Text x={64} y={56} text="逻辑画板" fontSize={remSize * 2} fill={colors.cardForeground} />
                      <Line points={[64, 128, documentSize.width - 64, 128]} stroke={colors.border} strokeWidth={2} />
                      <Rect
                        x={104}
                        y={184}
                        width={320}
                        height={320}
                        stroke={colors.border}
                        strokeWidth={2}
                        dash={[12, 8]}
                      />
                      <Circle x={264} y={344} radius={136} fill={colors.chart1} />
                      <Rect x={512} y={216} width={384} height={112} cornerRadius={16} fill={colors.chart2} />
                      <Rect x={512} y={360} width={272} height={112} cornerRadius={16} fill={colors.chart3} />
                    </Group>
                  </Layer>
                </Stage>
              </div>
            ) : null}
          </div>
        </section>

        <section className="min-w-0 space-y-3" aria-labelledby="responsive-measurement-heading">
          <h2 id="responsive-measurement-heading" className="font-medium">
            当前尺寸
          </h2>
          <dl aria-live="polite" className="divide-border divide-y rounded-xl border px-4 text-sm">
            <div className="space-y-1 py-3">
              <dt className="font-medium">Stage 视口</dt>
              <dd className="tabular-nums">{scale > 0 ? `${width} × ${height} px` : '—'}</dd>
            </div>
            <div className="space-y-1 py-3">
              <dt className="font-medium">文档逻辑尺寸</dt>
              <dd className="tabular-nums">
                {documentSize.width} × {documentSize.height}
              </dd>
            </div>
            <div className="space-y-1 py-3">
              <dt className="font-medium">文档显示尺寸</dt>
              <dd className="tabular-nums">
                {scale > 0
                  ? `${Math.round(displayWidth)} × ${Math.round(displayHeight)} px（${(scale * 100).toFixed(1)}%）`
                  : '—'}
              </dd>
            </div>
          </dl>
          <p className="text-muted-foreground text-sm leading-relaxed">
            <code>ResizeObserver</code> 监听容器内容区。取宽高适配比例中较小的一个，让整个文档始终可见。
          </p>
        </section>
      </div>
    </div>
  );
}
