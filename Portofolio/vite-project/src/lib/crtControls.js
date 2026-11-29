function intersect(rect, clip) {
  return {
    left: Math.max(rect.left, clip.left), top: Math.max(rect.top, clip.top),
    right: Math.min(rect.right, clip.right), bottom: Math.min(rect.bottom, clip.bottom),
  }
}

export function clipCrtControl(rect, clippingRects, viewport, padding = 12) {
  const clips = [viewport, ...clippingRects]
  const visible = clips.reduce(intersect, rect)
  if (visible.right <= visible.left || visible.bottom <= visible.top) return null
  const padded = clips.reduce(intersect, {
    left: visible.left - padding, top: visible.top - padding,
    right: visible.right + padding, bottom: visible.bottom + padding,
  })
  return { x: padded.left, y: padded.top, width: padded.right - padded.left, height: padded.bottom - padded.top }
}

export function measureCrtControl(element, viewport, cache = new Map()) {
  if (element.closest('[aria-hidden="true"], [inert], [hidden]')) return null
  const view = element.ownerDocument.defaultView
  const clips = []
  for (let ancestor = element; ancestor; ancestor = ancestor.parentElement) {
    let info = cache.get(ancestor)
    if (!info) {
      const style = view.getComputedStyle(ancestor)
      const clipX = /^(hidden|clip|scroll|auto)$/.test(style.overflowX)
      const clipY = /^(hidden|clip|scroll|auto)$/.test(style.overflowY)
      const box = (clipX || clipY) ? ancestor.getBoundingClientRect() : null
      info = {
        hidden: style.visibility === 'hidden' || style.display === 'none' || Number(style.opacity) === 0,
        clip: box ? { left: clipX ? box.left : -Infinity, right: clipX ? box.right : Infinity,
          top: clipY ? box.top : -Infinity, bottom: clipY ? box.bottom : Infinity } : null,
      }
      cache.set(ancestor, info)
    }
    if (info.hidden) return null
    if (ancestor !== element && info.clip) clips.push(info.clip)
  }
  return clipCrtControl(element.getBoundingClientRect(), clips, viewport)
}
