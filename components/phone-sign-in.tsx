import {smsProviderName,smsOtpSetupError} from '@/lib/sms'
import {fast2smsPairReady,fast2smsQuickOtp,fast2smsSelected} from '@/lib/fast2sms'
import {googleIsConfigured} from '@/lib/google'
import {whatsappReady} from '@/lib/whatsapp'
import {SignInForm} from './sign-in-form'

/** False when Google is the only way in, so pages do not ask for a mobile number. */
export const asksForPhone=()=>smsProviderName()!=='disabled'||whatsappReady('OTP')||!googleIsConfigured()

/** Phone number and one-time code, with whichever channels this server has set up. */
export function PhoneSignIn({next,askName}:{next?:string;askName?:boolean}){
 const provider=smsProviderName()
 return <>
  <SignInForm next={next} askName={askName} google={googleIsConfigured()} whatsapp={whatsappReady('OTP')} dualOtp={provider==='fast2sms'&&fast2smsSelected()&&fast2smsPairReady()} smsReady={provider!=='disabled'} setupNotice={provider==='console'?'Demo site: no SMS is sent. Your code appears on the next screen.':smsOtpSetupError()??undefined}/>
  {provider==='fast2sms'&&fast2smsQuickOtp()&&<p className="mt-4 text-sm text-muted-foreground">SMS demo: Fast2SMS lists ₹5 per message. Limited to two OTP messages per day across this local app.</p>}
 </>
}
