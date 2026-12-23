/** Public service copy: describe only implemented workflows and explicit setup requirements. */
export const services = [
 {slug:'doctors',name:'Clinic visit',oneLine:'Choose a published time and send a request. The visit is confirmed once the clinic accepts it.',href:'/search'},
 {slug:'video',name:'Video consultation',oneLine:'Book a doctor who offers video, then join from your account near the appointment time.',href:'/search?video=1'},
 {slug:'labs',name:'Lab tests',oneLine:'Request a published test package. The lab confirms collection and adds the result to your account.',href:'/labs'},
 {slug:'surgeries',name:'Planned surgery',oneLine:'Send an enquiry for a coordinator to review. Any estimate you are given stays in your enquiry history.',href:'/surgeries'},
 {slug:'home-care',name:'Home care',oneLine:'Ask for nursing, a doctor’s visit at home, or a place in a care home. A team reviews each request.',href:'/home-care'},
 {slug:'pets',name:'Pet care',oneLine:'Find a vet who treats your kind of animal and keep each pet’s weight and vaccination records.',href:'/pets'},
]
export const glossary = [
 {term:'Requested',plain:'The appointment has been recorded and is awaiting clinic acceptance. It is not yet confirmed.'},
 {term:'Confirmed',plain:'The clinician accepted the current reservation for that appointment.'},
 {term:'Sample profile',plain:'Fictional local demonstration data. It is not evidence of professional registration or a real service.'},
 {term:'Consultation fee',plain:'The fee recorded for the selected consultation. Ask the provider about additional tests, procedures or medicines.'},
]
export const faqs = [
 {q:'Is Mend a hospital?',a:'Mend is an appointment and care-record application. Practitioners and laboratories are responsible for actual services; local sample data supplies none.'},
 {q:'Do I need an account to browse?',a:'Public search does not require sign-in. Requests and private account data do.'},
 {q:'When is my appointment confirmed?',a:'After the clinic accepts your current request. A request banner or URL parameter alone cannot establish confirmation.'},
 {q:'Can I cancel or reschedule?',a:'Eligible future visits have account controls. Started appointments require clinic review. A paid visit requires a separate refund review; cancellation does not automatically transfer money.'},
 {q:'How do I get my records?',a:'Read assigned consultation records in your account. You can download an individual record or export your account data. Privacy and retention requests go through Contact support.'},
 {q:'Does Mend process insurance or emergency care?',a:'The current implementation does not process insurer/ABDM integrations or operate an emergency helpline. Confirm actual services directly with the relevant provider.'},
]
export const trustPoints = [
 {title:'Doctors are reviewed before they are listed',body:'A real provider is published only after a recorded check of their professional registration. Sample profiles are labelled as samples.'},
 {title:'You see the fee before you ask for a time',body:'Consultation and lab package fees are shown on the listing. A surgery price exists only once a provider has issued an estimate.'},
 {title:'Only patients who attended can leave a review',body:'The clinic has to record the visit as attended first, and each account can review a provider once.'},
 {title:'What Mend does not do',body:'Mend does not provide treatment, process insurance claims, run an emergency line or transfer records through ABHA.'},
]
