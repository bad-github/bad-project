import {useState, type CSSProperties} from 'react';
import './index.css';

const sizes = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl'] as const;
const sizeValues = ['0.75rem', '0.875rem', '1rem', '1.125rem', '1.25rem', '1.5rem', '1.875rem', '2.25rem', '3rem'];
const weights = ['regular', 'medium', 'semibold', 'bold'] as const;
const weightValues = [400, 500, 600, 700];
const leadings = ['heading', 'body', 'reading'] as const;
const leadingValues = [1.25, 1.5, 1.75];

export default function ResponsiveTypography() {
  const [sample, setSample] = useState('');
  const preview = sample.trim() ? sample : '让内容在每一种屏幕上清晰可读。';
  const [measure, setMeasure] = useState(65);

  return (
    <div className="type-demo">
      <div className="type-demo-content">
        <header className="type-demo-header">
          <p className="type-demo-intro">
            排版通过字号、字重、行高和行宽组织文字，让内容层级清晰、易于阅读。响应式排版保持根字号稳定，使用 rem
            定义文字尺寸；窄屏让正文自然换行并限制最大行宽，标题通过 clamp() 随视口宽度适度变化。
          </p>
          <nav className="type-demo-nav" aria-label="排版示例导航">
            {[
              ['scale', '字号尺度'],
              ['hierarchy', '语义层级'],
              ['weight', '字重'],
              ['leading', '行高'],
              ['measure', '正文行宽'],
              ['fluid', '流式标题'],
            ].map(([section, label]) => (
              <a key={section} href={`#type-${section}`}>
                {label}
              </a>
            ))}
          </nav>
        </header>

        <section className="type-demo-section" id="type-scale" aria-labelledby="type-scale-heading">
          <h2 id="type-scale-heading">字号尺度</h2>
          <p>固定字号按角色选用，不需要在手机上把所有文字缩小。编辑下方文字，可以同时观察字号与字重示例。</p>
          <label className="type-demo-label" htmlFor="type-sample">
            输入一段文字，对比不同字号和字重
          </label>
          <input
            id="type-sample"
            className="type-demo-input"
            value={sample}
            maxLength={120}
            placeholder="让内容在每一种屏幕上清晰可读。"
            onChange={(event) => setSample(event.target.value)}
          />
          <p className="type-demo-note">这里显示的是 rem 定义值；实际像素大小取决于用户的根字号设置。</p>
          <div className="type-demo-scale">
            {sizes.map((size, index) => (
              <div className="type-demo-scale-row" key={size}>
                <div className="type-demo-meta">
                  <code>--app-font-size-{size}</code>
                  <span>{sizeValues[index]}</span>
                </div>
                <p className="type-demo-scale-text" style={{fontSize: `var(--app-font-size-${size})`}}>
                  {preview}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="type-demo-section" id="type-hierarchy" aria-labelledby="type-hierarchy-heading">
          <h2 id="type-hierarchy-heading">语义层级</h2>
          <p>用标题、副标题、正文和辅助说明建立层级。变量名表达用途，语义标题层级仍由 HTML 决定。</p>
          <article className="type-demo-article">
            <h3>把复杂信息，排得更清楚</h3>
            <p className="type-demo-subtitle">标题突出重点，正文承载细节。</p>
            <p>适合阅读的排版不只取决于字号。清晰的层级、舒适的行高和适度的段落间距，让用户更容易理解内容。</p>
            <p className="type-demo-caption">辅助说明 · 仅用于低优先级信息，不用于主要正文。</p>
          </article>
        </section>

        <section className="type-demo-section" id="type-weight" aria-labelledby="type-weight-heading">
          <h2 id="type-weight-heading">字重</h2>
          <p>相同字号也可以通过字重建立对比。不同字体未必提供所有字重，浏览器可能选择邻近字重或合成粗体。</p>
          <div className="type-demo-weight-list">
            {weights.map((weight, index) => (
              <div className="type-demo-weight-row" key={weight}>
                <code>
                  --app-font-weight-{weight} · {weightValues[index]}
                </code>
                <p style={{fontWeight: `var(--app-font-weight-${weight})`}}>{preview}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="type-demo-section" id="type-leading" aria-labelledby="type-leading-heading">
          <h2 id="type-leading-heading">行高</h2>
          <p>下面使用相同正文，对比三种无单位行高。1.25 适合短标题，长段落通常选择更宽松的 1.5 或 1.75。</p>
          <div className="type-demo-leading-grid">
            {leadings.map((leading, index) => (
              <div className="type-demo-leading-example" key={leading}>
                <h3>
                  {['紧凑', '正文', '阅读'][index]} · {leadingValues[index]}
                </h3>
                <code>--app-leading-{leading}</code>
                <p style={{lineHeight: `var(--app-leading-${leading})`}}>
                  响应式排版的目标，是让文字在不同空间里保持易读。屏幕变窄时，优先让段落自然换行，而不是持续缩小字号。行高与每行长度需要一起考虑：较长的行通常需要更多行距，帮助视线顺利回到下一行。
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="type-demo-section" id="type-measure" aria-labelledby="type-measure-heading">
          <h2 id="type-measure-heading">正文行宽</h2>
          <p>拖动滑块改变最大行宽。正文不会超过父容器；在窄屏上，多个较大的行宽值可能看起来相同。</p>
          <div className="type-demo-range-field">
            <label htmlFor="type-measure-input">
              最大行宽: <output htmlFor="type-measure-input">{measure}ch</output>
            </label>
            <input
              id="type-measure-input"
              type="range"
              min="35"
              max="80"
              step="5"
              value={measure}
              aria-valuetext={`${measure}ch`}
              onChange={(event) => setMeasure(Number(event.target.value))}
            />
          </div>
          <div className="type-demo-reading-area">
            <article className="type-demo-reading" style={{'--type-demo-measure': `${measure}ch`} as CSSProperties}>
              <h3>为阅读保留合适的宽度</h3>
              <p>
                响应式排版的目标，是让文字在不同空间里保持易读。屏幕变窄时，优先让段落自然换行，而不是持续缩小字号。行高与每行长度需要一起考虑：较长的行通常需要更多行距，帮助视线顺利回到下一行。
              </p>
              <p>
                ch 以当前字体中数字 0 的宽度为参考，并不等于中文字符数量。65ch
                是一个起点，最终仍需结合语言、字体和实际内容判断。
              </p>
              <p className="type-demo-long-link">
                https://example.com/responsive-typography/a-very-long-unbroken-path-for-testing-text-wrapping
              </p>
            </article>
          </div>
          <p className="type-demo-note">
            这里仅改变段落容器宽度，不改变页面根字号。长链接通过 overflow-wrap 自然换行。
          </p>
        </section>

        <section className="type-demo-section" id="type-fluid" aria-labelledby="type-fluid-heading">
          <h2 id="type-fluid-heading">流式标题</h2>
          <p>拖动浏览器窗口，观察下方标题随视口宽度变化。clamp() 设定上下限，正文则保持 1rem。</p>
          <div className="type-demo-fluid-preview">
            <p className="type-demo-fluid-title">让文字适应空间</p>
            <p>标题可以随空间变化，正文依然稳定、清晰。</p>
          </div>
          <p className="type-demo-note">
            此处使用 vw，所以变化依据是整个浏览器视口，而不是侧栏展开后剩余的内容宽度。标题最小 2rem、最大 3rem。
          </p>
        </section>
      </div>
    </div>
  );
}
