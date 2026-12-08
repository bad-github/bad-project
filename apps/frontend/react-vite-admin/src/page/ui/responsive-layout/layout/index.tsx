import {useEffect, useRef, useState, type CSSProperties} from 'react';
import './index.css';

const navigation = [
  ['breakpoints', '断点分栏'],
  ['auto-grid', '自动分栏'],
  ['wrap', '弹性换行'],
  ['spacing', '间距节奏'],
  ['sidebar', '主次布局'],
  ['shrink', '内容收缩'],
];
const products = ['设计方案', '项目进度', '数据报告', '团队协作', '资源管理', '操作记录'];
const tags = ['全部项目', '进行中', '等待审核', '本周更新', '需要我处理的事项', '已完成'];

export default function ResponsiveLayout() {
  const [width, setWidth] = useState(960);
  const [gap, setGap] = useState('1rem');
  const pageRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);

  // 工具栏换行或字体放大时同步实际高度，锚点和焦点滚动不会被遮挡。
  useEffect(() => {
    const page = pageRef.current;
    const controls = controlsRef.current;
    if (!page || !controls) return;
    const updateHeight = () => {
      page.style.setProperty('--layout-toolbar-height', `${controls.getBoundingClientRect().height}px`);
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(controls);
    return () => {
      observer.disconnect();
      page.style.removeProperty('--layout-toolbar-height');
    };
  }, []);

  return (
    <div
      ref={pageRef}
      className="layout-demo"
      style={{'--layout-preview-width': `${width}px`, '--layout-preview-gap': gap} as CSSProperties}
    >
      <div className="layout-demo-content">
        <header>
          <p className="layout-demo-intro">
            布局通过分栏、排列和间距组织页面内容。响应式布局根据可用空间调整结构：窄屏优先单列，空间充足时增加列数；容器通过弹性宽度、自动换行和最小宽度约束避免内容溢出。
          </p>
          <nav className="layout-demo-nav" aria-label="布局示例导航">
            {navigation.map(([id, label]) => (
              <a href={`#layout-${id}`} key={id}>
                {label}
              </a>
            ))}
          </nav>
        </header>

        <div className="layout-demo-controls" ref={controlsRef}>
          <div className="layout-demo-settings">
            <div className="layout-demo-field">
              <label htmlFor="layout-width">
                示例最大宽度：<output htmlFor="layout-width">{width}px</output>
              </label>
              <input
                id="layout-width"
                type="range"
                min="280"
                max="1120"
                step="20"
                value={width}
                aria-valuetext={`${width} 像素`}
                onChange={(event) => setWidth(Number(event.target.value))}
              />
            </div>
            <div className="layout-demo-field">
              <label htmlFor="layout-gap">示例间距</label>
              <select id="layout-gap" value={gap} onChange={(event) => setGap(event.target.value)}>
                <option value="0.5rem">紧凑 · 0.5rem</option>
                <option value="1rem">标准 · 1rem</option>
                <option value="1.5rem">宽松 · 1.5rem</option>
              </select>
            </div>
          </div>
          <p className="layout-demo-hint">
            滑块同时控制下方示例的最大宽度，实际宽度不会超过页面可用空间。分栏断点基于各示例容器，不依赖设备型号或侧栏状态。
          </p>
        </div>

        <section className="layout-demo-section" id="layout-breakpoints" aria-labelledby="layout-breakpoints-title">
          <h2 id="layout-breakpoints-title">断点分栏</h2>
          <p>
            用容器查询明确控制列数：小于 40rem 为单列，达到 40rem 为两列，达到 60rem 为三列。每列使用 minmax(0,
            1fr)，允许长内容收缩。
          </p>
          <div className="layout-demo-stage">
            <div className="layout-demo-breakpoint-grid">
              {products.map((name, index) => (
                <article className="layout-demo-box" key={name}>
                  <span className="layout-demo-number">{String(index + 1).padStart(2, '0')}</span>
                  <h3>{name}</h3>
                  <p>列数随可用宽度切换，内容保持自然高度。</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="layout-demo-section" id="layout-auto-grid" aria-labelledby="layout-auto-grid-title">
          <h2 id="layout-auto-grid-title">自动分栏</h2>
          <p>
            使用 auto-fit 和 minmax() 自动计算列数，每项尽量保留 14rem
            宽度。无需为每种设备单独设置断点，极窄容器中也允许缩到 100% 宽度。
          </p>
          <div className="layout-demo-stage">
            <div className="layout-demo-auto-grid">
              {products.slice(0, 4).map((name) => (
                <article className="layout-demo-box" key={name}>
                  <h3>{name}</h3>
                  <p>适合卡片列表和可重复的内容块。</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="layout-demo-section" id="layout-wrap" aria-labelledby="layout-wrap-title">
          <h2 id="layout-wrap-title">弹性换行</h2>
          <p>
            Flex
            容器开启换行，让标签和工具栏自然排列。空间不足时整项移到下一行，单项文字过长时内部也能换行，避免将整页撑宽。
          </p>
          <div className="layout-demo-stage">
            <ul className="layout-demo-tags">
              {tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
            <div className="layout-demo-toolbar">
              <p>当前范围：本周需要处理的项目与审核事项</p>
              <a href="#layout-sidebar">查看主次布局</a>
            </div>
          </div>
        </section>

        <section className="layout-demo-section" id="layout-spacing" aria-labelledby="layout-spacing-title">
          <h2 id="layout-spacing-title">间距节奏</h2>
          <p>
            用 gap 统一控制相邻元素之间的距离，避免给每个子项分别加
            margin。切换上方间距选项，观察分组关系和信息密度的变化。
          </p>
          <div className="layout-demo-stage">
            <div className="layout-demo-spacing-grid">
              {['组内保持紧凑', '区域之间留白', '间距统一维护'].map((title) => (
                <article className="layout-demo-box layout-demo-spacing-group" key={title}>
                  <h3>{title}</h3>
                  <p>标题与说明</p>
                  <p>相关内容</p>
                  <p>补充信息</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="layout-demo-section" id="layout-sidebar" aria-labelledby="layout-sidebar-title">
          <h2 id="layout-sidebar-title">主次布局</h2>
          <p>
            窄屏按阅读顺序堆叠，先显示主要内容，再显示辅助信息。达到 40rem 后改为主栏与侧栏，侧栏最多
            16rem；使用同一份内容，不因布局变化丢失信息。
          </p>
          <div className="layout-demo-stage">
            <div className="layout-demo-sidebar-grid">
              <article className="layout-demo-box">
                <h3>项目概况</h3>
                <p>主内容占据剩余空间，随着窗口或容器宽度变化自动伸缩。正文自然换行，不给区域设置固定高度。</p>
                <p>关键进度和后续计划始终保留在主内容区。</p>
              </article>
              <aside className="layout-demo-box" aria-label="项目辅助信息">
                <h3>辅助信息</h3>
                <dl>
                  <dt>负责人</dt>
                  <dd>设计团队</dd>
                  <dt>当前阶段</dt>
                  <dd>方案评审</dd>
                </dl>
              </aside>
            </div>
          </div>
        </section>

        <section className="layout-demo-section" id="layout-shrink" aria-labelledby="layout-shrink-title">
          <h2 id="layout-shrink-title">内容收缩</h2>
          <p>
            Flex 子元素设置 min-width:
            0，并允许长文字换行。固定标识保留尺寸，文件名占据剩余空间，避免默认最小宽度将父容器撑开。
          </p>
          <div className="layout-demo-stage">
            <div className="layout-demo-file layout-demo-box">
              <span className="layout-demo-file-type">PDF</span>
              <div className="layout-demo-file-info">
                <h3>responsive-layout-design-review-with-a-very-long-unbroken-filename-2026.pdf</h3>
                <p>布局适配评审资料 · 文件名完整展示，不截断关键内容。</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
