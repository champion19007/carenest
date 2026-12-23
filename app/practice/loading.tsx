/* Holds the shape every clinic page shares, a heading above wide content, so nothing jumps. */
export default function PracticeLoading() {
  return <div className="workspace-loading">
    <p role="status" className="sr-only">Loading clinic workspace</p>
    <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
      <div className="h-8 w-48 bg-muted" />
      <div className="mt-6 h-28 bg-muted" />
      <div className="mt-6 h-96 bg-muted" />
    </div>
  </div>
}
