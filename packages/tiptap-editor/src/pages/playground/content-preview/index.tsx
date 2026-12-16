import './index.css'

type ContentPreviewProps = {
  title: string
  value: unknown
  description?: string
}

export default function ContentPreview({ title, value, description }: ContentPreviewProps) {
  return (
    <section className="content-preview" aria-label={title}>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {/* 内容只作为文本展示，HTML 不会在预览区执行。 */}
      <pre><code>{typeof value === 'string' ? value : JSON.stringify(value, null, 2)}</code></pre>
    </section>
  )
}
