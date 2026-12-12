import test from 'node:test'
import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {days,progress,exportReview,minutesFor} from '../src/week.js'
import {clips} from '../src/weekClips.js'
import lexicon from '../src/weekLexicon.json' with {type:'json'}
import {readStudy,writeStudy} from '../src/study.js'

test('seven days cover pronunciation, vocabulary, grammar, conversation and TOEIC',()=>{
 assert.equal(days.length,7)
 for(const day of days){
  assert.deepEqual(day.tests.map(items=>items.length),[1,4,1,0,2])
  for(const q of day.tests.flat()){
   assert.ok(q.options[q.correct] && q.why)
   assert.equal(q.options.length,new Set(q.options).size)
  }
  for(const [i,q] of day.tests[1].entries())assert.equal(q.options[q.correct],day.words[i][0])
  assert.equal(day.sounds.challenge.audio,day.sounds.challenge.options[day.sounds.challenge.correct])
  for(const [word,ipa] of [...day.words,...day.sounds.pairs])assert.equal(lexicon[word][0],ipa)
  const texts=[...day.words.flatMap(w=>[w[0],w[4]]),...day.dialogue.map(l=>l[0]),...day.sounds.pairs.map(w=>w[0]),day.sounds.challenge.audio,day.role.ask,day.role.follow,day.grammar.example,day.tests[4][0].text]
  for(const line of texts)assert.ok(statSync('public'+clips[line]).size>0,line)
 }
 for(const time of [5,10,15,20,30])assert.equal(minutesFor(time).reduce((a,b)=>a+b),time)
})

test('first response, correction, self-rating and answers stay separate',()=>{
 const trial={tasks:{'0-0':{done:true,answers:{0:[0]}},'0-3':{rating:2,response0:'private note'}}}
 assert.equal(progress(trial).needs.length,1)
 trial.tasks['0-0'].answers[0].push(1)
 const stats=progress(trial)
 assert.equal(stats.count,1)
 assert.equal(stats.firstCorrect,0)
 assert.equal(stats.answered,1)
 assert.equal(stats.needs.length,0)
 assert.equal(stats.errors[0].fixed,true)
 assert.equal(stats.spoken[0],2)
 assert.ok(!exportReview(trial,[]).includes('private note'))
})
test('legacy storage retains plan and attempts',()=>{
 let value
 globalThis.localStorage={getItem:()=>value,setItem:(_,val)=>value=val}
 const prior={...readStudy(),saved:['daily-A1-1'],attempts:[{id:4}],plan:{draft:{id:2}}}
 writeStudy(prior)
 const next={...readStudy(),trial:{day:3}}
 writeStudy(next)
 assert.deepEqual(readStudy(),{...prior,trial:{day:3}})
})
