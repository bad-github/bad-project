import { ThemeProvider } from '@badnpm/ui'
import { Tiptap, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { createRef, StrictMode, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, expect, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import '@workspace/tiptap-editor/styles/global.css'
import { TiptapEditor, type TiptapEditorRef } from '@workspace/tiptap-editor/components/tiptap-editor'
import { HeadingButton, HeadingShortcutBadge } from '@workspace/tiptap-editor/custom-components/ui/heading-button'
import App from '@workspace/tiptap-editor/App'

const initialContent = '<p>正文</p><h1>一级标题</h1><h2>二级标题</h2><h3>三级标题</h3>'
const levels = [1, 2, 3] as const
const buttons = levels.map((level) => page.getByRole('button', { name: `标题 ${level}`, exact: true }))

let root: Root | undefined
let container: HTMLDivElement | undefined

afterEach(() => {
  root?.unmount()
  container?.remove()
})

function mount(content: ReactNode) {
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(<StrictMode>{content}</StrictMode>)
}

async function expectActiveHeading(activeLevel?: number) {
  for (const [index, button] of buttons.entries()) {
    await expect.element(button).toHaveAttribute('aria-pressed', String(levels[index] === activeLevel))
  }
}

test.each([
  { uiVariant: 'badnpm', theme: 'light' },
  { uiVariant: 'badnpm', theme: 'dark' },
  { uiVariant: 'tiptap', theme: 'light' },
] as const)('$uiVariant highlights the heading under the caret in $theme mode', async ({ uiVariant, theme }) => {
  mount(
    <ThemeProvider defaultTheme={theme}>
      <TiptapEditor contentFormat="html" defaultValue={initialContent} initialToolbarConfig={{ uiVariant }} themeProvider={false} />
    </ThemeProvider>,
  )

  const toolbar = page.getByRole('toolbar', { name: '编辑器工具栏' })

  await page.getByText('正文', { exact: true }).click()
  await expectActiveHeading()

  for (const level of levels) {
    await page.getByRole('heading', { level }).click()
    await expectActiveHeading(level)

    const activeButton = buttons[level - 1].element()
    const inactiveButton = buttons[level % levels.length].element()
    await expect.poll(() => {
      const activeBackground = getComputedStyle(activeButton).backgroundColor
      return activeBackground !== getComputedStyle(inactiveButton).backgroundColor &&
        activeBackground !== getComputedStyle(toolbar.element()).backgroundColor
    }).toBe(true)
  }

  await page.getByText('正文', { exact: true }).click()
  await expectActiveHeading()
})

test('the demo toolbar follows keyboard navigation and heading commands', async () => {
  mount(<App />)

  await page.getByRole('heading', { level: 1 }).click()
  await expectActiveHeading(1)

  await userEvent.keyboard('{Home}{ArrowDown}')
  await expectActiveHeading(2)

  await userEvent.keyboard('{ArrowDown}')
  await expectActiveHeading(3)

  await buttons[2].click()
  await expect.element(page.getByRole('heading', { level: 3 })).not.toBeInTheDocument()
  await expectActiveHeading()
})

test('toolbar settings update heading controls and stay set when the dialog reopens', async () => {
  mount(<App />)

  const headingButton = buttons[0]
  const settingsButton = page.getByRole('button', { name: '工具栏设置' })
  const dialog = page.getByRole('dialog', { name: '工具栏设置' })
  const showText = dialog.getByRole('switch', { name: '显示按钮文字' })
  const showShortcut = dialog.getByRole('switch', { name: '显示快捷键' })
  const hideUnavailable = dialog.getByRole('switch', { name: '隐藏不可用的控件' })

  await expect.element(headingButton).not.toMatchTextContent(/标题 1/)
  await settingsButton.click()
  await expect.element(showText).not.toBeChecked()
  await expect.element(showShortcut).not.toBeChecked()
  await expect.element(hideUnavailable).not.toBeChecked()
  await showText.click()
  await showShortcut.click()
  await hideUnavailable.click()
  await userEvent.keyboard('{Escape}')

  await expect.element(headingButton).toMatchTextContent(/标题 1/)
  const shortcut = headingButton.getByText(/Ctrl|⌃/)
  await expect.element(shortcut).toHaveAttribute('data-slot', 'kbd')

  await settingsButton.click()
  await expect.element(showText).toBeChecked()
  await expect.element(showShortcut).toBeChecked()
  await expect.element(hideUnavailable).toBeChecked()
  await showText.click()
  await showShortcut.click()
  await userEvent.keyboard('{Escape}')

  await expect.element(headingButton).not.toMatchTextContent(/标题 1/)
  await expect.element(headingButton).not.toMatchTextContent(/Ctrl|⌃/)
})

test('the toolbar toggle and settings share the UI variant without resetting the editor', async () => {
  mount(<App />)

  const heading = page.getByRole('heading', { level: 2 })
  const settingsButton = page.getByRole('button', { name: '工具栏设置' })
  const dialog = page.getByRole('dialog', { name: '工具栏设置' })
  const toggle = (label: string) => page.getByRole('button', { name: `切换工具栏 UI（当前 ${label}）` })

  await heading.click()
  await userEvent.keyboard('X')
  await expectActiveHeading(2)
  await expect.element(buttons[1]).toHaveAttribute('data-slot', 'tooltip-trigger')

  await toggle('Badnpm').click()
  await expect.element(buttons[1]).toHaveAttribute('data-slot', 'tiptap-button')
  await expectActiveHeading(2)

  await settingsButton.click()
  const tiptap = dialog.getByRole('radio', { name: 'Tiptap' })
  const badnpm = dialog.getByRole('radio', { name: 'Badnpm' })
  await expect.element(tiptap).toBeChecked()
  await expect.poll(() => {
    const first = tiptap.element().getBoundingClientRect()
    const second = badnpm.element().getBoundingClientRect()
    return first.right < second.left && Math.abs(first.top - second.top) < 1
  }).toBe(true)
  await badnpm.click()
  await userEvent.keyboard('{Escape}')

  await expect.element(toggle('Badnpm')).toBeVisible()
  await expect.element(buttons[1]).toHaveAttribute('data-slot', 'tooltip-trigger')
  await expect.element(heading).toMatchTextContent(/X/)
  await expectActiveHeading(2)
})

test('the Badnpm heading button forwards native props and accepts a separate tooltip shortcut', async () => {
  const ref = createRef<HTMLButtonElement>()
  function Fixture() {
    const editor = useEditor({ extensions: [StarterKit], content: initialContent, immediatelyRender: false })
    if (!editor) return null
    return (
      <Tiptap editor={editor}>
        <HeadingButton
          ref={ref}
          level={2}
          aria-label="自定义标题按钮"
          tabIndex={0}
          tooltip="标题帮助"
          shortcutKeys="shift+x"
        >
          <HeadingShortcutBadge level={2} />
        </HeadingButton>
        <Tiptap.Content />
      </Tiptap>
    )
  }
  mount(<Fixture />)

  const button = page.getByRole('button', { name: '自定义标题按钮' })
  await expect.element(button).toHaveAttribute('tabindex', '0')
  expect(ref.current).toBe(button.element())
  await expect.element(button.getByText(/Ctrl|⌃/)).toHaveAttribute('data-slot', 'kbd')

  await button.hover()
  await expect.poll(() => document.querySelector('[data-slot="tooltip-content"]')?.textContent)
    .toContain('标题帮助')
  await expect.poll(() => document.querySelector('[data-slot="tooltip-content"] [data-slot="kbd"]')?.textContent)
    .toMatch(/Shift|⇧/)
})

test.each([
  { name: '切换主题', props: { showThemeToggle: false } },
  { name: '切换工具栏 UI（当前 Tiptap）', props: { showUiVariantToggle: false } },
  { name: '工具栏设置', props: { showToolbarSettings: false } },
])('each built-in toolbar button can be hidden independently ($name)', async ({ name, props }) => {
  mount(<TiptapEditor contentFormat="html" {...props} />)

  for (const buttonName of ['切换主题', '切换工具栏 UI（当前 Tiptap）', '工具栏设置']) {
    const button = page.getByRole('button', { name: buttonName, exact: true })
    if (buttonName === name) {
      await expect.element(button).not.toBeInTheDocument()
    } else {
      await expect.element(button).toBeVisible()
    }
  }
})

test('the editor ref exposes the package name, content commands, and live editor instance', async () => {
  const ref = createRef<TiptapEditorRef>()
  mount(<TiptapEditor contentFormat="html" ref={ref} defaultValue="<p>原文</p>" />)

  const textbox = page.getByRole('textbox', { name: '富文本编辑器' })
  await expect.element(textbox).toHaveTextContent('原文')
  const editor = ref.current?.getEditor()
  expect(editor).toBeTruthy()
  expect(ref.current?.getPackageName()).toBe('@badnpm/tiptap-editor')
  expect(ref.current?.getHTML()).toBe('<p>原文</p>')
  expect(ref.current?.setContent('<p>新内容</p>', { emitUpdate: false })).toBe(true)
  await expect.element(textbox).toHaveTextContent('新内容')
  expect(ref.current?.getJSON()).toEqual({
    type: 'doc',
    content: [{ type: 'paragraph', content: [{ type: 'text', text: '新内容' }] }],
  })
  expect(ref.current?.getEditor()).toBe(editor)
  expect(ref.current?.focus('end')).toBe(true)
  await expect.element(textbox).toHaveFocus()
})
