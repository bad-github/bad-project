import type { ReactNode } from 'react'
import './index.css'

export function StyleAndStructureGroup({ children }: { children: ReactNode }) {
  return (
    <div className="editor__toolbar-group" role="group" aria-label="样式与结构">
      {children}
    </div>
  )
}
