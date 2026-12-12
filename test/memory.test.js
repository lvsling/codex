import test from 'node:test'
import assert from 'node:assert/strict'
import {answer,cardsFor,schedule,curveValue,retentionSamples,addDays} from '../src/memory.js'

test('legacy answers survive migration without an invented date or measured gap',()=>{
 const trial={tasks:{'0-0':{done:true,answers:{0:[0]}}}}
 const card=cardsFor(trial,'2026-12-10')[0]
 assert.ok(card.due)
 assert.equal(card.date,null)
 const updated=answer(trial,0,0,0,1,'2026-12-10',5)
 assert.deepEqual(updated.tasks['0-0'].answers[0],[0,1])
 assert.equal(updated.tasks['0-0'].done,true)
 assert.equal(updated.reviews[0].gap,null)
 assert.equal(cardsFor(updated,'2026-12-10')[0].date,'2026-12-11')
})
test('due dates advance only after a delayed review and reset on errors',()=>{
 let state=schedule(null,'2026-12-31',true,false)
 assert.equal(state.date,'2027-01-01')
 state=schedule(state,'2027-01-01',true,true)
 assert.equal(state.date,'2027-01-04')
 state=schedule(state,'2027-01-01',true,true)
 assert.equal(state.date,'2027-01-04')
 state=schedule(state,'2027-01-04',false,true)
 assert.equal(state.date,'2027-01-04')
 state=schedule(state,'2027-01-04',true,true)
 assert.equal(state.date,'2027-01-05')
 assert.equal(addDays('2028-02-28',1),'2028-02-29')
})
test('same-day practice is excluded from measured results',()=>{
 const bins=retentionSamples([{gap:0,correct:true},{gap:null,correct:true},{gap:3,correct:false},{gap:2,correct:true}])
 assert.deepEqual(bins.map(x=>x.count),[0,2,0,0,0])
 assert.equal(bins[1].hits,1)
 assert.equal(curveValue(2,false),50)
 assert.equal(curveValue(4,true),100)
})
