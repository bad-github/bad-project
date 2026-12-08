import {useRef, useState} from 'react';
import {Button, Tabs, TabsList, TabsTrigger} from '@badnpm/ui';

const modes = {
  auto: {className: 'overscroll-y-auto', description: '内层滚到底后，继续滚动可以带动外层。'},
  contain: {
    className: 'overscroll-y-contain',
    description: '内层滚到底后，继续滚动不会带动外层，但允许浏览器的边界回弹效果。',
  },
  none: {className: 'overscroll-y-none', description: '内层滚到底后，不带动外层，同时禁止浏览器的边界回弹效果。'},
};
type Mode = keyof typeof modes;

export default function OverscrollBehaviorDemo() {
  const [mode, setMode] = useState<Mode>('auto');
  const [outerTop, setOuterTop] = useState(0);
  const [innerTop, setInnerTop] = useState(0);
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  const prepare = () => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;
    // 给外层保留上下滚动空间，并确保内层处于可见位置。
    outer.scrollTop = 120;
    inner.scrollTop = inner.scrollHeight - inner.clientHeight;
    setOuterTop(Math.round(outer.scrollTop));
    setInnerTop(Math.round(inner.scrollTop));
  };

  return (
    <div className="grid min-w-0 items-start gap-6 p-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <section
        aria-label="嵌套滚动实验"
        className="bg-background text-foreground min-w-0 overflow-hidden rounded-md border"
      >
        <div className="bg-muted flex flex-wrap justify-between gap-2 border-b px-4 py-3 text-sm tabular-nums">
          <span>外层滚动位置：{outerTop}px</span>
          <span>内层滚动位置：{innerTop}px</span>
        </div>
        <div
          ref={outerRef}
          tabIndex={0}
          role="region"
          aria-label="外层滚动容器"
          className="focus-visible:outline-ring h-[28rem] overflow-y-auto overscroll-y-contain focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
          onScroll={(event) => setOuterTop(Math.round(event.currentTarget.scrollTop))}
        >
          <div className="flex h-48 flex-col justify-center gap-2 px-6">
            <h2 className="font-semibold">这是外层内容</h2>
            <p className="text-muted-foreground text-sm">如果这段内容跟着移动，说明外层正在滚动。</p>
          </div>
          <div className="border-primary/40 bg-primary/5 text-foreground mx-4 overflow-hidden rounded-md border">
            <div className="bg-primary text-primary-foreground px-4 py-3 text-sm font-medium">
              把鼠标放在下面，继续滚动
            </div>
            <div
              ref={innerRef}
              tabIndex={0}
              role="region"
              aria-label="内层滚动容器"
              style={{overscrollBehaviorY: mode}}
              className="focus-visible:outline-ring h-56 overflow-y-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
              onScroll={(event) => setInnerTop(Math.round(event.currentTarget.scrollTop))}
            >
              {Array.from({length: 12}, (_, index) => (
                <div
                  key={index}
                  className="border-primary/20 flex min-h-16 items-center border-b px-4 text-sm last:border-b-0"
                >
                  {index === 0
                    ? '内层内容 1'
                    : index === 11
                      ? '内层底部：继续向下滚动，观察外层'
                      : `内层内容 ${index + 1}`}
                </div>
              ))}
            </div>
          </div>
          <div className="flex h-96 flex-col justify-center gap-3 px-6">
            <h2 className="font-semibold">外层底部内容</h2>
            <p className="text-muted-foreground text-sm">
              auto 允许滚动传递，所以内层到底后，这部分内容可以被继续滚出来。
            </p>
            <p className="text-muted-foreground text-sm">
              contain 和 none 会把滚动留在内层。直接把鼠标移到外层，外层仍然可以正常滚动。
            </p>
          </div>
        </div>
      </section>
      <aside className="flex min-w-0 flex-col gap-4">
        <h1 className="text-lg font-semibold">overscroll-behavior</h1>
        <Tabs
          value={mode}
          onValueChange={(value) => {
            if (value === 'auto' || value === 'contain' || value === 'none') {
              setMode(value);
              prepare();
            }
          }}
        >
          <TabsList aria-label="切换 overscroll-behavior-y">
            {Object.keys(modes).map((value) => (
              <TabsTrigger key={value} value={value}>
                {value}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="flex flex-col gap-2 text-sm">
          <code className="text-primary">overscroll-behavior-y: {mode};</code>
          <code className="text-muted-foreground">Tailwind：{modes[mode].className}</code>
          <p>{modes[mode].description}</p>
        </div>

        <Button onClick={prepare}>准备测试</Button>

        <p className="text-muted-foreground text-sm">
          点击“准备测试”，再把鼠标放进主题色区域继续向下滚动，观察外层是否跟着移动。
        </p>
        <p className="text-muted-foreground text-sm">
          contain 和 none 都阻止滚动传递；none 还会禁用边界回弹。浏览器没有回弹效果时，两者看起来一样。
        </p>
      </aside>
    </div>
  );
}
