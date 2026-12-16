import { useMemo, useState, type ReactNode } from 'react'
import type { EditorUiVariant } from '@workspace/tiptap-editor/toolbar/types'
import { defaultToolbarConfig, ToolbarConfigContext, type ToolbarBooleanOption, type ToolbarConfig } from './toolbar-config'

type ToolbarConfigProviderProps = {
  children: ReactNode
  initialConfig?: Partial<ToolbarConfig>
  uiVariant?: EditorUiVariant
  onUiVariantChange?: (variant: EditorUiVariant) => void
}

export function ToolbarConfigProvider({ children, initialConfig, uiVariant, onUiVariantChange }: ToolbarConfigProviderProps) {
  const [config, setConfig] = useState<ToolbarConfig>(() => ({ ...defaultToolbarConfig, ...initialConfig }))
  const value = useMemo(() => ({
    config: { ...config, uiVariant: uiVariant ?? config.uiVariant },
    setOption(option: ToolbarBooleanOption, value: boolean) {
      setConfig((previous) => ({ ...previous, [option]: value }))
    },
    setUiVariant: uiVariant === undefined
      ? (variant: EditorUiVariant) => {
        setConfig((previous) => ({ ...previous, uiVariant: variant }))
        onUiVariantChange?.(variant)
      }
      : onUiVariantChange,
  }), [config, uiVariant, onUiVariantChange])

  return <ToolbarConfigContext value={value}>{children}</ToolbarConfigContext>
}
