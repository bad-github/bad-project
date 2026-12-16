import { Button } from '@badnpm/ui'
import { useState } from 'react'
import type { EditorContentFormat } from '@workspace/tiptap-editor/components/tiptap-editor'
import DemoPanel from './demo-panel'
import { formats, modes, type DemoMode } from './example-data'
import './index.css'

export default function PlaygroundPage() {
  const [format, setFormat] = useState<EditorContentFormat>('html')
  const [mode, setMode] = useState<DemoMode>('controlled')

  return (
    <main className="playground">
      <header className="playground__header">
        <h1>编辑器组件演示</h1>
        <p>选择内容格式与数据模式，查看输入、外部回填和 ref 调用的效果。</p>
      </header>
      <div className="playground__selectors">
        <div role="group" aria-label="内容格式">
          {formats.map((item) => (
            <Button key={item.value} variant={format === item.value ? 'default' : 'outline'}
              aria-pressed={format === item.value} onClick={() => setFormat(item.value)}>
              {item.label}
            </Button>
          ))}
        </div>
        <div role="group" aria-label="数据模式">
          {modes.map((item) => (
            <Button key={item.value} variant={mode === item.value ? 'default' : 'outline'}
              aria-pressed={mode === item.value} onClick={() => setMode(item.value)}>
              {item.label}
            </Button>
          ))}
        </div>
      </div>
      {/* 格式在挂载期间不可改变；模式变化时也重新初始化，避免沿用上一种模式的内部状态。 */}
      <DemoPanel key={`${format}:${mode}`} format={format} mode={mode} />
    </main>
  )
}
