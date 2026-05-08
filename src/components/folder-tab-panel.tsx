'use client'

import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'

export type MockTag = {
  _id: string
  name: string
  color?: string
}

export type MockLink = {
  _id: string
  shortLink: string
  destinationUrl: string
  title?: string
  description?: string
  tags?: string[] // tag ids
  clicks?: number
}

type Props = {
  folderId: string
  links: MockLink[]
  tags?: MockTag[]
}

const SWOOSH = [0.32, 0.72, 0, 1] as const
const HEIGHT_DURATION = 0.45
const HEIGHT_SPRING = { duration: HEIGHT_DURATION, ease: SWOOSH } as const
const FADE = { duration: HEIGHT_DURATION, ease: SWOOSH } as const
const STAGGER = 0.045

function MockLinkRow({ link, tags }: { link: MockLink; tags?: MockTag[] }) {
  const tagMap = useMemo(() => new Map((tags ?? []).map((t) => [t._id, t])), [tags])
  return (
    <div className="flex items-start gap-3 px-4 py-3">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground truncate">
            {link.title ?? link.shortLink}
          </span>
          <span className="text-xs text-muted-foreground font-mono">{link.shortLink}</span>
        </div>
        <div className="text-xs text-muted-foreground truncate">{link.destinationUrl}</div>
        {(link.tags?.length ?? 0) > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {link.tags!.map((tagId) => {
              const t = tagMap.get(tagId)
              if (!t) return null
              return (
                <span
                  key={tagId}
                  className="text-[10px] px-1.5 py-0.5 rounded-full border border-border text-muted-foreground"
                  style={t.color ? { borderColor: t.color, color: t.color } : undefined}
                >
                  {t.name}
                </span>
              )
            })}
          </div>
        )}
      </div>
      <div className="text-xs text-muted-foreground tabular-nums shrink-0">
        {(link.clicks ?? 0).toLocaleString()} clicks
      </div>
    </div>
  )
}

export function FolderTabPanel({ folderId, links, tags }: Props) {
  const cache = useRef<Map<string, MockLink[]>>(new Map())
  const freshLinks = links

  useEffect(() => {
    cache.current.set(folderId, freshLinks)
  }, [folderId, freshLinks])

  const currentLinks = freshLinks ?? cache.current.get(folderId) ?? []
  const reduceMotion = useReducedMotion()

  const [prevFolderId, setPrevFolderId] = useState(folderId)
  const [prevLinks, setPrevLinks] = useState<MockLink[]>([])
  const [isTransitioning, setIsTransitioning] = useState(false)

  // React's "adjusting state during rendering" pattern: setState during render
  // causes the in-flight render to be discarded — nothing is committed. Detects
  // folder change without an effect tick.
  if (prevFolderId !== folderId) {
    const outgoing = cache.current.get(prevFolderId) ?? []
    setPrevFolderId(folderId)
    setPrevLinks(outgoing)
    setIsTransitioning(!reduceMotion && (outgoing.length > 0 || freshLinks.length > 0))
  }

  // End the transition after animations complete
  useEffect(() => {
    if (!isTransitioning) return
    const maxCount = Math.max(prevLinks.length, currentLinks.length)
    const lastDelay = Math.max(0, maxCount - 1) * STAGGER * 1000
    const timer = setTimeout(() => {
      setIsTransitioning(false)
      setPrevLinks([])
    }, lastDelay + HEIGHT_DURATION * 1000)
    return () => clearTimeout(timer)
  }, [isTransitioning]) // eslint-disable-line react-hooks/exhaustive-deps

  const sharedCount = isTransitioning ? Math.min(prevLinks.length, currentLinks.length) : 0
  const collapsingLinks = isTransitioning ? prevLinks.slice(sharedCount) : []
  const growingLinks = isTransitioning ? currentLinks.slice(sharedCount) : []
  const isTargetEmpty = isTransitioning && currentLinks.length === 0

  const renderBody = () => {
    if (!isTransitioning) {
      if (currentLinks.length === 0) {
        return (
          <div className="px-4 py-3">
            <div className="flex items-center justify-center h-[50px] text-sm text-muted-foreground">
              No links in this folder yet.
            </div>
          </div>
        )
      }
      return (
        <div className="divide-y">
          {currentLinks.map((link) => (
            <MockLinkRow key={link._id} link={link} tags={tags} />
          ))}
        </div>
      )
    }

    return (
      <div className="divide-y" style={isTargetEmpty ? { minHeight: '74px' } : undefined}>
        {/* Shared slots — crossfade by position, slot height set by incoming card */}
        {Array.from({ length: sharedCount }, (_, i) => (
          <div key={`s-${i}`} className="relative overflow-hidden">
            <motion.div
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={FADE}
              className="absolute inset-0 pointer-events-none"
              style={{ willChange: 'opacity', transform: 'translateZ(0)' }}
            >
              <MockLinkRow link={prevLinks[i]} tags={tags} />
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={FADE}
              style={{ willChange: 'opacity', transform: 'translateZ(0)' }}
            >
              <MockLinkRow link={currentLinks[i]} tags={tags} />
            </motion.div>
          </div>
        ))}

        {/* Collapsing — old had more; stagger fires bottom-up */}
        {collapsingLinks.map((link, i) => (
          <motion.div
            key={`c-${i}`}
            initial={{ height: 'auto', opacity: 1, borderTopWidth: 1 }}
            animate={{ height: 0, opacity: 0, borderTopWidth: 0 }}
            transition={{ ...HEIGHT_SPRING, delay: (collapsingLinks.length - 1 - i) * STAGGER }}
            style={{ overflow: 'hidden' }}
          >
            <MockLinkRow link={link} tags={tags} />
          </motion.div>
        ))}

        {/* Growing — new has more; stagger fires top-down */}
        {growingLinks.map((link, i) => (
          <motion.div
            key={`g-${i}`}
            initial={{ height: 0, opacity: 0, borderTopWidth: 0 }}
            animate={{ height: 'auto', opacity: 1, borderTopWidth: 1 }}
            transition={{ ...HEIGHT_SPRING, delay: i * STAGGER }}
            style={{ overflow: 'hidden' }}
          >
            <MockLinkRow link={link} tags={tags} />
          </motion.div>
        ))}

        {/* Target is empty: grow a 1-row placeholder so container settles at row height */}
        {isTargetEmpty && (
          <motion.div
            key="empty-placeholder"
            initial={{ height: 0, opacity: 0, borderTopWidth: 0 }}
            animate={{ height: 'auto', opacity: 1, borderTopWidth: 0 }}
            transition={HEIGHT_SPRING}
            style={{ overflow: 'hidden' }}
          >
            <div className="px-4 py-3">
              <div className="flex items-center justify-center h-8 text-sm text-muted-foreground">
                No links in this folder yet.
              </div>
            </div>
          </motion.div>
        )}
      </div>
    )
  }

  return (
    <motion.div
      layout={!isTransitioning}
      transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
      className="bg-card border rounded-b-xl rounded-tr-xl relative overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.07),0_1px_2px_-1px_rgba(0,0,0,0.05)] dark:shadow-none"
      style={{ contain: 'layout paint' }}
    >
      {renderBody()}
    </motion.div>
  )
}
