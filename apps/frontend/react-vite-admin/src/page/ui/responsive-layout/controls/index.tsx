import {useEffect, useRef, useState, type CSSProperties} from 'react';
import './index.css';

const navigation = [
  ['sizes', '尺寸规格'],
  ['form', '自适应表单'],
  ['icons', '图标点击'],
  ['states', '状态反馈'],
  ['choices', '选择控件'],
  ['actions', '按钮排列'],
];
const sizes = [
  ['sm', '紧凑', '2rem'],
  ['md', '标准', '2.5rem'],
  ['lg', '宽松', '3rem'],
];
const heights: Record<string, string> = {
  auto: 'var(--app-control-min-size)',
  compact: 'var(--app-control-size-sm)',
  touch: 'var(--app-control-size-lg)',
};

export default function ResponsiveControls() {
  const [width, setWidth] = useState(960);
  const [density, setDensity] = useState('auto');
  const [iconHits, setIconHits] = useState([0, 0]);
  const [iconFeedback, setIconFeedback] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const pageRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const page = pageRef.current;
    const toolbar = toolbarRef.current;
    if (!page || !toolbar) return;
    const update = () =>
      page.style.setProperty('--controls-toolbar-height', `${toolbar.getBoundingClientRect().height}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(toolbar);
    return () => {
      observer.disconnect();
      page.style.removeProperty('--controls-toolbar-height');
    };
  }, []);

  useEffect(() => {
    if (!busy) return;
    const timer = window.setTimeout(() => {
      setBusy(false);
      setNotice('模拟操作已完成，未提交任何数据。');
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [busy]);

  function validateEmail() {
    const message = !email.trim()
      ? '请输入邮箱地址。'
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ? '邮箱格式不完整，例如 name@example.com。'
        : '';
    setError(message);
    setNotice(message ? '' : '邮箱格式检查通过，未提交任何数据。');
    if (message) emailRef.current?.focus();
  }

  return (
    <div
      className="controls-demo"
      data-density={density}
      ref={pageRef}
      style={{'--controls-preview-width': `${width}px`, '--controls-preview-height': heights[density]} as CSSProperties}
    >
      <div className="controls-demo-content">
        <header>
          <p className="controls-demo-intro">
            控件是输入、选择和执行操作的入口。响应式适配既要让控件随容器伸缩，也要保留清晰的文字、足够的点击区域和完整的交互状态；屏幕变窄时优先调整排列，不直接缩小全部控件。
          </p>
          <nav className="controls-demo-nav" aria-label="控件示例导航">
            {navigation.map(([id, title]) => (
              <a key={id} href={`#controls-${id}`}>
                {title}
              </a>
            ))}
          </nav>
        </header>

        <div className="controls-demo-toolbar" ref={toolbarRef}>
          <div className="controls-demo-settings">
            <div className="controls-demo-field">
              <label htmlFor="controls-width">
                示例最大宽度：<output htmlFor="controls-width">{width}px</output>
              </label>
              <input
                id="controls-width"
                type="range"
                min="280"
                max="1120"
                step="20"
                value={width}
                aria-valuetext={`${width} 像素`}
                onChange={(event) => setWidth(Number(event.target.value))}
              />
            </div>
            <div className="controls-demo-field">
              <label htmlFor="controls-density">通用操作尺寸</label>
              <select id="controls-density" value={density} onChange={(event) => setDensity(event.target.value)}>
                <option value="auto">自动 · 跟随输入能力</option>
                <option value="compact">紧凑 · 至少 2rem</option>
                <option value="touch">触摸 · 至少 3rem</option>
              </select>
            </div>
          </div>
          <p className="controls-demo-hint">
            尺寸切换影响通用控件，独立规格和图标点击区域保持各自定义。自动模式在存在粗指针时使用更大的最小高度，与屏幕宽度分开判断。
          </p>
          <p className="controls-demo-status" role="status" aria-atomic="true">
            {notice}
          </p>
        </div>

        <section className="controls-demo-section" id="controls-sizes" aria-labelledby="controls-sizes-title">
          <h2 id="controls-sizes-title">尺寸规格</h2>
          <p>
            同一类控件提供紧凑、标准、宽松三档最小高度。使用 min-height
            与内边距，让字体放大或标签换行时仍可撑开，不用固定高度裁切文字。
          </p>
          <div className="controls-demo-stage">
            <div className="controls-demo-size-grid">
              {sizes.map(([size, title, value]) => (
                <div className="controls-demo-size-example" data-size={size} key={size}>
                  <h3>
                    {title} · {value}
                  </h3>
                  <label htmlFor={`controls-size-${size}`}>{title}输入框</label>
                  <input id={`controls-size-${size}`} type="text" placeholder="输入内容" />
                  <button type="button" onClick={() => setNotice(`已点击${title}按钮。`)}>
                    {title}按钮
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="controls-demo-section" id="controls-form" aria-labelledby="controls-form-title">
          <h2 id="controls-form-title">自适应表单</h2>
          <p>
            字段占满容器，窄屏单列，容器达到 40rem 后并排展示关联字段。标签和提示自然换行，输入状态在调整尺寸后保持。
          </p>
          <div className="controls-demo-stage">
            <form
              className="controls-demo-form"
              aria-label="联系人表单示例"
              onSubmit={(event) => event.preventDefault()}
            >
              <div className="controls-demo-field">
                <label htmlFor="controls-name">联系人</label>
                <input id="controls-name" name="name" autoComplete="name" defaultValue="张同学" />
              </div>
              <div className="controls-demo-field">
                <label htmlFor="controls-phone">联系电话</label>
                <input
                  id="controls-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="输入联系电话"
                />
              </div>
              <div className="controls-demo-field controls-demo-full">
                <label htmlFor="controls-notes">补充说明</label>
                <textarea id="controls-notes" name="notes" rows={3} placeholder="输入较长内容，观察换行与高度变化。" />
              </div>
            </form>
          </div>
        </section>

        <section className="controls-demo-section" id="controls-icons" aria-labelledby="controls-icons-title">
          <h2 id="controls-icons-title">图标点击区域</h2>
          <p>
            两个按钮使用完全相同的 1rem
            图标，只改变外层按钮的点击区域。实线边框以内都可以点击，虚线框标出图标本身的范围；扩大点击区域不需要放大图标。
          </p>
          <div className="controls-demo-stage">
            <p className="controls-demo-hit-instruction" id="controls-hit-instruction">
              试着点击“扩大区域”按钮内、虚线框外的空白，观察点击次数是否增加。默认根字号为 16px 时，图标为 16 ×
              16px，两个按钮分别为 24 × 24px 和 48 × 48px。
            </p>
            <div className="controls-demo-hit-grid">
              {[
                ['紧凑区域', '1.5rem × 1.5rem', 'controls-demo-hit-compact'],
                ['扩大区域', '3rem × 3rem', 'controls-demo-hit-expanded'],
              ].map(([title, dimensions, className], index) => (
                <article className="controls-demo-hit-example" key={title}>
                  <h3>{title}</h3>
                  <p>图标：1rem × 1rem</p>
                  <p>点击区域：{dimensions}</p>
                  <div className="controls-demo-hit-frame">
                    <button
                      type="button"
                      className={`controls-demo-hit-button ${className}`}
                      aria-label={`测试${title}`}
                      aria-describedby="controls-hit-instruction"
                      onClick={(event) => {
                        const icon = event.currentTarget.querySelector('svg')!;
                        const rect = icon.getBoundingClientRect();
                        const insideIcon =
                          event.clientX >= rect.left &&
                          event.clientX <= rect.right &&
                          event.clientY >= rect.top &&
                          event.clientY <= rect.bottom;
                        const source = event.detail === 0 ? '键盘或辅助操作' : insideIcon ? '图标范围' : '按钮留白';
                        setIconHits((previous) =>
                          previous.map((count, position) => (position === index ? count + 1 : count))
                        );
                        setIconFeedback(`${title}：点击了${source}，已触发 ${iconHits[index] + 1} 次。`);
                      }}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                        <path d="M5 12h14M12 5v14" />
                      </svg>
                    </button>
                  </div>
                  <output>已触发：{iconHits[index]} 次</output>
                </article>
              ))}
            </div>
            <p className="controls-demo-hit-feedback" role="status" aria-atomic="true">
              {iconFeedback || '尚未点击。按钮边框外的空白不会触发操作。'}
            </p>
            <p className="controls-demo-hint">
              紧凑区域用于对照较小的操作范围；触摸操作优先采用扩大后的区域。此对比保持固定规格，不受顶部通用尺寸切换影响。
            </p>
          </div>
        </section>

        <section className="controls-demo-section" id="controls-states" aria-labelledby="controls-states-title">
          <h2 id="controls-states-title">状态反馈</h2>
          <p>
            只读、禁用、错误和加载中需要明确区分。错误提示同时使用文字与边框，不只靠颜色；加载时阻止重复触发，并提供完成反馈。可使用
            Tab 检查键盘焦点。
          </p>
          <div className="controls-demo-stage">
            <div className="controls-demo-state-grid">
              <div className="controls-demo-field">
                <label htmlFor="controls-readonly">只读 · 可以聚焦和复制</label>
                <input id="controls-readonly" readOnly value="项目编号 DEMO-001" />
              </div>
              <div className="controls-demo-field">
                <label htmlFor="controls-disabled">禁用 · 不参与操作</label>
                <input id="controls-disabled" disabled value="当前不可编辑" />
              </div>
            </div>
            <form
              className="controls-demo-validation"
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                validateEmail();
              }}
            >
              <div className="controls-demo-field">
                <label htmlFor="controls-email">邮箱地址（必填）</label>
                <input
                  id="controls-email"
                  ref={emailRef}
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'controls-email-help controls-email-error' : 'controls-email-help'}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError('');
                    setNotice('');
                  }}
                />
                <p id="controls-email-help" className="controls-demo-hint">
                  本地格式演示，例如 name@example.com，不会发送邮件。
                </p>
                {error && (
                  <p id="controls-email-error" className="controls-demo-error" role="alert">
                    {error}
                  </p>
                )}
              </div>
              <button type="submit">检查格式</button>
            </form>
            <button
              type="button"
              className="controls-demo-loading"
              disabled={busy}
              aria-busy={busy}
              onClick={() => {
                setNotice('正在模拟操作……');
                setBusy(true);
              }}
            >
              {busy ? '处理中……' : '模拟加载'}
            </button>
          </div>
        </section>

        <section className="controls-demo-section" id="controls-choices" aria-labelledby="controls-choices-title">
          <h2 id="controls-choices-title">选择控件</h2>
          <p>
            使用原生复选框、单选框和下拉框，保留浏览器的键盘行为。标签一起参与点击，选项过长可换行，不只让用户点击很小的方框。
          </p>
          <div className="controls-demo-stage">
            <div className="controls-demo-choice-grid">
              <fieldset>
                <legend>接收内容</legend>
                <label className="controls-demo-choice">
                  <input type="checkbox" name="updates" defaultChecked />
                  项目进度更新
                </label>
                <label className="controls-demo-choice">
                  <input type="checkbox" name="reviews" />
                  需要我处理的审核与协作提醒
                </label>
              </fieldset>
              <fieldset>
                <legend>接收频率</legend>
                <label className="controls-demo-choice">
                  <input type="radio" name="controls-frequency" value="daily" defaultChecked />
                  每天汇总
                </label>
                <label className="controls-demo-choice">
                  <input type="radio" name="controls-frequency" value="weekly" />
                  每周汇总
                </label>
              </fieldset>
              <div className="controls-demo-field">
                <label htmlFor="controls-channel">接收渠道</label>
                <select id="controls-channel" name="channel" defaultValue="inbox">
                  <option value="inbox">站内消息</option>
                  <option value="email">邮件通知</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        <section className="controls-demo-section" id="controls-actions" aria-labelledby="controls-actions-title">
          <h2 id="controls-actions-title">按钮排列</h2>
          <p>
            窄容器中按钮纵向铺满，达到 32rem
            后横向排列并允许换行。长按钮文字可以多行展示，不截断操作含义，也不依赖固定高度。
          </p>
          <div className="controls-demo-stage">
            <div className="controls-demo-actions">
              <button
                type="button"
                className="controls-demo-emphasis"
                onClick={() => setNotice('已确认方案，仅作本地演示。')}
              >
                确认并继续下一步
              </button>
              <button type="button" onClick={() => setNotice('已选择稍后处理，仅作本地演示。')}>
                稍后处理
              </button>
              <button type="button" onClick={() => setNotice('已取消本次演示操作。')}>
                取消
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
