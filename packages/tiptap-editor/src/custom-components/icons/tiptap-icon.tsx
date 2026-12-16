import type { ComponentPropsWithoutRef } from 'react'

export function TiptapIcon(props: ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M5 4h14M12 4v16" />
    </svg>
  )
}
