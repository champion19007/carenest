/* Holds the page's shape while visits and records load, so nothing jumps. */
export default function Loading() {
  return <main className="care-container py-8" aria-busy="true">
    <p role="status" className="sr-only">Loading your care</p>
    <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
      <div className="h-9 w-56 bg-muted" />
      <div className="mt-6 h-36 bg-muted" />
      <div className="mt-12 grid gap-10 lg:grid-cols-2"><div className="h-96 bg-muted" /><div className="h-96 bg-muted" /></div>
    </div>
  </main>
}
