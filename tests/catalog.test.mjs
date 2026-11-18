import test from 'node:test'
import assert from 'node:assert/strict'
import { services, audiences,faqs } from '../src/features/content/data.ts'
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
