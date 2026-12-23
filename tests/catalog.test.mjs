import test from 'node:test'
import assert from 'node:assert/strict'
import { access } from 'node:fs/promises'
import { services, audiences, clientLogos, faqs } from '../src/features/content/data.ts'
test('every capability has a unique enquiry route and a useful deliverable',()=>{
 assert.equal(services.length,6)
 assert.equal(new Set(services.map(s=>s.slug)).size,6)
 for(const service of services){
  assert.match(service.slug,/^[a-z]+(?:-[a-z]+)*$/)
  assert.ok(service.summary && service.brief && service.outcomes.length)
 }
})
test('the catalogue covers the five audiences and answers common briefing questions',()=>{
 assert.equal(audiences.length,5)
 assert.ok(faqs.length>=2)
})
test('client logos are unique and have available image assets',async()=>{
 assert.equal(new Set(clientLogos.map(logo=>logo.image)).size,clientLogos.length)
 for(const logo of clientLogos){
  assert.ok(logo.name)
  await access(new URL('../public/brand/clients/'+logo.image+'.webp',import.meta.url))
 }
})
