function DotGrid() {
  return (
    <div className="dot-grid pointer-events-none fixed inset-0 z-[900] overflow-hidden p-8 opacity-30 mix-blend-difference max-[768px]:p-6" aria-hidden="true">
      <div className="dot-grid__inner relative size-full [container-type:inline-size] [--dot-columns:12] max-[768px]:[--dot-columns:4]">
        <div className="dot-grid__dots absolute -inset-px [--cell-size:calc(100cqw/var(--dot-columns))] [background-image:radial-gradient(circle,#ffffff_1px,transparent_1.5px)] [background-size:var(--cell-size)_var(--cell-size)] [background-position:calc(1px_-_var(--cell-size)/2)_calc(1px_-_var(--cell-size)/2)]" />
      </div>
    </div>
  )
}

export default DotGrid
