import {DomainError} from './domain/errors'
import {localMode} from './secrets'
import {reportError} from './observability'
import {siteOrigin} from './site-origin'
/** Behind a host's proxy request.url can hold the bind address (0.0.0.0:10000), so hosted redirects use the configured origin. */
export function publicUrl(path:string,request:Request){return new URL(path,localMode()?request.url:siteOrigin())}
export function sameOrigin(request:Request) {
 const origin=request.headers.get('origin')
 if(!origin)return false
 const target=new URL(request.url)
 if(origin===target.origin)return true
 // Next's local request URL may use localhost even when the browser used 127.0.0.1.
 // Use the actual Host only for loopback at the same port, never a forwarded header.
 if(!localMode())return origin===siteOrigin()
 try{const host=request.headers.get('host');if(!host)return false;const actual=new URL(target.protocol+'//'+host)
 return !actual.username&&!actual.password&&!actual.search&&!actual.hash&&actual.pathname==='/'&&['localhost','127.0.0.1','[::1]'].includes(actual.hostname)&&actual.port===target.port&&origin===actual.origin
 }catch{return false}
}
export function errorResponse(error:unknown) {
 if(!(error instanceof DomainError))reportError(error,'api.operation_failed')
 return Response.json({error:error instanceof DomainError?error.message:'The operation could not be completed.'},
  {status:error instanceof DomainError?error.status:500,headers:{'Cache-Control':'private, no-store'}})
}
export async function boundedBody(request:Request,maximum:number) {
 const reader=request.body?.getReader();if(!reader)return new Uint8Array()
 const chunks:Uint8Array[]=[];let count=0
 try{while(true){const {value,done}=await reader.read();if(done)break;count+=value.length;if(count>maximum){await reader.cancel();throw new DomainError('SIZE','Request too large.',413)}chunks.push(value)}}finally{reader.releaseLock()}
 const result=new Uint8Array(count);let offset=0;for(const chunk of chunks){result.set(chunk,offset);offset+=chunk.length}return result
}

/**
 * Rate-limit key per network. Trusts x-forwarded-for only behind TRUST_PROXY;
 * spoofable otherwise, letting one caller mint unlimited buckets.
 * Without it every caller shares one key, so pair this with a global backstop.
 */
export function networkFrom(forwardedFor: string | null) {
  if (process.env.TRUST_PROXY !== '1') return 'untrusted-network'
  return forwardedFor?.split(',').at(-1)?.trim().slice(0, 80) || 'unknown'
}

export function networkKey(request: Request) {
  return networkFrom(request.headers.get('x-forwarded-for'))
}
