import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { EditorUiVariant } from '@workspace/tiptap-editor/toolbar/types'
import { defaultToolbarConfig, ToolbarConfigContext, type ToolbarBooleanOption, type ToolbarConfig } from './toolbar-config'

type ToolbarConfigProviderProps = {
  children: ReactNode
  initialConfig?: Partial<ToolbarConfig>
  storageKey?: string
}

// 逐项读取有效配置，忽略旧版本遗留字段和无效值；新增选项沿用初始化值。
function readConfig(storageKey: string, initialConfig?: Partial<ToolbarConfig>): ToolbarConfig {
  const config = { ...defaultToolbarConfig, ...initialConfig }
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return config
    const entries = saved as Record<string, unknown>
    if (entries.uiVariant === 'tiptap' || entries.uiVariant === 'badnpm') config.uiVariant = entries.uiVariant
    for (const option of ['showText', 'showShortcut', 'hideWhenUnavailable', 'autoOpenOnLinkActive'] as const) {
      if (typeof entries[option] === 'boolean') config[option] = entries[option]
    }
  } catch {
    // 存储不可用或内容损坏时，仍可正常使用工具栏。
  }
  return config
}

export function ToolbarConfigProvider({ children, initialConfig, storageKey = 'bad-tiptap-editor:toolbar' }: ToolbarConfigProviderProps) {
  const [config, setConfig] = useState<ToolbarConfig>(() => readConfig(storageKey, initialConfig))
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(config))
    } catch {
      // 存储被禁用或空间不足时，设置仍在当前实例生效。
    }
  }, [config, storageKey])
  const value = useMemo(() => ({
    config,
    setOption(option: ToolbarBooleanOption, value: boolean) {
      setConfig((previous) => ({ ...previous, [option]: value }))
    },
    setUiVariant(variant: EditorUiVariant) {
      setConfig((previous) => ({ ...previous, uiVariant: variant }))
    },
    resetConfig() {
      // 保存默认值而非删除记录，避免刷新后重新应用 initialConfig。
      setConfig({ ...defaultToolbarConfig })
    },
  }), [config])

  return <ToolbarConfigContext value={value}>{children}</ToolbarConfigContext>
}
