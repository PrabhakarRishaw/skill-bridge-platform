import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { initials } from '@/lib/format'
import { cn } from '@/lib/utils'

export function UserAvatar({
  name,
  src,
  online,
  size = 'default',
  className,
}: {
  name: string
  src?: string
  online?: boolean
  size?: 'default' | 'sm' | 'lg'
  className?: string
}) {
  return (
    <span className="relative inline-flex shrink-0">
      <Avatar size={size} className={className}>
        {src ? <AvatarImage src={src} alt={name} /> : null}
        <AvatarFallback className="bg-secondary font-medium text-secondary-foreground">
          {initials(name)}
        </AvatarFallback>
      </Avatar>
      {online !== undefined && (
        <span
          className={cn(
            'absolute right-0 bottom-0 size-2.5 rounded-full ring-2 ring-card',
            online ? 'bg-primary' : 'bg-muted-foreground/40',
          )}
        >
          <span className="sr-only">{online ? 'Online' : 'Offline'}</span>
        </span>
      )}
    </span>
  )
}
