import { Star } from 'lucide-react'
import { cn } from '../../lib/utils'

export default function StarRating({ value = 0, max = 5, size = 'sm', interactive = false, onChange }) {
  const sizes = { sm: 'h-3.5 w-3.5', md: 'h-5 w-5', lg: 'h-6 w-6' }

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            sizes[size],
            'transition-colors',
            i < value ? 'fill-amber-400 text-amber-400' : 'fill-transparent text-text-muted',
            interactive && 'cursor-pointer hover:text-amber-400 hover:fill-amber-400/50'
          )}
          onClick={() => interactive && onChange?.(i + 1)}
        />
      ))}
    </div>
  )
}
