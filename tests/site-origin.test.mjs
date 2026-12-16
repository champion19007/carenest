import test from 'node:test'
import assert from 'node:assert/strict'
import {siteOrigin} from '../lib/site-origin.ts'
import {redirectUri} from '../lib/google.ts'
test('hosted public links use the production domain, with safe overrides and local development fallback',()=>{
 assert.equal(siteOrigin({VERCEL_PROJECT_PRODUCTION_URL:'carenest.example.test',VERCEL_URL:'preview.example.test'}),'https://carenest.example.test')
 assert.equal(siteOrigin({APP_ORIGIN:'https://custom.example.test',VERCEL_PROJECT_PRODUCTION_URL:'carenest.example.test'}),'https://custom.example.test')
 assert.equal(siteOrigin({RENDER_EXTERNAL_URL:'https://carenest.onrender.com'}),'https://carenest.onrender.com')
 assert.equal(siteOrigin({RENDER_EXTERNAL_URL:'https://carenest.onrender.com',APP_ORIGIN:'https://custom.example.test'}),'https://custom.example.test')
 assert.equal(siteOrigin({}),'http://localhost:3000')
 for(const origin of ['https://user:secret@example.test','https://example.test/private','https://example.test?token=private','http://example.test'])assert.throws(()=>siteOrigin({APP_ORIGIN:origin}))
})
test('the Google callback URI survives a proxy, because Google matches it exactly',()=>{
 const saved={APP_URL:process.env.APP_URL,RENDER_EXTERNAL_URL:process.env.RENDER_EXTERNAL_URL}
 const set=v=>{for(const k of ['APP_URL','RENDER_EXTERNAL_URL'])v[k]===undefined?delete process.env[k]:process.env[k]=v[k]}
 try{
  // An operator-set APP_URL outranks everything.
  set({APP_URL:'https://carenest.example.test',RENDER_EXTERNAL_URL:'https://carenest-lj9q.onrender.com'})
  assert.equal(redirectUri('http://10.0.0.5:10000'),'https://carenest.example.test/api/auth/google/callback')

  // The regression this guards: on Render the request origin can arrive as the
  // internal proxied one, which Google rejects as a mismatch.
  set({RENDER_EXTERNAL_URL:'https://carenest-lj9q.onrender.com'})
  assert.equal(redirectUri('http://10.0.0.5:10000'),'https://carenest-lj9q.onrender.com/api/auth/google/callback')

  // Trailing slashes must not produce a double slash; Google compares strings.
  set({RENDER_EXTERNAL_URL:'https://carenest-lj9q.onrender.com/'})
  assert.equal(redirectUri('http://127.0.0.1:3000'),'https://carenest-lj9q.onrender.com/api/auth/google/callback')

  // Off Render both are unset, so local development keeps the request origin.
  set({})
  assert.equal(redirectUri('http://127.0.0.1:3000'),'http://127.0.0.1:3000/api/auth/google/callback')
 }finally{set(saved)}
})
