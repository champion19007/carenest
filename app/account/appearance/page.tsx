import {requireUser} from '@/lib/auth'
import {PatientWorkspace} from '@/components/patient-workspace'
import {ThemeToggle} from '@/components/theme-toggle'

export const metadata={title:'Appearance · Mend'}
export const dynamic='force-dynamic'

export default async function Appearance(){
 await requireUser('/account/appearance')
 return <PatientWorkspace title="Appearance" description="Choose how Mend looks on this device.">
  <section className="max-w-xl rounded-2xl border border-border bg-card p-6">
   <ThemeToggle labelled/>
   <p className="mt-4 text-sm leading-7 text-muted-foreground">
    <strong className="font-medium text-foreground">System</strong> is the default. It follows the light or dark setting
    of your phone or computer, including an automatic switch at sunset if your device does that — so Mend matches
    everything else you use without you having to think about it.
   </p>
   <p className="mt-3 text-sm leading-7 text-muted-foreground">
    Choosing light or dark overrides that until you set it back to System.
   </p>
   {/* Stated plainly because it is the surprising part: the preference lives
       in this browser, not on the account, so it does not follow a sign-in. */}
   <p className="mt-3 text-sm leading-7 text-muted-foreground">
    This choice is saved in this browser rather than on your account, so each device you sign in on keeps its own
    setting.
   </p>
  </section>
 </PatientWorkspace>
}
