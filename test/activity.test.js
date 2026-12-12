import test from 'node:test'
import assert from 'node:assert/strict'
import { activity, skillsSummary } from '../src/activity.js'
import { days, progress } from '../src/week.js'

test('empty studies show calendar dates without invented practice', () => {
  const stats = activity({}, new Date(2026, 0, 1))
  assert.equal(stats.series.length, 7)
  assert.equal(stats.series[0].day, '2025-12-26')
  assert.deepEqual(stats.series[6], {day:'2026-01-01', seconds:0, completed:0, goal:false})
  assert.deepEqual([stats.streak, stats.activeDays, stats.goalDays, stats.bestStreak], [0,0,0,0])
})

test('retries add time while only the earliest completion advances each task', () => {
  const sessions = [
    { day:'2026-03-09', skill:'week', d:0, p:3, seconds:190 },
    { day:'2026-03-05', skill:'week', d:0, p:3, seconds:30 },
    { day:'2026-03-04', skill:'sentence', seconds:120 },
    { day:'2026-03-07', skill:'week', d:1, p:3, seconds:160 },
    { day:'2026-03-07', skill:'week', d:1, p:4, seconds:110 },
    { day:'2026-03-07', skill:'week', d:1, p:4, seconds:10 },
    { day:'2026-03-10', skill:'listening', seconds:60 },
  ]
  const trial = { reviews:[
    {day:'2026-03-07', seconds:20},
    {day:'2026-03-08', seconds:15},
  ]}
  const now = new Date(2026, 2, 9, 0, 10)
  const stats = activity({profile:{minutes:5}, sessions, trial}, now, 3)
  assert.deepEqual(stats.series, [
    {day:'2026-03-07', seconds:300, completed:2, goal:true},
    {day:'2026-03-08', seconds:15, completed:0, goal:false},
    {day:'2026-03-09', seconds:190, completed:0, goal:false},
  ])
  assert.equal(stats.seconds, 505)
  assert.equal(stats.previousSeconds, 150)
  assert.equal(stats.goalDays, 1)
  assert.equal(stats.activeDays, 3)
  assert.equal(stats.streak, 3)
  assert.equal(now.getDate(), 9)
})

test('streaks span reporting windows and allow today to be incomplete', () => {
  const study = {sessions:[1,2,3,4,6,7].map(n => ({day:'2026-11-0'+n,seconds:20}))}
  const stats = activity(study, new Date(2026,10,8),1)
  assert.equal(stats.streak, 2)
  assert.equal(stats.activeDays, 0)
  assert.equal(stats.bestStreak, 4)
  assert.equal(activity(study,new Date(2026,10,9)).streak,0)
})

test('56 objective items count once each, independent of speaking and extra attempts', () => {
  const [listening, reading] = days[0].tests[4]
  const trial = {tasks:{
    '0-1':{answers:{0:[days[0].tests[1][0].correct],1:[]}},
    '0-3':{rating:2},
    '0-4':{answers:{0:[(listening.correct+1)%3,listening.correct],1:[reading.correct,(reading.correct+1)%4]}},
  }}
  const rows = skillsSummary(trial)
  assert.deepEqual(rows.map(r=>r.total), [7,28,7,7,7])
  assert.deepEqual(rows.map(r=>r.answered), [0,1,0,1,1])
  assert.deepEqual(rows.map(r=>r.first), [0,1,0,0,1])
  assert.deepEqual(rows.map(r=>r.latest), [0,1,0,1,0])
  assert.equal(rows.reduce((s,r)=>s+r.first,0),progress(trial).firstCorrect)
})
