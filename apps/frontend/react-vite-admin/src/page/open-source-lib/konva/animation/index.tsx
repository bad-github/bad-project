import {useEffect, useRef, useState} from 'react';
import Konva from 'konva';
import {Circle, Group, Layer, Line, Stage, Text} from 'react-konva';
import {useMeasure} from 'react-use';
import {Button, Slider} from '@badnpm/ui';
import {useRemSize} from '@/hooks/use-rem-size';
import {useThemeColors} from '@/hooks/use-theme-colors';

const stageSize = {width: 640, height: 384};
const track = {start: 64, end: stageSize.width - 64};
const animationY = 128;
const tweenY = 280;
const cycleDuration = 4000;
const tracks = [
  {y: animationY, label: '逐帧往返'},
  {y: tweenY, label: '单次缓动'},
];

function AnimatedNodes({
  playing,
  speed,
  tweenRight,
  fill,
}: {
  playing: boolean;
  speed: number;
  tweenRight: boolean;
  fill: string;
}) {
  const loopRef = useRef<Konva.Circle>(null);
  const tweenRef = useRef<Konva.Circle>(null);
  const elapsed = useRef(0);

  useEffect(() => {
    const node = loopRef.current;
    const layer = node?.getLayer();
    if (!playing || !node || !layer) return;

    const animation = new Konva.Animation((frame) => {
      if (!frame) return;
      // 用帧间隔累积时间，暂停或调速后都从当前位置接着运动。
      elapsed.current = (elapsed.current + frame.timeDiff * speed) % cycleDuration;
      const progress = 1 - Math.abs((2 * elapsed.current) / cycleDuration - 1);
      node.x(track.start + (track.end - track.start) * progress);
    }, layer);
    animation.start();
    return () => {
      animation.stop();
    };
  }, [playing, speed]);

  useEffect(() => {
    const node = tweenRef.current;
    const x = tweenRight ? track.end : track.start;
    if (!node || node.x() === x) return;

    // 切换目标时先清理旧 Tween，再从节点的当前位置开始新过渡。
    const tween = new Konva.Tween({
      node,
      x,
      duration: 1.2,
      easing: Konva.Easings.EaseInOut,
      onFinish: () => tween.destroy(),
    });
    tween.play();
    return () => {
      tween.destroy();
    };
  }, [tweenRight]);

  return (
    // JSX 只提供初始 x，后续由两个动画实例分别更新节点。
    <>
      <Circle ref={loopRef} name="frame-animation" x={track.start} y={animationY} radius={16} fill={fill} />
      <Circle ref={tweenRef} name="tween-animation" x={track.start} y={tweenY} radius={16} fill={fill} />
    </>
  );
}

export default function Animation() {
  const colors = useThemeColors();
  const remSize = useRemSize();
  const [canvasRef, size] = useMeasure<HTMLDivElement>();
  const scale = size.width / stageSize.width;
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [tweenRight, setTweenRight] = useState(false);
  const [resetCount, setResetCount] = useState(0);

  return (
    <div className="@container max-w-240 space-y-5">
      <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
        上方圆点可以持续往返，调速时从当前位置继续。下方圆点会缓动到指定端点。
      </p>

      <div className="grid min-w-0 gap-6 @3xl:grid-cols-[minmax(0,1fr)_16rem]">
        <section className="min-w-0 space-y-3" aria-labelledby="animation-preview-heading">
          <h2 id="animation-preview-heading" className="font-medium">
            动画预览
          </h2>
          <div className="bg-muted overflow-hidden rounded-xl border">
            <div ref={canvasRef} role="region" aria-label="节点动画画布" className="relative aspect-[5/3]">
              {scale > 0 ? (
                <div className="absolute inset-0" aria-hidden="true">
                  <Stage width={size.width} height={stageSize.height * scale} scaleX={scale} scaleY={scale}>
                    <Layer listening={false}>
                      {tracks.map(({y, label}) => (
                        <Group key={y}>
                          <Text
                            x={track.start}
                            y={y - 52}
                            text={label}
                            fontSize={remSize * 1.25}
                            fill={colors.foreground}
                          />
                          <Line
                            points={[track.start, y, track.end, y]}
                            stroke={colors.border}
                            strokeWidth={4}
                            lineCap="round"
                          />
                          <Circle x={track.start} y={y} radius={7} fill={colors.card} stroke={colors.mutedForeground} />
                          <Circle x={track.end} y={y} radius={7} fill={colors.card} stroke={colors.mutedForeground} />
                        </Group>
                      ))}
                    </Layer>
                    <Layer listening={false}>
                      <AnimatedNodes
                        key={resetCount}
                        playing={playing}
                        speed={speed}
                        tweenRight={tweenRight}
                        fill={colors.primary}
                      />
                    </Layer>
                  </Stage>
                </div>
              ) : null}
            </div>
          </div>
        </section>

        <section className="min-w-0 space-y-4" aria-labelledby="animation-settings-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="animation-settings-heading" className="font-medium">
              动画设置
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setPlaying(false);
                setSpeed(1);
                setTweenRight(false);
                setResetCount((current) => current + 1);
              }}
            >
              重置示例
            </Button>
          </div>

          <div className="space-y-3">
            <Button variant="outline" size="sm" onClick={() => setPlaying((current) => !current)}>
              {playing ? '暂停逐帧动画' : '播放逐帧动画'}
            </Button>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span id="konva-animation-speed" className="font-medium">
                  速度
                </span>
                <span className="text-muted-foreground tabular-nums">{speed}×</span>
              </div>
              <Slider
                aria-labelledby="konva-animation-speed"
                min={0.25}
                max={2}
                step={0.25}
                value={[speed]}
                onValueChange={(value) => {
                  const next = typeof value === 'number' ? value : value[0];
                  if (next !== undefined) setSpeed(next);
                }}
              />
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">
              <code>Konva.Animation</code> 根据每帧经过的时间更新位置。
            </p>
          </div>

          <div className="space-y-2 border-t pt-4">
            <Button variant="outline" size="sm" onClick={() => setTweenRight((current) => !current)}>
              {tweenRight ? '缓动到左侧' : '缓动到右侧'}
            </Button>
            <p className="text-muted-foreground text-sm leading-relaxed">
              <code>Konva.Tween</code> 在 1.2 秒内移动到目标，起步和停下时速度较慢。
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
