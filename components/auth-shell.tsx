import {Logo} from './logo'

/** Sign in, sign up and welcome: one centred column, with a link for the other audience at the top. */
export function AuthShell({title,intro,link,children}:{title:string;intro:string;link?:React.ReactNode;children:React.ReactNode}){
 return <main className="min-h-screen bg-background">
  <header className="site-header"><div className="care-container site-header-bar justify-between"><Logo/>{link}</div></header>
  <div className="mx-auto w-full max-w-[30rem] px-4 py-10 sm:py-16"><h1 className="care-title">{title}</h1><p className="mt-3 text-muted-foreground">{intro}</p>{children}</div>
 </main>
}
