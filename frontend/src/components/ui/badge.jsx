import * as React from 'react'
import { cva } from 'class-variance-authority'
import { cn } from '../../lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-primary/20 text-primary border border-primary/30',
        secondary: 'bg-bg-elevated text-text-secondary border border-border',
        cyan: 'bg-cyan/10 text-cyan border border-cyan/30',
        violet: 'bg-violet/10 text-violet border border-violet/30',
        success: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
        warning: 'bg-amber-500/15 text-amber-400 border border-amber-500/30',
        destructive: 'bg-red-500/15 text-red-400 border border-red-500/30',
        active: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
        sold: 'bg-red-500/15 text-red-400 border border-red-500/30',
        inactive: 'bg-gray-500/15 text-gray-400 border border-gray-500/30',
      },
    },
    defaultVariants: { variant: 'default' },
  }
)

function Badge({ className, variant, ...props }) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
