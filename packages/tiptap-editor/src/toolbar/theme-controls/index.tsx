import { ThemeToggle } from '@badnpm/ui'

export function ThemeControls() {
  return (
    <ThemeToggle
      aria-label="切换主题"
      size="icon-sm"
      onMouseDown={(event) => event.preventDefault()}
    />
  )
}
