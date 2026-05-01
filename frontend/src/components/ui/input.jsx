import * as React from 'react'
import { cn } from '../../lib/utils'

const Input = React.forwardRef(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        'flex h-11 w-full rounded-xl border border-border bg-bg-elevated px-4 py-2 text-sm text-text-primary placeholder:text-text-muted outline-none transition-all duration-300',
        'focus:border-primary/50 focus:ring-2 focus:ring-primary/10 focus:shadow-[0_0_15px_rgba(99,102,241,0.1)]',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Input.displayName = 'Input'

export { Input }
