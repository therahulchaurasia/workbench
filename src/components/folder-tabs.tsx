'use client'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from '@/components/responsive-dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { ExternalLink, MoreVertical, Pencil, Plus, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'

export type FolderTab = {
  _id: string
  name: string
}

type Props = {
  folders: FolderTab[]
  selectedFolderId: string | null
  onSelect: (folderId: string) => void
  onRename?: (folderId: string, name: string) => void
  onDelete?: (folderId: string) => void
  onOpenFolder?: (folderId: string) => void
  onCreateLink?: (folderId: string) => void
}

const R = 12 // corner radius for the tab notch
const OVERLAP = 12 // how much adjacent notches overlap

// Full shape — concave notches on both bottom corners
const CLIP_SHAPE = `shape(
  from 0 100%,
  arc by var(--r) calc(-1*var(--r)) of var(--r),
  vline to var(--r),
  arc by var(--r) calc(-1*var(--r)) of var(--r) cw,
  hline to calc(100% - 2*var(--r)),
  arc by var(--r) var(--r) of var(--r) cw,
  vline to calc(100% - var(--r)),
  arc by var(--r) var(--r) of var(--r)
)`

// First tab — straight left edge (no left notch), concave notch only on right
const CLIP_SHAPE_FIRST = `shape(
  from 0 100%,
  vline to var(--r),
  arc by var(--r) calc(-1*var(--r)) of var(--r) cw,
  hline to calc(100% - 2*var(--r)),
  arc by var(--r) var(--r) of var(--r) cw,
  vline to calc(100% - var(--r)),
  arc by var(--r) var(--r) of var(--r)
)`

// Tab width bounds — flex between min and max so tabs shrink gracefully before scroll kicks in
const TAB_MIN_WIDTH = 80
const TAB_MAX_WIDTH = 160

export function FolderTabs({
  folders,
  selectedFolderId,
  onSelect,
  onRename,
  onDelete,
  onOpenFolder,
  onCreateLink,
}: Props) {
  const [renameTarget, setRenameTarget] = useState<FolderTab | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<FolderTab | null>(null)
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
  const renameInputRef = useRef<HTMLInputElement>(null)

  if (folders.length === 0) return null

  const handleRenameSubmit = () => {
    if (!renameTarget) return
    const name = renameValue.trim()
    if (!name || name === renameTarget.name) {
      setRenameTarget(null)
      return
    }
    onRename?.(renameTarget._id, name)
    setRenameTarget(null)
  }

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return
    onDelete?.(deleteTarget._id)
    setDeleteTarget(null)
  }

  return (
    <TooltipProvider delayDuration={600}>
      <div className="hidden md:block relative">
        <div
          className="relative flex items-end overflow-x-auto overflow-y-hidden pt-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          style={{ paddingRight: R + 4 }}
        >
          {folders.map((folder, i) => {
            const isActive = folder._id === selectedFolderId
            const isFirst = i === 0
            const shape = isFirst ? CLIP_SHAPE_FIRST : CLIP_SHAPE
            const isMenuOpen = menuOpenId === folder._id

            return (
              <Tooltip key={folder._id} {...(isMenuOpen ? { open: false } : {})}>
                {/* Wrapper holds layout (flex/margin/z-index) so the menu can live as a sibling
                    to the tab button — nesting <button> inside <button> is invalid HTML. */}
                <div
                  className="relative flex items-center"
                  style={
                    {
                      '--r': `${R}px`,
                      flex: `1 1 ${TAB_MAX_WIDTH}px`,
                      minWidth: TAB_MIN_WIDTH,
                      maxWidth: TAB_MAX_WIDTH,
                      marginLeft: isFirst ? 0 : -OVERLAP,
                      marginBottom: -1,
                      zIndex: isActive ? folders.length + 1 : i + 1,
                    } as React.CSSProperties
                  }
                >
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => onSelect(folder._id)}
                      className={cn(
                        'group relative flex items-center w-full h-10 text-sm font-medium whitespace-nowrap transition-colors bg-transparent cursor-pointer',
                        isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                      )}
                      style={{
                        paddingLeft: isFirst ? 12 : R + 12,
                        paddingRight: R + 12,
                      }}
                    >
                      {/* Border outline — always visible */}
                      <span
                        aria-hidden
                        className="absolute inset-0 pointer-events-none"
                        style={{ background: 'var(--border)', clipPath: shape }}
                      />
                      {/* Fill container — inset 1px so border shows as outline */}
                      <span
                        aria-hidden
                        className="absolute pointer-events-none overflow-hidden"
                        style={{
                          top: 1,
                          left: 1,
                          right: 1,
                          bottom: 0,
                          clipPath: shape,
                          background: 'var(--background)',
                        }}
                      >
                        {/* Active fill — slides up */}
                        <span
                          className="absolute inset-0"
                          style={{
                            background: 'var(--card)',
                            transform: isActive ? 'translateY(0)' : 'translateY(100%)',
                            transition: 'transform 250ms cubic-bezier(0.32, 0.72, 0, 1)',
                          }}
                        />
                      </span>

                      {/* Text */}
                      <span className="relative z-10 truncate">{folder.name}</span>
                    </button>
                  </TooltipTrigger>

                  {/* Menu — sibling of the tab button, positioned over the right edge */}
                  <div
                    className="absolute z-10"
                    style={{
                      right: 16,
                      top: '50%',
                      transform: isActive ? 'translateY(-50%)' : 'translateY(calc(-50% + 6px))',
                      opacity: isActive ? 1 : 0,
                      pointerEvents: isActive ? 'auto' : 'none',
                      background: 'var(--card)',
                      transition:
                        'opacity 250ms cubic-bezier(0.32, 0.72, 0, 1), transform 250ms cubic-bezier(0.32, 0.72, 0, 1)',
                    }}
                  >
                    <DropdownMenu
                      open={isMenuOpen}
                      onOpenChange={(o) => setMenuOpenId(o ? folder._id : null)}
                    >
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          tabIndex={isActive ? 0 : -1}
                          title="Folder options"
                          className="p-1 rounded text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        >
                          <MoreVertical className="h-3.5 w-3.5" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onSelect={() => onOpenFolder?.(folder._id)}>
                          <ExternalLink className="h-4 w-4" />
                          Go to page
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={() => {
                            setRenameValue(folder.name)
                            setRenameTarget(folder)
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                          Rename
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => onCreateLink?.(folder._id)}>
                          <Plus className="h-4 w-4" />
                          Create link here
                        </DropdownMenuItem>
                        <DropdownMenuItem variant="destructive" onSelect={() => setDeleteTarget(folder)}>
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                <TooltipContent side="bottom" align="center">
                  {folder.name}
                </TooltipContent>
              </Tooltip>
            )
          })}
          <div className="shrink-0 w-6" />
        </div>
      </div>

      {/* Rename dialog */}
      <ResponsiveDialog open={!!renameTarget} onOpenChange={(o) => !o && setRenameTarget(null)}>
        <ResponsiveDialogContent maxWidth="md">
          <ResponsiveDialogHeader>
            <ResponsiveDialogTitle>Rename folder</ResponsiveDialogTitle>
            <ResponsiveDialogDescription>Give this folder a new name.</ResponsiveDialogDescription>
          </ResponsiveDialogHeader>
          <div className="px-4">
            <Input
              ref={renameInputRef}
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              placeholder="Folder name"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleRenameSubmit()
                }
              }}
            />
          </div>
          <ResponsiveDialogFooter className="flex-row justify-end">
            <Button variant="outline" onClick={() => setRenameTarget(null)}>
              Cancel
            </Button>
            <Button onClick={handleRenameSubmit} disabled={!renameValue.trim()}>
              Rename
            </Button>
          </ResponsiveDialogFooter>
        </ResponsiveDialogContent>
      </ResponsiveDialog>

      {/* Delete confirm */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &ldquo;{deleteTarget?.name}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              Links inside will be moved out of the folder. They won&apos;t be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete folder
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </TooltipProvider>
  )
}
