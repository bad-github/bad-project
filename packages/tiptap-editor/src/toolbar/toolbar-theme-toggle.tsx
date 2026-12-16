import { ThemeToggle } from '@badnpm/ui'
import { useToolbarConfig } from '@workspace/tiptap-editor/provider/toolbar-config'

export function ToolbarThemeToggle() {
  const { showShortcut } = useToolbarConfig()

  return (
    <ThemeToggle
      variant="ghost"
      aria-label="切换主题"
      showShortcut={showShortcut}
      shortcutStyle={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '1.25rem',
        minWidth: '1.25rem',
        paddingInline: '0.25rem',
        borderRadius: 'calc(var(--radius) * 0.6)',
        backgroundColor: 'var(--muted)',
        color: 'var(--muted-foreground)',
        fontSize: '0.75rem',
        fontWeight: 500,
        lineHeight: '1rem',
        opacity: 1,
      }}
      size={showShortcut ? 'sm' : 'icon-sm'}
      onMouseDown={(event) => event.preventDefault()}
    />
  )
}
