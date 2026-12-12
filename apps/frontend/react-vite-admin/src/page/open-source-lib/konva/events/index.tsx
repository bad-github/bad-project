import {useRef, useState} from 'react';
import type {KonvaEventObject} from 'konva/lib/Node';
import {Circle, Group, Layer, Line, Rect, Stage, Text} from 'react-konva';
import {Button, Switch} from '@badnpm/ui';
import {createColumnHelper} from '@tanstack/react-table';
import DataTable from '@/components/data-table';
import {useRemSize} from '@/hooks/use-rem-size';
import {useThemeColors} from '@/hooks/use-theme-colors';

const stageSize = {width: 760, height: 380};

type EventRecord = {
  id: number;
  target: string;
  currentTarget: string;
  input: string;
  stopped: boolean;
};

// 列定义不依赖组件状态，放在组件外复用；此表格封装的size单位为rem，而不是像素。
const columnHelper = createColumnHelper<EventRecord>();
const eventColumns = [
  columnHelper.accessor('id', {
    header: '顺序',
    size: 4,
    cell: (info) => <span className="tabular-nums">{info.getValue()}</span>,
  }),
  columnHelper.accessor('target', {
    header: () => (
      <>
        触发节点 <span className="text-muted-foreground">target</span>
      </>
    ),
    size: 10,
  }),
  columnHelper.accessor('currentTarget', {
    header: () => (
      <>
        处理节点 <span className="text-muted-foreground">currentTarget</span>
      </>
    ),
    size: 15,
  }),
  columnHelper.accessor('input', {header: '输入方式', size: 6}),
  columnHelper.display({
    id: 'propagation',
    header: '传播状态',
    size: 10,
    cell: ({row: {original: record}}) =>
      record.stopped ? '已阻止冒泡' : record.currentTarget === '画布' ? '到达画布' : '继续冒泡',
  }),
];

export default function Events() {
  const colors = useThemeColors();
  const remSize = useRemSize();
  const [stopBubble, setStopBubble] = useState(false);
  const [circleListening, setCircleListening] = useState(true);
  const [wideLineHit, setWideLineHit] = useState(false);
  const [records, setRecords] = useState<EventRecord[]>([]);
  const sequence = useRef(0);

  // KonvaEventObject是Konva的事件包装，不是React的SyntheticEvent。
  // target始终是最初命中的节点；currentTarget是当前正在执行监听器的节点；evt是原生浏览器事件。
  const recordEvent = (event: KonvaEventObject<PointerEvent>) => {
    // 冒泡过程中currentTarget会改变，因此立即复制字段值，不把可变event对象本身保存到state中。
    const record: EventRecord = {
      id: ++sequence.current,
      target: event.target.name() || event.target.getClassName(),
      currentTarget: event.currentTarget.name() || event.currentTarget.getClassName(),
      input:
        event.evt.pointerType === 'mouse'
          ? '鼠标'
          : event.evt.pointerType === 'touch'
            ? '触摸'
            : event.evt.pointerType === 'pen'
              ? '笔'
              : '其他',
      stopped: event.cancelBubble === true,
    };
    // 同一次输入会依次触发多个监听器；函数式更新保留之前的记录，并限制日志长度。
    setRecords((current) => [...current, record].slice(-20));
  };

  const clearRecords = () => {
    setRecords([]);
    sequence.current = 0;
  };

  return (
    <div className="space-y-5">
      <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
        在圆形、矩形、线条或画布空白处按下，观察同一次输入如何沿场景树冒泡。切换开关，对比命中检测与事件传播的区别。
      </p>

      <section className="min-w-0 space-y-3" aria-labelledby="events-preview-heading">
        <div className="flex flex-wrap items-center gap-4">
          <h2 id="events-preview-heading" className="font-medium">
            交互画布
          </h2>
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={stopBubble} onCheckedChange={setStopBubble} />
            阻止圆形冒泡
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={circleListening} onCheckedChange={setCircleListening} />
            圆形参与命中
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={wideLineHit} onCheckedChange={setWideLineHit} />
            扩大线条命中
          </label>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setStopBubble(false);
              setCircleListening(true);
              setWideLineHit(false);
              clearRecords();
            }}
          >
            重置示例
          </Button>
        </div>

        <div
          role="region"
          aria-label="事件传播与命中检测画布"
          aria-describedby="events-preview-help"
          tabIndex={0}
          className="bg-muted focus-visible:ring-ring w-fit max-w-full overflow-auto rounded-xl border focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          {/*
            统一监听Pointer事件，支持鼠标、触摸和笔；不同时注册click/tap等来重复记录同一次输入。
            所有图形都未命中时，Stage仍会派发事件，此时event.target就是Stage本身。
          */}
          <Stage {...stageSize} name="画布" onPointerDown={recordEvent}>
            {/* 背景关闭命中检测，让空白区域的target保持为Stage，而不是铺满画布的背景Rect。 */}
            <Layer listening={false}>
              <Rect {...stageSize} fill={colors.muted} />
            </Layer>
            {/* Layer虽与Stage同尺寸，但不会仅因点到空白区域就成为target；它接收子节点冒泡的事件。 */}
            <Layer name="图形层" onPointerDown={recordEvent}>
              {/* 装饰文字不参与命中，避免用户点到标签后，target变成文字节点。 */}
              <Text x={48} y={56} text="分组区域" fontSize={remSize} fill={colors.foreground} listening={false} />
              <Group x={48} y={100} name="分组" onPointerDown={recordEvent}>
                {/* Rect与Circle是兄弟节点。命中圆形时，事件向Group冒泡，不会传给下面的Rect。 */}
                <Rect
                  id="event-rect"
                  name="矩形"
                  width={280}
                  height={180}
                  cornerRadius={12}
                  fill={colors.card}
                  stroke={colors.border}
                  strokeWidth={1}
                  onPointerDown={recordEvent}
                />
                <Text x={24} y={24} text="矩形" fontSize={remSize} fill={colors.cardForeground} listening={false} />
                <Text
                  x={24}
                  y={144}
                  text="父组接收冒泡"
                  fontSize={remSize * 0.875}
                  fill={colors.mutedForeground}
                  listening={false}
                />
                {/* listening=false只关闭命中，圆形仍显示；该位置会改为命中下方仍可交互的矩形。 */}
                <Circle
                  id="event-circle"
                  name="圆形"
                  x={218}
                  y={92}
                  radius={44}
                  fill={colors.primary}
                  listening={circleListening}
                  onPointerDown={(event) => {
                    // cancelBubble阻止Konva场景树继续冒泡，圆形自身的监听器仍然执行。
                    // event.evt.preventDefault()用于阻止浏览器默认行为，不等同于阻止Konva冒泡。
                    if (stopBubble) event.cancelBubble = true;
                    recordEvent(event);
                  }}
                />
                <Text
                  x={174}
                  y={84}
                  width={88}
                  text="圆形"
                  align="center"
                  fontSize={remSize * 0.875}
                  fill={colors.primaryForeground}
                  listening={false}
                />
              </Group>

              <Text
                x={404}
                y={128}
                width={308}
                text="线条"
                align="center"
                fontSize={remSize}
                fill={colors.foreground}
                listening={false}
              />
              {/* 虚线框只是命中范围提示，不参与命中；实际范围由下面Line的hitStrokeWidth控制。 */}
              <Rect
                x={404}
                y={192}
                width={308}
                height={32}
                cornerRadius={16}
                stroke={colors.mutedForeground}
                strokeWidth={1}
                dash={[6, 4]}
                visible={wideLineHit}
                listening={false}
              />
              {/*
                strokeWidth控制看到的线宽；hitStrokeWidth只改变命中宽度，不会把可见线条画粗。
                auto随strokeWidth，本例默认命中宽度为2；开启后为32，方便触摸或笔输入命中细线。
              */}
              <Line
                id="event-line"
                name="线条"
                x={420}
                y={208}
                points={[0, 0, 276, 0]}
                stroke={colors.foreground}
                strokeWidth={2}
                lineCap="round"
                hitStrokeWidth={wideLineHit ? 32 : 'auto'}
                onPointerDown={recordEvent}
              />
              <Text
                x={404}
                y={256}
                width={308}
                text={`线宽：2  命中宽度：${wideLineHit ? 32 : 2}`}
                align="center"
                fontSize={remSize * 0.875}
                fill={colors.mutedForeground}
                listening={false}
              />
            </Layer>
          </Stage>
        </div>
        <p id="events-preview-help" className="text-muted-foreground text-sm leading-relaxed">
          空白区域只触发画布监听；圆形关闭命中后会穿透到下方矩形。窄屏下可横向滚动画布。
        </p>
      </section>

      <section className="min-w-0 space-y-3" aria-labelledby="events-log-heading">
        <div className="flex flex-wrap items-center gap-4">
          <h2 id="events-log-heading" className="font-medium">
            事件记录
          </h2>
          <Button variant="outline" size="sm" disabled={records.length === 0} onClick={clearRecords}>
            清空记录
          </Button>
          <span className="text-muted-foreground text-sm">每个监听器记录一行，按触发顺序排列，保留最近20条。</span>
        </div>
        <div
          role="log"
          aria-label="事件传播记录"
          aria-live="polite"
          aria-relevant="additions"
          className="min-w-0 text-sm"
        >
          <DataTable
            aria-label="事件记录表格"
            columns={eventColumns}
            data={records}
            height="20rem"
            emptyContent="暂无记录，请在画布中按下圆形、矩形、线条或空白区域。"
            // 使用日志id保持行身份稳定，避免截取最近20条后数组下标变化影响行复用。
            getRowId={(record) => String(record.id)}
          />
        </div>
      </section>
    </div>
  );
}
