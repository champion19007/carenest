import '@/app/search.css'
import { SiteHeader } from '@/components/site-header'

/** Same bones as the results, so nothing moves when they arrive. */
export default function Loading() {
  return (
    <main className="min-h-screen bg-background">
      <SiteHeader />
      <div className="results" data-view="both" aria-busy="true">
        <p className="sr-only" role="status">Loading doctors</p>
        <div className="results-top"><div className="bone h-13 max-w-3xl" /></div>
        <div className="results-filters">{[5, 7, 11, 5, 7, 8, 5].map((width, i) => <div key={i} className="bone h-11 shrink-0 rounded-full" style={{ width: `${width}rem` }} />)}</div>
        <div className="results-body">
          <div className="results-head"><div className="bone h-8 w-44" /><div className="results-window"><div className="bone h-6 w-52" /></div></div>
          <div className="results-list">
            <ul>
              {[0, 1, 2, 3].map((row) => (
                <li key={row} className="result">
                  <div className="result-grid">
                    <div>
                      <div className="result-who"><div className="bone result-initials rounded-full" /><div className="grid flex-1 gap-3"><div className="bone h-6 w-3/4" /><div className="bone h-5 w-1/2" /></div></div>
                      <div className="mt-5 grid gap-3">{[0, 1, 2, 3].map((line) => <div key={line} className="bone h-5 w-4/5" />)}</div>
                    </div>
                    <div className="day-tiles">{Array.from({ length: 8 }, (_, tile) => <div key={tile} className="bone day-tile" />)}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <aside className="results-map" />
        </div>
      </div>
    </main>
  )
}
