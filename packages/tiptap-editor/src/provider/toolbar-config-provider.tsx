import { useMemo, useState, type ReactNode } from 'react'
import type { EditorUiVariant } from '@workspace/tiptap-editor/toolbar/types'
import { defaultToolbarConfig, ToolbarConfigContext, type ToolbarBooleanOption, type ToolbarConfig } from './toolbar-config'

type ToolbarConfigProviderProps = {
  children: ReactNode
  initialConfig?: Partial<ToolbarConfig>
}

export function ToolbarConfigProvider({ children, initialConfig }: ToolbarConfigProviderProps) {
  const [config, setConfig] = useState<ToolbarConfig>(() => ({ ...defaultToolbarConfig, ...initialConfig }))
  const value = useMemo(() => ({
    config,
    setOption(option: ToolbarBooleanOption, value: boolean) {
      setConfig((previous) => ({ ...previous, [option]: value }))
    },
    setUiVariant(variant: EditorUiVariant) {
      setConfig((previous) => ({ ...previous, uiVariant: variant }))
    },
  }), [config])

  return <ToolbarConfigContext value={value}>{children}</ToolbarConfigContext>
}
