'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  ResponsiveDialog,
  ResponsiveDialogClose,
  ResponsiveDialogContainer,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from '@/components/responsive-dialog'
import { FolderTabs, type FolderTab } from '@/components/folder-tabs'
import { FolderTabPanel, type MockLink, type MockTag } from '@/components/folder-tab-panel'

const initialFolders: FolderTab[] = [
  { _id: 'f1', name: 'Launch' },
  { _id: 'f2', name: 'Campaigns' },
  { _id: 'f3', name: 'Press' },
  { _id: 'f4', name: 'Personal' },
]

const tagDefs: MockTag[] = [
  { _id: 't1', name: 'social', color: '#7c3aed' },
  { _id: 't2', name: 'paid', color: '#16a34a' },
  { _id: 't3', name: 'newsletter', color: '#0891b2' },
  { _id: 't4', name: 'utm', color: '#ea580c' },
]

const initialLinksByFolder: Record<string, MockLink[]> = {
  f1: [
    {
      _id: 'l1',
      shortLink: 'be.cr/launch-x',
      destinationUrl: 'https://example.com/product/launch',
      title: 'Product launch landing',
      tags: ['t1', 't2'],
      clicks: 2418,
    },
    {
      _id: 'l2',
      shortLink: 'be.cr/teaser',
      destinationUrl: 'https://example.com/teaser',
      title: 'Teaser video',
      tags: ['t1'],
      clicks: 932,
    },
    {
      _id: 'l3',
      shortLink: 'be.cr/waitlist',
      destinationUrl: 'https://example.com/waitlist',
      title: 'Waitlist signup',
      tags: ['t3'],
      clicks: 1764,
    },
    {
      _id: 'l4',
      shortLink: 'be.cr/launch-pr',
      destinationUrl: 'https://techcrunch.com/coverage',
      title: 'TechCrunch coverage',
      clicks: 411,
    },
  ],
  f2: [
    {
      _id: 'l5',
      shortLink: 'be.cr/spring',
      destinationUrl: 'https://example.com/spring-campaign',
      title: 'Spring campaign — paid social',
      tags: ['t2', 't4'],
      clicks: 5021,
    },
    {
      _id: 'l6',
      shortLink: 'be.cr/q4-promo',
      destinationUrl: 'https://example.com/q4',
      title: 'Q4 promo bundle',
      tags: ['t2'],
      clicks: 3340,
    },
  ],
  f3: [
    {
      _id: 'l7',
      shortLink: 'be.cr/forbes',
      destinationUrl: 'https://forbes.com/sites/...',
      title: 'Forbes feature',
      clicks: 218,
    },
    {
      _id: 'l8',
      shortLink: 'be.cr/podcast',
      destinationUrl: 'https://example.com/podcast-ep-42',
      title: 'Podcast episode 42',
      tags: ['t3'],
      clicks: 1102,
    },
    {
      _id: 'l9',
      shortLink: 'be.cr/youtube-int',
      destinationUrl: 'https://youtube.com/watch?v=xyz',
      title: 'YouTube interview',
      tags: ['t1'],
      clicks: 8730,
    },
    {
      _id: 'l10',
      shortLink: 'be.cr/blog-post',
      destinationUrl: 'https://example.com/blog/announce',
      title: 'Announcement blog',
      clicks: 642,
    },
    {
      _id: 'l11',
      shortLink: 'be.cr/medium',
      destinationUrl: 'https://medium.com/@author/post',
      title: 'Medium cross-post',
      clicks: 119,
    },
  ],
  f4: [
    {
      _id: 'l12',
      shortLink: 'be.cr/portfolio',
      destinationUrl: 'https://yoursite.dev',
      title: 'Portfolio',
      clicks: 73,
    },
  ],
}

export default function Home() {
  const [open, setOpen] = useState(false)
  const [folders, setFolders] = useState<FolderTab[]>(initialFolders)
  const [linksByFolder, setLinksByFolder] = useState(initialLinksByFolder)
  const [selectedFolderId, setSelectedFolderId] = useState<string>('f1')

  const handleRename = (folderId: string, name: string) => {
    setFolders((prev) => prev.map((f) => (f._id === folderId ? { ...f, name } : f)))
  }

  const handleDelete = (folderId: string) => {
    setFolders((prev) => {
      const next = prev.filter((f) => f._id !== folderId)
      if (selectedFolderId === folderId && next.length > 0) {
        setSelectedFolderId(next[0]._id)
      }
      return next
    })
  }

  const activeLinks = linksByFolder[selectedFolderId] ?? []

  return (
    <div className="flex flex-1 flex-col items-center bg-zinc-50 dark:bg-black">
      <main className="flex w-full max-w-3xl flex-col gap-16 px-6 py-24 sm:px-10">
        {/* ───────────────────────────────────────────── */}
        {/* ResponsiveDialog */}
        {/* ───────────────────────────────────────────── */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-semibold tracking-tight">ResponsiveDialog</h2>
            <p className="text-muted-foreground">
              One dialog, two layouts. Centered modal on desktop, bottom sheet on mobile. Resize the
              window across the 640px breakpoint while it&apos;s open. On a real phone, focus an
              input — the sheet expands up to the top of the screen as the keyboard takes over.
            </p>
          </div>

          <div>
            <Button onClick={() => setOpen(true)}>Open dialog</Button>
          </div>
        </section>

        {/* ───────────────────────────────────────────── */}
        {/* FolderTabs + FolderTabPanel */}
        {/* ───────────────────────────────────────────── */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-semibold tracking-tight">Folder tabs + panel</h2>
            <p className="text-muted-foreground">
              Notched tabs cut with CSS{' '}
              <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">clip-path: shape()</code>{' '}
              — adjacent tabs interlock via overlapping concave corners. Active tab z-stacks above
              the rest and reveals a context menu (rename uses the dialog above; delete uses an
              alert dialog). Click between tabs to see the panel transition: shared rows crossfade
              in place, surplus rows in the outgoing folder collapse with a bottom-up stagger, new
              rows in the incoming folder grow with a top-down stagger.
            </p>
          </div>

          <div>
            <FolderTabs
              folders={folders}
              selectedFolderId={selectedFolderId}
              onSelect={setSelectedFolderId}
              onRename={handleRename}
              onDelete={handleDelete}
              onOpenFolder={(id) => console.log('open folder', id)}
              onCreateLink={(id) => console.log('create link in', id)}
            />
            <FolderTabPanel folderId={selectedFolderId} links={activeLinks} tags={tagDefs} />
          </div>
        </section>
      </main>

      {/* Dialog instance — lives outside the section so the portal mounts at the body */}
      <ResponsiveDialog open={open} onOpenChange={setOpen}>
        <ResponsiveDialogContent maxWidth="lg">
          <ResponsiveDialogHeader>
            <ResponsiveDialogTitle>Why this is interesting</ResponsiveDialogTitle>
            <ResponsiveDialogDescription>
              Three problems solved in one component.
            </ResponsiveDialogDescription>
          </ResponsiveDialogHeader>

          <ResponsiveDialogContainer className="px-4 pb-4">
            <div className="space-y-4 text-sm leading-6">
              <p>
                <strong>1. Layout swap on resize.</strong> A media query flips the dialog between
                centered modal and bottom sheet. The transition isn&apos;t a cut — children blur
                and scale while the container slides between positions, with directional delays so
                the move sequence reads naturally either way.
              </p>
              <p>
                <strong>2. Mobile open is composited.</strong> The open keyframe drives only{' '}
                <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">transform</code> +{' '}
                <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">opacity</code>.
                The resize transition is gated behind a data attribute, so it doesn&apos;t fight
                the open animation. Zero React commits land during the 500ms open window — the
                keyboard-inset hook waits until the animation has settled before attaching its
                VisualViewport listener.
              </p>
              <p>
                <strong>3. Keyboard-aware sheet.</strong> When the on-screen keyboard opens, a CSS
                variable holds the inset height in pixels. The sheet&apos;s{' '}
                <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">max-height</code>{' '}
                is{' '}
                <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
                  calc(100dvh - max(3.5rem, var(--rd-keyboard-inset)))
                </code>{' '}
                — when the keyboard demands more room than the 3.5rem top buffer would have given,
                the sheet expands up to the top of the screen instead of getting clipped.
              </p>
              <p className="text-muted-foreground">
                Pure CSS animations + one CSS variable from JS. No motion library, no per-frame
                pixel writes. The layout stays on the compositor.
              </p>
            </div>
          </ResponsiveDialogContainer>

          <ResponsiveDialogFooter>
            <ResponsiveDialogClose asChild>
              <Button variant="outline">Close</Button>
            </ResponsiveDialogClose>
            <Button onClick={() => setOpen(false)}>Got it</Button>
          </ResponsiveDialogFooter>
        </ResponsiveDialogContent>
      </ResponsiveDialog>
    </div>
  )
}
