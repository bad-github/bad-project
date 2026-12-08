import {useEffect, useRef, useState, type CSSProperties} from 'react';
import './index.css';

const navigation = [
  ['fluid', '流式容器'],
  ['bounded', '最大宽度'],
  ['reading', '阅读容器'],
  ['form', '表单容器'],
  ['ratio', '比例容器'],
  ['scroll', '滚动面板'],
];
const records = Array.from({length: 12}, (_, index) => ({
  id: `记录 ${String(index + 1).padStart(2, '0')}`,
  detail: ['方案已更新，等待团队确认。', '补充了移动端适配说明。', '本次修改已完成审核。'][index % 3],
}));

export default function ResponsiveContainers() {
  const [width, setWidth] = useState(1120);
  const [panelSize, setPanelSize] = useState('md');
  const pageRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const page = pageRef.current;
    const controls = controlsRef.current;
    if (!page || !controls) return;
    const updateHeight = () =>
      page.style.setProperty('--container-toolbar-height', `${controls.getBoundingClientRect().height}px`);
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(controls);
    return () => {
      observer.disconnect();
      page.style.removeProperty('--container-toolbar-height');
    };
  }, []);

  return (
    <div className="container-demo" ref={pageRef} style={{'--container-preview-width': `${width}px`} as CSSProperties}>
      <div className="container-demo-content">
        <header>
          <p className="container-demo-intro">
            容器决定内容区域的宽度、高度、留白和溢出方式。响应式容器通常占满可用宽度，同时用最大宽度限制内容在大屏上过度拉伸；高度优先由内容决定，确有边界的面板再单独处理滚动。
          </p>
          <nav className="container-demo-nav" aria-label="容器示例导航">
            {navigation.map(([id, title]) => (
              <a key={id} href={`#container-${id}`}>
                {title}
              </a>
            ))}
          </nav>
        </header>

        <div className="container-demo-controls" ref={controlsRef}>
          <div className="container-demo-field">
            <label htmlFor="container-width">
              示例最大宽度：<output htmlFor="container-width">{width}px</output>
            </label>
            <input
              id="container-width"
              type="range"
              min="280"
              max="1280"
              step="20"
              value={width}
              aria-valuetext={`${width} 像素`}
              onChange={(event) => setWidth(Number(event.target.value))}
            />
          </div>
          <p className="container-demo-hint">
            滑块影响所有示例，实际宽度不会超过当前页面。收窄时观察容器留白、文字换行和滚动范围；表单输入不会随宽度变化而清空。
          </p>
        </div>

        <section className="container-demo-section" id="container-fluid" aria-labelledby="container-fluid-title">
          <h2 id="container-fluid-title">流式容器</h2>
          <p>
            容器宽度设为 100%，内边距包含在总宽度中。通过 border-box
            避免宽度加上内边距后溢出，不需要针对手机、平板和电脑维护三套固定尺寸。
          </p>
          <div className="container-demo-stage">
            <div className="container-demo-fluid container-demo-outline">
              <div className="container-demo-outline container-demo-box">
                <h3>内容占满剩余空间</h3>
                <p>外层保留左右留白，内部文字自然换行。缩小示例宽度，两侧仍有可辨认的间距。</p>
              </div>
            </div>
          </div>
        </section>

        <section className="container-demo-section" id="container-bounded" aria-labelledby="container-bounded-title">
          <h2 id="container-bounded-title">最大宽度</h2>
          <p>
            使用 width: 100% 配合 max-width
            与水平居中。窄屏时随父容器缩小，宽屏时达到上限后停止增长；这里借用已有面板宽度规格展示效果，并非真正的弹窗。
          </p>
          <div className="container-demo-size-field container-demo-field">
            <label htmlFor="container-panel-size">面板最大宽度</label>
            <select id="container-panel-size" value={panelSize} onChange={(event) => setPanelSize(event.target.value)}>
              <option value="sm">小 · 24rem</option>
              <option value="md">中 · 36rem</option>
              <option value="lg">大 · 48rem</option>
            </select>
          </div>
          <div className="container-demo-stage container-demo-outline container-demo-bounds">
            <article
              className={`container-demo-box container-demo-outline container-demo-bounded container-demo-bounded-${panelSize}`}
            >
              <h3>居中的内容面板</h3>
              <p>父容器比面板宽时，两侧会留出空间。父容器变窄后，面板自动适应，不产生页面横向滚动。</p>
            </article>
          </div>
        </section>

        <section className="container-demo-section" id="container-reading" aria-labelledby="container-reading-title">
          <h2 id="container-reading-title">阅读容器</h2>
          <p>
            长正文用 65ch 限制行宽，避免电脑上每行文字过长。ch 基于当前字体中数字 0
            的宽度，并不等于中文字符数量，仍需结合实际内容调整。
          </p>
          <div className="container-demo-stage">
            <article className="container-demo-reading container-demo-box container-demo-outline">
              <h3>让阅读保持舒适</h3>
              <p>
                正文容器不必铺满整块屏幕。适当限制行宽，可以减少视线从一行末尾回到下一行开头的距离。手机上容器跟随可用空间收缩，电脑上则保留合适的阅读范围。
              </p>
              <p>容器高度由内容自然撑开，增加段落、放大文字或调整窗口时，文字仍然完整展示。</p>
            </article>
          </div>
        </section>

        <section className="container-demo-section" id="container-form" aria-labelledby="container-form-title">
          <h2 id="container-form-title">表单容器</h2>
          <p>
            表单设置独立的 42rem
            最大宽度，字段占满容器。输入框使用相同的盒模型，不因为边框或内边距超出可用空间；标签、说明和输入内容都保留在同一个字段组内。
          </p>
          <div className="container-demo-stage">
            <form
              className="container-demo-form container-demo-box container-demo-outline"
              aria-label="项目资料示例"
              onSubmit={(event) => event.preventDefault()}
            >
              <div className="container-demo-field">
                <label htmlFor="container-project">项目名称</label>
                <input id="container-project" name="project" type="text" defaultValue="响应式界面示例" />
              </div>
              <div className="container-demo-field">
                <label htmlFor="container-description">项目说明</label>
                <textarea
                  id="container-description"
                  name="description"
                  rows={3}
                  defaultValue="试着输入内容，再调整上方宽度。字段会跟随容器收缩，输入状态保持不变。"
                />
              </div>
              <p className="container-demo-hint">仅用于观察容器和输入状态，不会提交或保存数据。</p>
            </form>
          </div>
        </section>

        <section className="container-demo-section" id="container-ratio" aria-labelledby="container-ratio-title">
          <h2 id="container-ratio-title">比例容器</h2>
          <p>
            使用 aspect-ratio 预留图片或视频区域的空间，让高度随宽度变化。下方分别展示 16:9 和
            1:1；没有固定高度，文字放大后若空间不足，内容仍可撑开容器。
          </p>
          <div className="container-demo-stage">
            <div className="container-demo-ratio-grid">
              <div className="container-demo-outline container-demo-ratio container-demo-ratio-wide">
                <strong>16 : 9</strong>
                <span>视频或横向封面</span>
              </div>
              <div className="container-demo-outline container-demo-ratio container-demo-ratio-square">
                <strong>1 : 1</strong>
                <span>头像或方形图片</span>
              </div>
            </div>
          </div>
        </section>

        <section className="container-demo-section" id="container-scroll" aria-labelledby="container-scroll-title">
          <h2 id="container-scroll-title">滚动面板</h2>
          <p>
            高度受限的面板采用纵向 Flex 布局，标题和底部信息留在面板内，只有记录列表滚动。中间区域设置 min-height:
            0，防止内容将面板撑高。可聚焦列表后使用方向键或翻页键滚动。
          </p>
          <div className="container-demo-stage">
            <div className="container-demo-scroll-panel container-demo-outline">
              <div className="container-demo-panel-heading">
                <h3 id="container-records-title">更新记录</h3>
              </div>
              <div
                className="container-demo-scroll-body"
                role="region"
                aria-labelledby="container-records-title"
                tabIndex={0}
              >
                <ul>
                  {records.map((record) => (
                    <li key={record.id}>
                      <strong>{record.id}</strong>
                      <p>{record.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="container-demo-panel-footer">共 12 条记录 · 仅列表区域滚动</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
