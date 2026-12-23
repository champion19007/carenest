import { publicCampaigns } from '@/lib/domain/workspace-marketing'
import { CampaignExposure } from '@/components/workspace/campaign-exposure'

/** Paid placements, always labelled, and only when a clinic has a live campaign. */
export async function SponsoredClinics({ kind }: { kind: 'human' | 'vet' }) {
  const campaigns = await publicCampaigns(kind)
  if (!campaigns.length) return null
  return (
    <section className="my-6" aria-label="Sponsored clinics">
      <h2 className="text-xl">Sponsored clinics</h2>
      <p className="mt-1 text-sm text-muted-foreground">Paid placements from the sandbox promotion pilot.</p>
      <div className="no-scrollbar mt-4 flex snap-x gap-4 overflow-x-auto">
        {campaigns.map((campaign) => (
          <article key={campaign.id} className="w-80 max-w-[85%] shrink-0 snap-start rounded-lg border border-border bg-card p-5">
            <CampaignExposure id={campaign.id} />
            <p className="text-sm text-muted-foreground">Sponsored</p>
            <h3 className="mt-1 text-lg">{campaign.headline}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{campaign.description}</p>
            <a className="care-secondary mt-4" href={`/api/public/campaign/${encodeURIComponent(campaign.id)}`}>View clinic</a>
          </article>
        ))}
      </div>
    </section>
  )
}
