export const siteLayout = [
  'relative isolate bg-black font-primary text-white',
  '[--bottom-nav-height:var(--dock-height)]',
  'selection:bg-accent-red selection:text-white',
  '[&_.site-container]:mx-auto [&_.site-container]:w-full [&_.site-container]:max-w-[var(--container-max)] [&_.site-container]:px-[var(--container-pad)]',
  '[&_.section-header]:mb-[var(--space-16)] [&_.section-header]:text-center',
  '[&_.section-title]:mb-[var(--space-4)] [&_.section-title]:font-accent [&_.section-title]:text-[length:var(--text-display)] [&_.section-title]:font-bold [&_.section-title]:tracking-[var(--track-2)] [&_.section-title]:text-white',
  '[&_.section-subtitle]:text-[length:var(--text-xl)] [&_.section-subtitle]:tracking-[var(--track-1)] [&_.section-subtitle]:text-[#808080]',
].join(' ')

export const soundButton = [
  'fixed z-[1003] bottom-[var(--dock-offset)] right-[var(--dock-edge)]',
  'flex h-[var(--dock-height)] w-[var(--dock-height)] cursor-pointer items-center justify-center overflow-hidden rounded-none border-0 bg-black/40 p-0 text-[length:var(--sound-icon-size)] text-white backdrop-blur-[12px]',
  'transition-colors duration-300 hover:text-black',
  'before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:bg-white before:transition-transform before:duration-[400ms] before:content-[\'\'] hover:before:scale-y-100',
].join(' ')
