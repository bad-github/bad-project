import { createRef, StrictMode, useState, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import '@workspace/tiptap-editor/styles/global.css'
import { TiptapEditor, type TiptapEditorRef } from '@workspace/tiptap-editor/components/tiptap-editor'

let root: Root
let container: HTMLDivElement | undefined
const ref = createRef<TiptapEditorRef>()
const textbox = page.getByRole('textbox', { name: '富文本编辑器' })
const hiddenActions = { showThemeToggle: false, showUiVariantToggle: false, showToolbarSettings: false }

function render(content: ReactNode) {
  if (!container) {
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
  }
  root.render(<StrictMode>{content}</StrictMode>)
}

afterEach(() => {
  root.unmount()
  container?.remove()
  container = undefined
})

test('uncontrolled content reads the initial value once and emits changes only for document edits', async () => {
  const onChange = vi.fn()
  render(<TiptapEditor {...hiddenActions} ref={ref} contentFormat="html" defaultValue="<p>正文</p>" onChange={onChange} />)
  await expect.element(textbox).toHaveTextContent('正文')
  expect(onChange).not.toHaveBeenCalled()
  const editor = ref.current!.getEditor()
  await textbox.click()
  await userEvent.keyboard('{End}X')
  expect(onChange).toHaveBeenLastCalledWith('<p>正文X</p>')
  render(<TiptapEditor {...hiddenActions} ref={ref} contentFormat="html" defaultValue="<p>其他默认值</p>" onChange={onChange} />)
  await expect.element(textbox).toHaveTextContent('正文X')
  expect(ref.current!.getEditor()).toBe(editor)
  ref.current!.setContent(null)
  await expect.poll(() => onChange.mock.lastCall?.[0]).toBe(null)
})

test('controlled updates preserve the cursor and external updates do not echo onChange', async () => {
  const changes = vi.fn()
  function Form() {
    const [value, setValue] = useState<string | null>('<p>AB</p>')
    return (
      <>
        <button onClick={() => setValue('<p>回填</p>')}>回填</button>
        <button onClick={() => setValue(null)}>清空</button>
        <TiptapEditor {...hiddenActions} ref={ref} contentFormat="html" value={value} onChange={(next) => {
          changes(next)
          setValue(next)
        }} />
      </>
    )
  }
  render(<Form />)
  await expect.element(textbox).toHaveTextContent('AB')
  ref.current!.getEditor()!.commands.focus(2)
  await expect.element(textbox).toHaveFocus()
  await userEvent.keyboard('x')
  await expect.element(textbox).toHaveTextContent('AxB')
  expect(ref.current!.getEditor()!.state.selection.from).toBe(3)
  expect(changes).toHaveBeenCalledTimes(1)
  await page.getByRole('button', { name: '回填', exact: true }).click()
  await expect.element(textbox).toHaveTextContent('回填')
  expect(changes).toHaveBeenCalledTimes(1)
  await page.getByRole('button', { name: '清空', exact: true }).click()
  await expect.element(textbox).toHaveTextContent('')
  expect(changes).toHaveBeenCalledTimes(1)
})

test('controlled ref writes request an update and restore the value when the host rejects it', async () => {
  const onChange = vi.fn()
  render(<TiptapEditor {...hiddenActions} ref={ref} contentFormat="html" value="<p>原值</p>" onChange={onChange} />)
  await expect.element(textbox).toHaveTextContent('原值')
  expect(ref.current!.setContent('<p>请求值</p>', { emitUpdate: false })).toBe(true)
  expect(onChange).toHaveBeenLastCalledWith('<p>请求值</p>')
  await expect.element(textbox).toHaveTextContent('原值')
})

test('controlled undefined overrides demonstration content and accepts a later value', async () => {
  render(<TiptapEditor {...hiddenActions} ref={ref} contentFormat="html" showDemoContent value={undefined} />)
  await expect.element(textbox).toHaveTextContent('')
  render(<TiptapEditor {...hiddenActions} ref={ref} contentFormat="html" showDemoContent value="<p>加载完成</p>" />)
  await expect.element(textbox).toHaveTextContent('加载完成')
})

test('text values preserve literal tags, blank lines and spaces', async () => {
  const onChange = vi.fn()
  render(<TiptapEditor {...hiddenActions} ref={ref} contentFormat="text" defaultValue={'<b> A  B </b>\n\n末行'} onChange={onChange} />)
  await expect.element(textbox).toMatchTextContent(/末行/)
  expect(ref.current!.getEditor()!.getText({ blockSeparator: '\n' })).toBe('<b> A  B </b>\n\n末行')
  await textbox.click()
  await userEvent.keyboard('{ControlOrMeta>}{End}{/ControlOrMeta}X')
  expect(onChange.mock.lastCall?.[0]).toContain('<b> A  B </b>\n\n')
})

test('JSON values compare structurally and retain the selection on equivalent parent updates', async () => {
  const value = { type: 'doc' as const, content: [{ type: 'paragraph', content: [{ type: 'text', text: 'AB' }] }] }
  render(<TiptapEditor {...hiddenActions} ref={ref} contentFormat="json" value={value} />)
  await expect.element(textbox).toHaveTextContent('AB')
  ref.current!.getEditor()!.commands.setTextSelection(2)
  render(<TiptapEditor {...hiddenActions} ref={ref} contentFormat="json" value={structuredClone(value)} />)
  await expect.element(textbox).toHaveTextContent('AB')
  expect(ref.current!.getEditor()!.state.selection.from).toBe(2)
})

test('JSON changes emit full documents and empty paragraphs emit null', async () => {
  const onChange = vi.fn()
  render(<TiptapEditor {...hiddenActions} ref={ref} contentFormat="json" defaultValue={null} onChange={onChange} />)
  await expect.element(textbox).toHaveTextContent('')
  ref.current!.setContent({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: '正文' }] }] })
  expect(onChange).toHaveBeenLastCalledWith(ref.current!.getJSON())
  ref.current!.setContent({ type: 'doc', content: [{ type: 'paragraph' }, { type: 'paragraph' }] })
  expect(onChange).toHaveBeenLastCalledWith(null)
})

test('an invalid controlled document is reported and can be replaced with a valid value', async () => {
  render(<TiptapEditor {...hiddenActions} contentFormat="json" value={{ type: 'doc', content: [{ type: 'paragraph' }] }} />)
  await expect.element(textbox).toHaveTextContent('')
  render(<TiptapEditor {...hiddenActions} contentFormat="json" value={{ type: 'doc', content: [{ type: 'unsupportedNode' }] }} />)
  await expect.element(page.getByRole('alert')).toBeVisible()
  render(<TiptapEditor {...hiddenActions} contentFormat="json" value={{ type: 'doc', content: [{ type: 'paragraph' }] }} />)
  await expect.element(textbox).toBeVisible()
})

test('form attributes reach the editable element and update without replacing the instance', async () => {
  const onBlur = vi.fn()
  render(
    <>
      <span id="content-label">正文内容</span>
      <span id="content-error">请填写正文</span>
      <button>其他字段</button>
      <TiptapEditor {...hiddenActions} ref={ref} contentFormat="html" id="content" aria-labelledby="content-label"
        aria-describedby="content-error" aria-invalid aria-required onBlur={onBlur} defaultValue="<p>正文</p>" />
    </>,
  )
  const field = page.getByRole('textbox', { name: '正文内容' })
  await expect.element(field).toHaveAttribute('id', 'content')
  await expect.element(field).toHaveAttribute('aria-invalid', 'true')
  await expect.element(field).toHaveAttribute('aria-describedby', 'content-error')
  await expect.element(field).toHaveAttribute('aria-required', 'true')
  expect(ref.current!.nativeElement).toBe(field.element())
  ref.current!.focus()
  await expect.element(field).toHaveFocus()
  await page.getByRole('button', { name: '其他字段' }).click()
  expect(onBlur).toHaveBeenCalledTimes(1)
  expect(onBlur.mock.lastCall?.[0]).toBeInstanceOf(FocusEvent)
  const editor = ref.current!.getEditor()
  render(
    <>
      <span id="content-label">正文内容</span>
      <span id="content-error">请填写正文</span>
      <button>其他字段</button>
      <TiptapEditor {...hiddenActions} ref={ref} contentFormat="html" id="updated" aria-invalid={false} />
    </>,
  )
  await expect.element(textbox).toHaveAttribute('id', 'updated')
  await expect.element(textbox).toHaveAttribute('aria-invalid', 'false')
  await expect.element(textbox).not.toHaveAttribute('aria-describedby')
  expect(ref.current!.getEditor()).toBe(editor)
})

test('disabled prevents input and heading commands but allows external content updates', async () => {
  const onChange = vi.fn()
  render(<TiptapEditor {...hiddenActions} ref={ref} contentFormat="html" defaultValue="<p>正文</p>" onChange={onChange} disabled />)
  await expect.element(textbox).toHaveAttribute('contenteditable', 'false')
  await expect.element(textbox).toHaveAttribute('aria-disabled', 'true')
  await expect.element(textbox).toHaveAttribute('tabindex', '-1')
  await expect.element(page.getByRole('button', { name: '标题 1', exact: true })).toBeDisabled()
  expect(ref.current!.focus()).toBe(false)
  expect(onChange).not.toHaveBeenCalled()
  ref.current!.setContent('<p>程序回填</p>', { emitUpdate: false })
  await expect.element(textbox).toHaveTextContent('程序回填')
  render(<TiptapEditor {...hiddenActions} ref={ref} contentFormat="html" onChange={onChange} />)
  await expect.element(textbox).toHaveAttribute('contenteditable', 'true')
  await expect.element(page.getByRole('button', { name: '标题 1', exact: true })).toBeEnabled()
  expect(onChange).not.toHaveBeenCalled()
  await page.getByRole('button', { name: '标题 1', exact: true }).click()
  await expect.element(page.getByRole('heading', { level: 1 })).toHaveTextContent('程序回填')
})

test('a controlled form validates on blur, submits content, and resets the field', async () => {
  const submitted = vi.fn()
  function Form() {
    const [value, setValue] = useState<string | null>(null)
    const [error, setError] = useState(false)
    return (
      <form onSubmit={(event) => { event.preventDefault(); submitted(value) }} onReset={() => { setValue(null); setError(false) }}>
        <TiptapEditor {...hiddenActions} ref={ref} contentFormat="html" id="form-content" value={value} onChange={setValue}
          onBlur={() => setError(value === null)} aria-invalid={error} aria-describedby={error ? 'form-error' : undefined} />
        {error && <p id="form-error" role="alert">请填写正文</p>}
        <button type="submit">提交</button>
        <button type="reset">重置</button>
      </form>
    )
  }
  render(<Form />)
  await textbox.click()
  await page.getByRole('button', { name: '提交', exact: true }).click()
  await expect.element(page.getByRole('alert')).toHaveTextContent('请填写正文')
  await expect.element(textbox).toHaveAttribute('aria-invalid', 'true')
  await textbox.click()
  await userEvent.keyboard('正文')
  await page.getByRole('button', { name: '提交', exact: true }).click()
  expect(submitted).toHaveBeenLastCalledWith('<p>正文</p>')
  await expect.element(page.getByRole('alert')).not.toBeInTheDocument()
  await page.getByRole('button', { name: '重置', exact: true }).click()
  await expect.element(textbox).toHaveTextContent('')
})

test('controlled composition defers transformed values until composition ends', async () => {
  const changes = vi.fn()
  function Field() {
    const [value, setValue] = useState<string | null>('ab')
    return <TiptapEditor {...hiddenActions} ref={ref} contentFormat="text" value={value} onChange={(next) => {
      changes(next)
      setValue(next?.toUpperCase() ?? null)
    }} />
  }
  render(<Field />)
  await expect.element(textbox).toHaveTextContent('ab')
  const element = textbox.element()
  element.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
  expect(ref.current!.getEditor()!.view.composing).toBe(true)
  ref.current!.getEditor()!.commands.insertContentAt(3, '中')
  await expect.poll(() => changes.mock.lastCall?.[0]).toBe('ab中')
  await expect.element(textbox).toHaveTextContent('ab中')
  element.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '中' }))
  await expect.element(textbox).toHaveTextContent('AB中')
  expect(changes).toHaveBeenCalledTimes(1)
})

test('external updates received during composition apply after composition ends', async () => {
  const onChange = vi.fn()
  render(<TiptapEditor {...hiddenActions} ref={ref} contentFormat="text" value="输入中" onChange={onChange} />)
  await expect.element(textbox).toHaveTextContent('输入中')
  const element = textbox.element()
  element.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
  render(<TiptapEditor {...hiddenActions} ref={ref} contentFormat="text" id="updated-during-composition" value="外部回填" onChange={onChange} />)
  await expect.element(textbox).toHaveAttribute('id', 'updated-during-composition')
  await expect.element(textbox).toHaveTextContent('输入中')
  element.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }))
  await expect.element(textbox).toHaveTextContent('外部回填')
  expect(onChange).not.toHaveBeenCalled()
})

test('onChange can transform content without an update loop and preserves a middle caret', async () => {
  const changes = vi.fn()
  function Field() {
    const [value, setValue] = useState<string | null>('AB')
    return <TiptapEditor {...hiddenActions} ref={ref} contentFormat="text" value={value} onChange={(next) => {
      changes(next)
      setValue(next?.toUpperCase() ?? null)
    }} />
  }
  render(<Field />)
  await expect.element(textbox).toHaveTextContent('AB')
  ref.current!.focus(2)
  await expect.element(textbox).toHaveFocus()
  await userEvent.keyboard('x')
  await expect.element(textbox).toHaveTextContent('AXB')
  expect(changes).toHaveBeenCalledTimes(1)
  expect(ref.current!.getEditor()!.state.selection.from).toBe(3)
})

test('a retained handle becomes unavailable immediately after unmount with pending composition', async () => {
  render(<TiptapEditor {...hiddenActions} ref={ref} contentFormat="text" value="正文" />)
  await expect.element(textbox).toHaveTextContent('正文')
  const handle = ref.current!
  textbox.element().dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }))
  render(null)
  await expect.element(textbox).not.toBeInTheDocument()
  expect(ref.current).toBe(null)
  expect(handle.getEditor()).toBe(null)
  expect(handle.nativeElement).toBe(null)
  expect(handle.getHTML()).toBe(null)
  expect(handle.getJSON()).toBe(null)
  expect(handle.setContent('<p>卸载后</p>')).toBe(false)
  expect(handle.focus()).toBe(false)
})

test('external content shortened while focused keeps a valid text selection', async () => {
  render(<TiptapEditor {...hiddenActions} ref={ref} contentFormat="text" value="较长的原始内容" />)
  await expect.element(textbox).toHaveTextContent('较长的原始内容')
  ref.current!.focus('end')
  await expect.element(textbox).toHaveFocus()
  render(<TiptapEditor {...hiddenActions} ref={ref} contentFormat="text" value="短" />)
  await expect.element(textbox).toHaveTextContent('短')
  expect(ref.current!.getEditor()!.state.selection.from).toBe(2)
  render(<TiptapEditor {...hiddenActions} ref={ref} contentFormat="text" value={null} />)
  await expect.element(textbox).toHaveTextContent('')
  expect(ref.current!.getEditor()!.state.selection.from).toBe(1)
})
