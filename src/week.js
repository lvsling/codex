import { weekData } from './weekData.js'
import { sounds } from './sounds.js'
import { toeic } from './toeic.js'

export const sections = ['音标与自然拼读','场景词汇','基础语法','对话实战','托业入门']
export const confidence = ['还需要练习','借助提示说出','能独立接话']
export const route = (day, part) => '#week/' + (day+1) + '/' + (part+1)
export const key = (day, part) => day + '-' + part
export const minutesFor = total => ({
  5:[1,1,1,1,1], 10:[2,2,2,2,2], 15:[3,3,2,4,3],
  20:[4,4,3,5,4], 30:[5,6,4,9,6],
}[total] || [3,3,2,4,3])

export const days = weekData.map((unit,i) => {
  const {words,grammar,dialogue} = unit
  const vocab = words.map(([word,,meaning,phrase],index)=>{
    const correct = (i*3+index*3+1)%4
    const options = words.map((_,j)=>words[(index+j+4-correct)%4][0])
    return {prompt:meaning, options, correct, why:word+' · '+phrase}
  })
  return {
    ...unit,
    sounds:sounds[i],
    phrase:dialogue[[2,0,0,1,2,0,2][i]],
    details:[sounds[i].title,words.map(x=>x[0]).join(' · '),grammar.title,['介绍职业，再问对方的工作','点单并回应店员的追问','确认上车地点和时间','追问报告内容与期限','区分完成与待办，约定回复','演示降噪并回应请求','估算工期，明确分工'][i],
      '听力 Part '+toeic[i][0].part+' · 阅读 Part '+toeic[i][1].part],
    tests:[[sounds[i].challenge],vocab,[grammar],[],toeic[i]]
  }
})

export function progress(trial={}) {
  const tasks=trial.tasks||{}
  const complete=days.map((_,d)=>sections.filter((_,p)=>tasks[key(d,p)]?.done).length)
  const errors=[]
  let answered=0, firstCorrect=0
  days.forEach((day,d)=>day.tests.forEach((test,p)=>test.forEach((q,n)=>{
    const history=tasks[key(d,p)]?.answers?.[n]||[]
    if (!history.length) return
    answered++
    if(history[0]===q.correct) firstCorrect++
    const wrong=history.filter(choice=>choice!==q.correct)
    if(wrong.length)errors.push({d,p,n,q,wrong:wrong.at(-1),count:wrong.length,fixed:history.at(-1)===q.correct})
  })))
  errors.sort((a,b)=>Number(a.fixed)-Number(b.fixed)||b.count-a.count)
  const needs=errors.filter(x=>!x.fixed)
  const spoken=days.map((_,d)=>tasks[key(d,3)]?.rating)
  return {tasks,complete,errors,needs,answered,firstCorrect,spoken,
    count:complete.reduce((sum,n)=>sum+n,0),finished:complete.filter(n=>n===sections.length).length}
}

// A change of details forces a fresh response rather than recitation.
export const transfer = [
 '换一个角色，假设你是设计师。用两句话介绍你的团队，再主动问一个问题。',
 '同行的同事想要热饮，你想要冰饮。一次点两杯，并追问总价。',
 '原定的上车点换成了四号门。给同事打电话，说明你几点到达、现在在哪里。',
 '客户临时把周报改成日报。复述变化，问清最迟几点要发。',
 '测试已完成，但客户又提出了一个问题。说清已经做了什么、还要做什么、何时回复。',
 '假设听众从未听过语音识别。用昨天的进度句型开场，再用一句话说清新功能让什么变得更好。',
 '同事把演示提前了一天。先确认新时间，再说明已完成的工作、还需多久，以及下一步由谁通知客户。'
]

export function exportReview(trial,sessions){
 const {answered,firstCorrect,spoken,complete,errors,tasks,count}=progress(trial)
 const lines=['拾句 · 一周试学复盘', '完成任务 '+count+'/35，首答正确 '+firstCorrect+'/'+answered+'（仅统计已答选择题）']
 days.forEach((day,d)=>{
  const seconds=sessions.filter(s=>s.skill==='week'&&s.d===d).reduce((sum,s)=>sum+s.seconds,0)
    +(trial.reviews||[]).filter(r=>r.id.startsWith(d+'-')).reduce((sum,r)=>sum+r.seconds,0)
  lines.push('第 '+(d+1)+' 天 · '+day.title+' · 完成 '+complete[d]+'/5 · '+Math.round(seconds/6)/10+' 分钟 · '+(confidence[spoken[d]]||'未自评')+(tasks[key(d,3)]?.real?' · 已和真人练习':''))
 })
 const measured=(trial.reviews||[]).filter(r=>r.gap>0)
 lines.push('','跨日复测 · '+(measured.length?'答对 '+measured.filter(r=>r.correct).length+'/'+measured.length:'暂无样本'))
 lines.push('订正后最新正确题数 '+(answered-errors.filter(e=>!e.fixed).length)+'/'+answered)
 lines.push('','需要关注的知识点')
 for(const {d,p,q,count,fixed} of errors)lines.push('第 '+(d+1)+' 天 · '+sections[p]+' · '+(q.title||q.prompt)+' · 错 '+count+' 次 · '+(fixed?'已订正':'待复练'))
 lines.push('','我的调整建议',trial.notes||'未填写')
 return lines.join('\n')
}
