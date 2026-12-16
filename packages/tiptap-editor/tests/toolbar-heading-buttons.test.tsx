import { ThemeProvider } from '@badnpm/ui'
import { createMemoryRouter } from 'react-router'
import { Tiptap, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { createRef, StrictMode, Suspense, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import '@workspace/tiptap-editor/styles/global.css'
import { TiptapEditor, type TiptapEditorRef } from '@workspace/tiptap-editor/components/tiptap-editor'
import { HeadingButton, HeadingShortcutBadge } from '@workspace/tiptap-editor/custom-components/ui/heading-button'
import { RouterProvider } from 'react-router/dom'
import { routes } from '@workspace/tiptap-editor/router/routes'
import { getSearchRoutes } from '@workspace/tiptap-editor/router/search'
import { defaultToolbarConfig } from '@workspace/tiptap-editor/provider/toolbar-config'

const initialContent = '<p>正文</p><h1>一级标题</h1><h2>二级标题</h2><h3>三级标题</h3>'
const levels = [1, 2, 3] as const
const buttons = levels.map((level) => page.getByRole('button', { name: `标题 ${level}`, exact: true }))

let root: Root | undefined
let container: HTMLDivElement | undefined

beforeEach(() => {
  localStorage.removeItem('bad-tiptap-editor:toolbar')
  localStorage.removeItem('test:toolbar')
})

afterEach(() => {
  root?.unmount()
  container?.remove()
  localStorage.removeItem('bad-tiptap-editor:toolbar')
  localStorage.removeItem('test:toolbar')
})

function mount(content: ReactNode) {
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(<StrictMode>{content}</StrictMode>)
}

function mountRouter(router: ReturnType<typeof createMemoryRouter>) {
  mount(<Suspense fallback={null}><RouterProvider router={router} /></Suspense>)
}

async function expectActiveHeading(activeLevel?: number) {
  for (const [index, button] of buttons.entries()) {
    await expect.element(button).toHaveAttribute('aria-pressed', String(levels[index] === activeLevel))
  }
}

test('toolbar preferences survive remounts and restoring defaults stays saved', async () => {
  const editor = <TiptapEditor contentFormat="html" showRouterSearch={false}
    initialToolbarConfig={{ uiVariant: 'badnpm' }} />
  mount(editor)
  const settings = page.getByRole('button', { name: '工具栏设置' })
  const showShortcut = page.getByRole('switch', { name: '显示快捷键' })
  await settings.click()
  await showShortcut.click()
  await expect.poll(() => JSON.parse(localStorage.getItem('bad-tiptap-editor:toolbar')!).showShortcut).toBe(true)

  root!.unmount()
  container!.remove()
  mount(editor)
  await settings.click()
  await expect.element(showShortcut).toBeChecked()
  await page.getByRole('button', { name: '恢复默认配置' }).click()
  await expect.element(showShortcut).not.toBeChecked()
  await expect.element(page.getByRole('radio', { name: 'Tiptap', exact: true })).toBeChecked()
  await expect.poll(() => JSON.parse(localStorage.getItem('bad-tiptap-editor:toolbar')!)).toEqual(defaultToolbarConfig)

  root!.unmount()
  container!.remove()
  mount(editor)
  await settings.click()
  await expect.element(showShortcut).not.toBeChecked()
  await expect.element(page.getByRole('radio', { name: 'Tiptap', exact: true })).toBeChecked()
})

test.each([
  ['invalid JSON', '{broken', false],
  ['invalid fields', JSON.stringify({ uiVariant: 'unknown', showShortcut: 'true', showText: true }), false],
  ['valid preferences', JSON.stringify({ uiVariant: 'tiptap', showShortcut: true }), true],
] as const)('toolbar storage handles %s and respects an isolated key', async (_, saved, expectedShortcut) => {
  localStorage.setItem('test:toolbar', saved)
  const otherConfig = JSON.stringify({ showText: false, showShortcut: !expectedShortcut })
  localStorage.setItem('bad-tiptap-editor:toolbar', otherConfig)
  mount(<TiptapEditor contentFormat="html" showRouterSearch={false} toolbarStorageKey="test:toolbar"
    initialToolbarConfig={{ uiVariant: 'badnpm', showText: true }} />)
  await page.getByRole('button', { name: '工具栏设置' }).click()
  const showShortcut = page.getByRole('switch', { name: '显示快捷键' })
  if (expectedShortcut) await expect.element(showShortcut).toBeChecked()
  else await expect.element(showShortcut).not.toBeChecked()
  await expect.element(page.getByRole('switch', { name: '显示按钮文字' })).toBeChecked()
  await expect.element(page.getByRole('radio', { name: expectedShortcut ? 'Tiptap' : 'Badnpm', exact: true })).toBeChecked()
  expect(localStorage.getItem('bad-tiptap-editor:toolbar')).toBe(otherConfig)
})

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
  mountRouter(createMemoryRouter(routes))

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
  mountRouter(createMemoryRouter(routes))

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
  mountRouter(createMemoryRouter(routes))

  const heading = page.getByRole('textbox', { name: '富文本编辑器' }).getByRole('heading', { level: 2 })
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

test('router search filters page names and navigates with the editor prefix', async () => {
  const router = createMemoryRouter(routes, { basename: '/editor/', initialEntries: ['/editor/'] })
  mountRouter(router)
  await page.getByRole('button', { name: '搜索路由', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: '搜索路由' })
  const input = dialog.getByRole('combobox')
  await input.fill('演示')
  await expect.element(dialog.getByRole('option', { name: /组件演示/ })).toBeVisible()
  await expect.element(dialog.getByRole('option', { name: /教学公式编辑器/ })).not.toBeInTheDocument()
  await userEvent.keyboard('{Enter}')
  await expect.poll(() => router.state.location.pathname).toBe('/editor/playground')
  await expect.element(dialog).not.toBeInTheDocument()
  router.dispose()
})

test('router search can be toggled from the editor and search input with a native shortcut', async () => {
  mountRouter(createMemoryRouter(routes))
  await page.getByRole('textbox', { name: '富文本编辑器' }).click()
  await userEvent.keyboard('{ControlOrMeta>}k{/ControlOrMeta}')
  const dialog = page.getByRole('dialog', { name: '搜索路由' })
  await expect.element(dialog).toBeVisible()
  await dialog.getByRole('combobox').fill('没有这个页面')
  await expect.element(dialog.getByText('没有匹配的页面')).toBeVisible()
  await userEvent.keyboard('{ControlOrMeta>}k{/ControlOrMeta}')
  await expect.element(dialog).not.toBeInTheDocument()
})

test('showRouterSearch false hides the button and removes the shortcut', async () => {
  const router = createMemoryRouter([{ path: '/', element: <TiptapEditor contentFormat="html" showRouterSearch={false} /> }])
  mountRouter(router)
  await expect.element(page.getByRole('textbox')).toBeVisible()
  await expect.element(page.getByRole('button', { name: '搜索路由', exact: true })).not.toBeInTheDocument()
  await userEvent.keyboard('{ControlOrMeta>}k{/ControlOrMeta}')
  await expect.element(page.getByRole('dialog', { name: '搜索路由' })).not.toBeInTheDocument()
  router.dispose()
})

test('router search uses an icon button and follows showShortcut for keyboard hints', async () => {
  mountRouter(createMemoryRouter(routes))
  const search = page.getByRole('button', { name: '搜索路由', exact: true })
  await expect.element(search).toHaveTextContent('')
  await expect.element(search).toHaveAttribute('title', '搜索路由')
  await search.click()
  const dialog = page.getByRole('dialog', { name: '搜索路由' })
  await expect.element(dialog.getByText('上下切换')).toBeVisible()
  await userEvent.keyboard('{Escape}')
  await page.getByRole('button', { name: '工具栏设置', exact: true }).click()
  await page.getByRole('switch', { name: '显示快捷键' }).click()
  await userEvent.keyboard('{Escape}')
  await expect.element(search.getByText(/⌘K|Ctrl\+K/)).toHaveAttribute('data-slot', 'kbd')
  await search.click()
  await expect.element(dialog.getByText('上下切换')).toBeVisible()
  await expect.element(dialog.getByText('跳转页面')).toBeVisible()
  await expect.element(dialog.getByText('ESC')).toHaveAttribute('data-slot', 'kbd')
  expect(getComputedStyle(dialog.getByText('ESC').element()).height).toBe('20px')
  const expectedWidth = Math.min(720, window.innerWidth * (window.innerWidth >= 640 ? 0.9 : 0.92))
  await expect.poll(() => dialog.element().getBoundingClientRect().width).toBeCloseTo(expectedWidth, 0)
})

test('search entries follow route paths and metadata including nested and index routes', () => {
  expect(getSearchRoutes([
    {
      path: '/renamed',
      children: [
        { index: true, handle: { search: { label: '首页' } } },
        { path: 'nested', handle: { search: { label: '嵌套页面', keywords: ['test'] } } },
        { children: [{ path: 'child', handle: { search: { label: '布局子页面' } } }] },
      ],
    },
    { path: '/hidden' },
    { path: '/items/:id', handle: { search: { label: '动态页' } } },
    { path: '*', handle: { search: { label: '兜底页' } } },
  ])).toEqual([
    { path: '/renamed', label: '首页', keywords: [] },
    { path: '/renamed/nested', label: '嵌套页面', keywords: ['test'] },
    { path: '/renamed/child', label: '布局子页面', keywords: [] },
  ])
})

test('UI and settings shortcuts work from the editor and show hints when configured', async () => {
  mountRouter(createMemoryRouter(routes))
  const toggle = (label: string) => page.getByRole('button', { name: `切换工具栏 UI（当前 ${label}）` })
  const settings = page.getByRole('button', { name: '工具栏设置', exact: true })
  await expect.element(toggle('Badnpm')).toHaveAttribute('title', '切换工具栏 UI 到 Tiptap')
  await expect.element(settings).toHaveAttribute('title', '工具栏设置')
  await page.getByRole('textbox', { name: '富文本编辑器' }).click()
  await userEvent.keyboard('{ControlOrMeta>}{Shift>}u{/Shift}{/ControlOrMeta}')
  await expect.element(toggle('Tiptap')).toBeVisible()
  await expect.element(toggle('Tiptap')).toHaveAttribute('title', '切换工具栏 UI 到 Badnpm')
  await userEvent.keyboard('{ControlOrMeta>},{/ControlOrMeta}')
  const dialog = page.getByRole('dialog', { name: '工具栏设置' })
  await expect.element(dialog).toBeVisible()
  await expect.poll(() => dialog.element().getBoundingClientRect().width)
    .toBeCloseTo(Math.min(window.innerWidth - 32, window.innerWidth >= 640 ? 384 : window.innerWidth), 0)
  await dialog.getByRole('switch', { name: '显示快捷键' }).click()
  await userEvent.keyboard('{ControlOrMeta>},{/ControlOrMeta}')
  await expect.element(dialog).not.toBeInTheDocument()
  await expect.element(toggle('Tiptap').getByText(/⌘⇧U|Ctrl\+Shift\+U/)).toHaveAttribute('data-slot', 'kbd')
  await expect.element(settings.getByText(/⌘,|Ctrl\+,/)).toHaveAttribute('data-slot', 'kbd')
  await userEvent.keyboard('{ControlOrMeta>}{Shift>}u{/Shift}{/ControlOrMeta}')
  await expect.element(toggle('Badnpm')).toBeVisible()
})

test('hidden UI and settings buttons do not register their shortcuts', async () => {
  const ref = createRef<TiptapEditorRef>()
  mount(<TiptapEditor ref={ref} contentFormat="html" showUiVariantToggle={false} showToolbarSettings={false} />)
  await expect.element(page.getByRole('textbox')).toBeVisible()
  await userEvent.keyboard('{ControlOrMeta>},{/ControlOrMeta}')
  await expect.element(page.getByRole('dialog', { name: '工具栏设置' })).not.toBeInTheDocument()
  const event = new KeyboardEvent('keydown', { key: 'u', ctrlKey: true, shiftKey: true, bubbles: true, cancelable: true })
  window.dispatchEvent(event)
  expect(event.defaultPrevented).toBe(false)
})

test('search and settings dialogs adapt at mobile, small-screen and desktop widths', async () => {
  const originalSize = { width: window.innerWidth, height: window.innerHeight }
  mountRouter(createMemoryRouter(routes))
  try {
    for (const width of [360, 640, 1024]) {
      await page.viewport(width, 800)
      for (const [name, maxWidth] of [['搜索路由', 720], ['工具栏设置', 640]] as const) {
        await page.getByRole('button', { name, exact: true }).click()
        const dialog = page.getByRole('dialog', { name })
        const expectedWidth = name === '工具栏设置'
          ? Math.min(width - 32, width >= 640 ? 384 : width)
          : Math.min(maxWidth, width * (width >= 640 ? 0.9 : 0.92))
        await expect.poll(() => dialog.element().getBoundingClientRect().width).toBeCloseTo(expectedWidth, 0)
        const rect = dialog.element().getBoundingClientRect()
        expect(rect.left).toBeGreaterThan(0)
        expect(rect.right).toBeLessThan(width)
        expect(rect.bottom).toBeLessThanOrEqual(800)
        expect(dialog.element().scrollWidth).toBeLessThanOrEqual(dialog.element().clientWidth)
        await userEvent.keyboard('{Escape}')
      }
    }
  } finally {
    await page.viewport(originalSize.width, originalSize.height)
  }
})
