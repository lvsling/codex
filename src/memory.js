import {days,key} from './week.js'
import {dayKey} from './study.js'

// Civil dates, independent of daylight saving transitions.
const dayMs=86400000
export const addDays=(date,n)=>new Date(Date.parse(date)+n*dayMs).toISOString().slice(0,10)
export const distance=(start,end)=>Math.round((Date.parse(end)-Date.parse(start))/dayMs)
export const intervals=[1,3,7,14,30,60]

export function cardsFor(trial={},today=dayKey()){
  const cards=[]
  days.forEach(({tests},d)=>tests.forEach((list,p)=>list.forEach((q,n)=>{
    const id=key(d,p)+'-'+n
    const answers=trial.tasks?.[key(d,p)]?.answers?.[n]
    if(!answers?.length)return
    const state=trial.memory?.[id]
    const date=state?.date??null
    cards.push({id,d,p,n,q,date,due:!date||date<=today,wrong:answers.at(-1)!==q.correct,
      stage:state?.stage??0,last:state?.last??null})
  })))
  return cards.sort((a,b)=>Number(b.due)-Number(a.due)||Number(b.wrong)-Number(a.wrong)||
    (a.date||'').localeCompare(b.date||''))
}

// Only a correct, scheduled recall after a calendar day advances the interval.
// Immediate corrections, retries in a lesson and early previews cannot promote it.
export function schedule(previous,day,correct,review){
  if(!correct)return {last:day,stage:0,date:day}
  if(previous?.date>day)return {...previous,last:day}
  const advance=review&&previous?.last<day&&previous.date<=day
  const stage=advance?Math.min(previous.stage+1,intervals.length-1):0
  return {last:day,stage,date:addDays(day,intervals[stage])}
}

export function answer(trial={},d,p,n,choice,day,seconds=null){
  const taskId=key(d,p),id=taskId+'-'+n
  const task=trial.tasks?.[taskId]||{}
  const attempts=task.answers?.[n]||[]
  const correct=choice===days[d].tests[p][n].correct
  const previous=trial.memory?.[id]
  const state=schedule(previous,day,correct,seconds!==null)
  const answers={...task.answers,[n]:[...attempts,choice]}
  const updated={...trial,
    tasks:{...trial.tasks,[taskId]:{...task,answers}},
    memory:{...trial.memory,[id]:state}}
  if(seconds!==null){
    const gap=previous?.last?distance(previous.last,day):null
    const entry={id,day,correct,gap,choice,seconds:Math.max(0,Math.round(seconds))}
    updated.reviews=[...(trial.reviews||[]),entry]
  }
  return updated
}

export function retentionSamples(reviews=[]){
  const bins=['1 天','2–3 天','4–7 天','8–14 天','15 天以上'].map(label=>({label,count:0,hits:0}))
  for(const {gap,correct} of reviews){
    if(!(gap>0))continue
    const bin=bins[gap===1?0:gap<=3?1:gap<=7?2:gap<=14?3:4]
    bin.count++
    if(correct)bin.hits++
  }
  return bins
}

// Illustrative exponential decay, not a fitted estimate of an individual's memory.
export function curveValue(elapsed,withReview,stage=0){
  let remaining=elapsed
  while(withReview&&remaining>=intervals[stage]){
    remaining-=intervals[stage]
    stage=Math.min(stage+1,intervals.length-1)
  }
  return 100*2**(-remaining/(2*intervals[stage]))
}
