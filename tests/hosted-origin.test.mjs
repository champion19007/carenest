import test from 'node:test'
import assert from 'node:assert/strict'
import {loadServices} from './service-loader.mjs'

test('behind a host proxy the public origin is accepted and used for redirects',()=>{
 const saved={...process.env}
 try{
  delete process.env.CARENEST_LOCAL_MODE;process.env.APP_ORIGIN='https://mend.example'
  const {sameOrigin,publicUrl}=loadServices({})('lib/http.ts')
  const request=origin=>new Request('https://0.0.0.0:10000/api/video/x/livekit',{method:'POST',headers:{...(origin?{origin}:{}),host:'evil.example','x-forwarded-host':'evil.example'}})
  assert.equal(sameOrigin(request('https://mend.example')),true)
  for(const origin of ['https://evil.example','http://mend.example','https://mend.example.evil.example','null',undefined])assert.equal(sameOrigin(request(origin)),false,String(origin))
  assert.equal(publicUrl('/account',request()).href,'https://mend.example/account')
 }finally{for(const key of ['CARENEST_LOCAL_MODE','APP_ORIGIN']){if(saved[key]===undefined)delete process.env[key];else process.env[key]=saved[key]}}
})
