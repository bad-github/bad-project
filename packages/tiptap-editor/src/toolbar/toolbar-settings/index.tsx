import { useContext, useEffect, useId, useState } from 'react'
import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldGroup,
  FieldLabel,
  FieldTitle,
  RadioGroup,
  RadioGroupItem,
  Switch,
  Kbd,
} from '@badnpm/ui'
import { Settings2 } from 'lucide-react'
import { ToolbarConfigContext, type ToolbarBooleanOption } from '@workspace/tiptap-editor/provider/toolbar-config'
import { editorUiVariantLabels } from '../types'

const options = [
  { key: 'showText', label: '显示按钮文字' },
  { key: 'showShortcut', label: '显示快捷键' },
  { key: 'hideWhenUnavailable', label: '隐藏不可用的控件' },
] as const satisfies ReadonlyArray<{ key: ToolbarBooleanOption; label: string }>

export function ToolbarSettings() {
  const settings = useContext(ToolbarConfigContext)
  const id = useId()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!settings) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.shiftKey) return
      if (!(event.metaKey || event.ctrlKey) || event.key !== ',') return
      event.preventDefault()
      setOpen((current) => !current)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [settings])
  if (!settings) return null

  const { config, setOption, setUiVariant, resetConfig } = settings
  const shortcut = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘,' : 'Ctrl+,'

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={<Button variant="ghost" size={config.showShortcut ? 'sm' : 'icon-sm'} aria-label="工具栏设置" title="工具栏设置" />}
        onMouseDown={(event) => event.preventDefault()}
      >
        <Settings2 aria-hidden="true" />
        {config.showShortcut && <Kbd>{shortcut}</Kbd>}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>工具栏设置</DialogTitle>
        </DialogHeader>
        <FieldGroup>
          <Field orientation="horizontal">
            <FieldTitle id={`${id}-ui-variant`}>工具栏 UI</FieldTitle>
            <RadioGroup
              className="flex w-auto shrink-0 items-center gap-4"
              aria-labelledby={`${id}-ui-variant`}
              value={config.uiVariant}
              onValueChange={(value) => {
                if (value === 'tiptap' || value === 'badnpm') setUiVariant(value)
              }}
            >
              {Object.entries(editorUiVariantLabels).map(([value, label]) => (
                <Field key={value} orientation="horizontal" className="w-auto shrink-0">
                  <RadioGroupItem id={`${id}-${value}`} aria-labelledby={`${id}-${value}-label`} value={value} />
                  <FieldLabel id={`${id}-${value}-label`} htmlFor={`${id}-${value}`}>{label}</FieldLabel>
                </Field>
              ))}
            </RadioGroup>
          </Field>
          {options.map(({ key, label }) => {
            const switchId = `${id}-${key}`
            return (
              <Field key={key} orientation="horizontal">
                <FieldLabel id={`${switchId}-label`} htmlFor={switchId}>{label}</FieldLabel>
                <Switch
                  id={switchId}
                  aria-labelledby={`${switchId}-label`}
                  checked={config[key]}
                  onCheckedChange={(checked) => setOption(key, checked)}
                />
              </Field>
            )
          })}
        </FieldGroup>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={resetConfig}>恢复默认配置</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
