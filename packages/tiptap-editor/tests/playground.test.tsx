import { StrictMode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, expect, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import '@workspace/tiptap-editor/styles/global.css'
import PlaygroundPage from '@workspace/tiptap-editor/pages/playground'

let root: Root
let container: HTMLDivElement

afterEach(() => {
  root.unmount()
  container.remove()
})

test.each(['HTML', 'JSON', 'Text'])('playground supports controlled and uncontrolled %s workflows', async (format) => {
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(<StrictMode><PlaygroundPage /></StrictMode>)

  await page.getByRole('button', { name: format, exact: true }).click()
  const editor = page.getByRole('textbox', { name: '富文本编辑器' })
  const changes = page.getByRole('region', { name: '最近一次 onChange' })
  for (const mode of ['受控', '非受控']) {
    await page.getByRole('button', { name: mode, exact: true }).click()
    await expect.element(editor).toMatchTextContent(/组件演示/)
    await expect.element(changes).toMatchTextContent(/尚未触发 onChange/)

    await page.getByRole('button', { name: mode === '受控' ? '外部回填' : 'ref 写入内容', exact: true }).click()
    await expect.element(editor).toMatchTextContent(/外部更新/)
    await expect.element(changes).toMatchTextContent(mode === '受控' ? /尚未触发 onChange/ : /外部更新/)

    await editor.click()
    await userEvent.keyboard('{End}新增内容')
    await expect.element(changes).toMatchTextContent(/新增内容/)
    if (mode === '受控') {
      await expect.element(page.getByRole('region', { name: '宿主 value' })).toMatchTextContent(/新增内容/)
    }
    await page.getByRole('button', { name: '读取 ref', exact: true }).click()
    await expect.element(page.getByRole('region', { name: 'ref 读取结果' })).toMatchTextContent(/@badnpm\/tiptap-editor/)

    await page.getByRole('button', { name: '禁用编辑', exact: true }).click()
    await expect.element(editor).toHaveAttribute('contenteditable', 'false')
    await page.getByRole('button', { name: '启用编辑', exact: true }).click()
    await page.getByRole('button', { name: '清空内容', exact: true }).click()
    await expect.element(editor).toHaveTextContent('')
    if (mode === '受控') {
      await expect.element(page.getByRole('region', { name: '宿主 value' })).toMatchTextContent(/null/)
    } else {
      await expect.element(changes).toMatchTextContent(/null/)
    }
  }
})
