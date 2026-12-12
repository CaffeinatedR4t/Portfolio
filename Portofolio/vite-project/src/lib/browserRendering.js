export function needsDirectRendering(userAgent = navigator.userAgent) {
  return /AppleWebKit/.test(userAgent) && (!/Chrome|Chromium|Edg\//.test(userAgent)
    || /iPhone|iPad|iPod/.test(userAgent))
}
