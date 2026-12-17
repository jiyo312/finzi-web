import { useEffect, useRef, useState } from "react"
import { Minus, Plus, RotateCcw } from "lucide-react"

import { Button } from "@/shared/components/button"
import { cn } from "@/shared/lib/utils"

const MIN_ZOOM = 1
const MAX_ZOOM = 5
// Zoom change per button click, and the zoom a double-click jumps to
const ZOOM_STEP = 0.5
const DOUBLE_CLICK_ZOOM = 2.5

type Point = { x: number; y: number }
type Size = { width: number; height: number }
// Current zoom, and the pan offset in pixels from the frame center
type View = { zoom: number; x: number; y: number }

const INITIAL_VIEW: View = { zoom: 1, x: 0, y: 0 }

type ZoomableImageProps = {
  // Object URL or other source of the receipt image
  src: string
  // Accessible description of the image
  alt: string
  // Extra classes for the frame, for example its height
  className?: string
}

export function ZoomableImage({ src, alt, className }: ZoomableImageProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [view, setView] = useState<View>(INITIAL_VIEW)
  // Pointer position and pan offset when a drag started; null when not dragging
  const drag = useRef<{ pointer: Point; offset: Point } | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const isZoomed = view.zoom > MIN_ZOOM

  // Zoom on trackpad pinch (sent as Ctrl + wheel) or Ctrl/Cmd + scroll, toward the cursor.
  // Plain scrolling still scrolls the page. Added by hand because React's wheel
  // listener is passive and can't stop the browser's own page zoom.
  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return

    function handleWheel(event: WheelEvent) {
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      const el = frameRef.current
      if (!el) return
      const factor = Math.exp(-event.deltaY * 0.01)
      setView((v) => zoomView(v, v.zoom * factor, focusOf(el, event), sizeOf(el)))
    }

    frame.addEventListener("wheel", handleWheel, { passive: false })
    return () => frame.removeEventListener("wheel", handleWheel)
  }, [])

  // Zoom in or out from the buttons, around the center of the frame
  function zoomBy(step: number) {
    const el = frameRef.current
    if (!el) return
    setView((v) => zoomView(v, v.zoom + step, { x: 0, y: 0 }, sizeOf(el)))
  }

  // Double-click zooms in on the clicked spot, or back out when already zoomed
  function handleDoubleClick(event: React.MouseEvent<HTMLDivElement>) {
    const el = frameRef.current
    if (!el) return
    const focus = focusOf(el, event)
    setView((v) =>
      v.zoom > MIN_ZOOM ? INITIAL_VIEW : zoomView(v, DOUBLE_CLICK_ZOOM, focus, sizeOf(el))
    )
  }

  // Start panning with mouse, pen or touch; only possible while zoomed in
  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!isZoomed) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = {
      pointer: { x: event.clientX, y: event.clientY },
      offset: { x: view.x, y: view.y },
    }
    setIsDragging(true)
  }

  // Move the image with the pointer, without letting it leave the frame
  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const start = drag.current
    const el = frameRef.current
    if (!start || !el) return
    setView((v) =>
      clampView(
        {
          zoom: v.zoom,
          x: start.offset.x + event.clientX - start.pointer.x,
          y: start.offset.y + event.clientY - start.pointer.y,
        },
        sizeOf(el)
      )
    )
  }

  function handlePointerUp() {
    drag.current = null
    setIsDragging(false)
  }

  return (
    <div
      ref={frameRef}
      className={cn(
        "relative overflow-hidden rounded-xl border bg-muted/40 select-none",
        isZoomed ? "touch-none" : "cursor-zoom-in",
        isZoomed && (isDragging ? "cursor-grabbing" : "cursor-grab"),
        className
      )}
      onDoubleClick={handleDoubleClick}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        className={cn(
          "h-full w-full object-contain",
          // Animate button and double-click zooms, but follow the pointer directly while dragging
          !isDragging && "transition-transform duration-150 ease-out"
        )}
        style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})` }}
      />

      {/* Zoom controls; stop pointer events so pressing a button doesn't start a pan */}
      <div
        className="absolute top-2 right-2 flex items-center gap-1 rounded-lg border bg-white/90 p-1 shadow-sm"
        onPointerDown={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Zoom out"
          disabled={view.zoom <= MIN_ZOOM}
          onClick={() => zoomBy(-ZOOM_STEP)}
        >
          <Minus />
        </Button>
        <span className="w-11 text-center text-xs font-semibold tabular-nums" aria-live="polite">
          {Math.round(view.zoom * 100)}%
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Zoom in"
          disabled={view.zoom >= MAX_ZOOM}
          onClick={() => zoomBy(ZOOM_STEP)}
        >
          <Plus />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Reset zoom"
          disabled={!isZoomed}
          onClick={() => setView(INITIAL_VIEW)}
        >
          <RotateCcw />
        </Button>
      </div>
    </div>
  )
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function sizeOf(el: HTMLElement): Size {
  return { width: el.clientWidth, height: el.clientHeight }
}

// Pointer position in pixels from the center of the frame
function focusOf(el: HTMLElement, event: { clientX: number; clientY: number }): Point {
  const rect = el.getBoundingClientRect()
  return {
    x: event.clientX - rect.left - rect.width / 2,
    y: event.clientY - rect.top - rect.height / 2,
  }
}

// Change the zoom while keeping the image point under `focus` in the same place on screen
function zoomView(view: View, nextZoom: number, focus: Point, frame: Size): View {
  const zoom = clamp(nextZoom, MIN_ZOOM, MAX_ZOOM)
  const ratio = zoom / view.zoom
  return clampView(
    {
      zoom,
      x: focus.x - (focus.x - view.x) * ratio,
      y: focus.y - (focus.y - view.y) * ratio,
    },
    frame
  )
}

// Limit panning so the zoomed image never uncovers the frame's edges
function clampView(view: View, frame: Size): View {
  const maxX = (frame.width * (view.zoom - 1)) / 2
  const maxY = (frame.height * (view.zoom - 1)) / 2
  return {
    zoom: view.zoom,
    x: clamp(view.x, -maxX, maxX),
    y: clamp(view.y, -maxY, maxY),
  }
}
