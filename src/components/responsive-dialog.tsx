'use client'

import * as DialogPrimitive from '@radix-ui/react-dialog'
import { XIcon } from 'lucide-react'
import * as React from 'react'

import { cn } from '@/lib/utils'

type ResponsiveDialogMaxWidth = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | 'full'

const maxWidthMap: Record<ResponsiveDialogMaxWidth, string> = {
  sm: '24rem',
  md: '28rem',
  lg: '32rem',
  xl: '36rem',
  '2xl': '42rem',
  '3xl': '48rem',
  '4xl': '56rem',
  full: 'calc(100vw - 2rem)',
}

function ResponsiveDialog({ ...props }: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="responsive-dialog" {...props} />
}

function ResponsiveDialogTrigger({ ...props }: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="responsive-dialog-trigger" {...props} />
}

function ResponsiveDialogClose({ ...props }: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="responsive-dialog-close" {...props} />
}

function ResponsiveDialogPortal({ ...props }: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="responsive-dialog-portal" {...props} />
}

function ResponsiveDialogOverlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="responsive-dialog-overlay"
      className={cn('rd-overlay fixed inset-0 z-50 bg-black/50', className)}
      {...props}
    />
  )
}

function useResponsiveLayout() {
  const getLayout = (): 'mobile' | 'desktop' => {
    if (typeof window === 'undefined') return 'desktop'
    return window.matchMedia('(min-width: 640px)').matches ? 'desktop' : 'mobile'
  }
  const [layout, setLayout] = React.useState<'mobile' | 'desktop'>(getLayout)
  const [direction, setDirection] = React.useState<'none' | 'to-mobile' | 'to-desktop'>('none')
  const directionTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    const mql = window.matchMedia('(min-width: 640px)')
    setLayout(mql.matches ? 'desktop' : 'mobile')
    const onChange = () => {
      const next: 'mobile' | 'desktop' = mql.matches ? 'desktop' : 'mobile'
      setLayout((prev) => {
        if (prev !== next) {
          setDirection(next === 'mobile' ? 'to-mobile' : 'to-desktop')
          if (directionTimerRef.current) clearTimeout(directionTimerRef.current)
          directionTimerRef.current = setTimeout(() => setDirection('none'), 720)
        }
        return next
      })
    }
    mql.addEventListener('change', onChange)
    return () => {
      mql.removeEventListener('change', onChange)
      if (directionTimerRef.current) clearTimeout(directionTimerRef.current)
    }
  }, [])

  return { layout, direction }
}

/**
 * Track on-screen keyboard height via VisualViewport. iOS Safari and Android Chrome
 * don't reposition fixed elements when the keyboard opens — we read the inset and
 * apply it via CSS var so the sheet shifts up.
 */
function useKeyboardInset(enabled: boolean): number {
  const [inset, setInset] = React.useState(0)

  React.useEffect(() => {
    if (!enabled) {
      setInset(0)
      return
    }
    if (typeof window === 'undefined' || !window.visualViewport) return

    const vv = window.visualViewport
    let raf = 0

    const update = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const next = Math.max(0, window.innerHeight - vv.height - vv.offsetTop)
        setInset(next)
      })
    }

    update()
    vv.addEventListener('resize', update)
    vv.addEventListener('scroll', update)
    return () => {
      cancelAnimationFrame(raf)
      vv.removeEventListener('resize', update)
      vv.removeEventListener('scroll', update)
    }
  }, [enabled])

  return inset
}

/**
 * Defer "open" gating past the open animation so keyboard-inset listeners
 * don't attach mid-anim (each setState during the animation = jank on weak devices).
 */
function useKeyboardEnabled(ref: React.RefObject<HTMLElement | null>, layout: 'mobile' | 'desktop'): boolean {
  const [enabled, setEnabled] = React.useState(false)

  React.useEffect(() => {
    const el = ref.current
    if (!el || layout !== 'mobile') {
      setEnabled(false)
      return
    }
    let timer: ReturnType<typeof setTimeout> | null = null
    const sync = () => {
      const open = el.getAttribute('data-state') === 'open'
      if (timer) {
        clearTimeout(timer)
        timer = null
      }
      if (open) {
        timer = setTimeout(() => setEnabled(true), 540)
      } else {
        setEnabled(false)
      }
    }
    sync()
    const mo = new MutationObserver(sync)
    mo.observe(el, { attributes: true, attributeFilter: ['data-state'] })
    return () => {
      mo.disconnect()
      if (timer) clearTimeout(timer)
    }
  }, [ref, layout])

  return enabled
}

function ResponsiveDialogContent({
  className,
  children,
  showCloseButton = true,
  maxWidth = '2xl',
  style: styleProp,
  onOpenAutoFocus,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean
  maxWidth?: ResponsiveDialogMaxWidth
}) {
  const { layout, direction } = useResponsiveLayout()
  const contentRef = React.useRef<HTMLDivElement>(null)
  const keyboardEnabled = useKeyboardEnabled(contentRef, layout)
  const keyboardInset = useKeyboardInset(keyboardEnabled)

  const style: React.CSSProperties = {
    ...styleProp,
    maxWidth: layout === 'mobile' ? '100vw' : maxWidthMap[maxWidth],
    ['--rd-keyboard-inset' as string]: `${keyboardInset}px`,
  }

  const handleOpenAutoFocus = (event: Event) => {
    if (onOpenAutoFocus) {
      onOpenAutoFocus(event)
      return
    }
    event.preventDefault()
    contentRef.current?.focus({ preventScroll: true })
  }

  return (
    <ResponsiveDialogPortal>
      <ResponsiveDialogOverlay />
      <DialogPrimitive.Content
        ref={contentRef}
        tabIndex={-1}
        onOpenAutoFocus={handleOpenAutoFocus}
        data-slot="responsive-dialog-content"
        data-layout={layout}
        data-direction={direction}
        style={style}
        className={cn(
          'rd-content z-50 flex flex-col gap-4 overflow-hidden border bg-background shadow-lg outline-none',
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="responsive-dialog-close-button"
            className="absolute top-5 right-4 cursor-pointer rounded-xs opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </ResponsiveDialogPortal>
  )
}

function ResponsiveDialogHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="responsive-dialog-header"
      className={cn('flex flex-col gap-1.5 p-4 text-center sm:text-left border-b', className)}
      {...props}
    />
  )
}

function ResponsiveDialogFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="responsive-dialog-footer"
      className={cn('mt-auto flex flex-col gap-2 p-4 sm:flex-row sm:justify-end border-t', className)}
      {...props}
    />
  )
}

function ResponsiveDialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="responsive-dialog-title"
      className={cn('text-foreground font-semibold', className)}
      {...props}
    />
  )
}

function ResponsiveDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="responsive-dialog-description"
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
  )
}

function ResponsiveDialogContainer({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="responsive-dialog-container"
      className={cn(
        'mx-auto flex w-full flex-1 flex-col gap-4 overflow-y-auto px-0 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-thumb]:rounded-full',
        className,
      )}
      {...props}
    />
  )
}

export {
  ResponsiveDialog,
  ResponsiveDialogClose,
  ResponsiveDialogContainer,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogOverlay,
  ResponsiveDialogPortal,
  ResponsiveDialogTitle,
  ResponsiveDialogTrigger,
}
