import {useState} from 'react'
import {days,units,norm,passed,feedback} from './planData'
import {English} from './Lookup'
import './plan.css'

export function Plan({plan={},save}){
 const {history=[],draft}=plan
 const done=units.map((u,i)=>history.some(r=>r.id===i&&passed(r)))
 const next=done.indexOf(false)
 const id=draft?.id??(next<0?9:next)
 const [day,choose]=useState(units[id].day)
 const [report,view]=useState(null)
 const [study,learn]=useState(null)
 const update=patch=>save({...plan,...patch})
 const top=()=>window.scrollTo(0,0)
 function start(i,focus=false){
  const prior=history.filter(r=>r.id===i)
  const last=prior.at(-1)
  const weak=(report||last)?.rows.filter(x=>x.points<10).map(x=>x.n)||[]
  const rows=units[i].items.map((q,n)=>{
   const variant=prior.filter(r=>r.rows.some(x=>x.n===n)).length%2
   return {n,topic:q[0],rule:q[1],hint:q[2],prompt:q[3+variant*2],answer:q[4+variant*2],given:''}
  }).filter(x=>!focus||weak.includes(x.n)).sort((a,b)=>Number(weak.includes(b.n))-Number(weak.includes(a.n)))
  update({draft:{id:i,rows,focus,review:false}})
  view(null);learn(null);top()
 }
 function mark(index,patch){
  update({draft:{...draft,rows:draft.rows.map((x,i)=>i===index?{...x,...patch}:x)}})
 }
 function submit(){
  if(!draft.review){
   update({draft:{...draft,review:true,rows:draft.rows.map(x=>({...x,points:norm(x.given)===norm(x.answer)?10:null}))}})
  }else{
   const total=draft.rows.reduce((s,x)=>s+x.points,0)
   const r={...draft,time:Date.now(),total,score:Math.round(total*100/draft.rows.length)/10}
   update({history:[...history,r],draft:null});view(r);choose(units[id].day)
  }
  top()
 }
 const current=report||draft
 if(current){
  const {rows,review,focus}=current
  const unit=units[current.id]
  const previous=history.filter(r=>r.id===current.id&&r.focus===focus&&r.time<current.time).at(-1)
  const errors=rows.filter(x=>x.points<10)
  const ready=rows.every(x=>review?x.points!==null:x.given.trim())
  return <section className="plan">
   {report&&<button className="button button-outline" onClick={()=>{view(null);top()}}>← 返回学习计划</button>}
   <p>第 {unit.day+1} 天　/　{focus?'薄弱项复练':review?'逐题复核':'独立表达'}</p>
   <h1>{unit.name}</h1>
   {report?<article>
    <h2>{report.score} 分 · {report.total} / {rows.length*10}</h2>
    <p>{previous?'上次'+previous.score+' 分，本轮变化 '+(report.score-previous.score).toFixed(1)+' 分。':''}{focus?'专项分单独记录，请参加整组测试验证。':passed(report)?'本组书面达标，建议脱稿口述后继续。':'暂未达标，先练薄弱项。'}</p>
    {errors.length>0&&<p>优先复习　{[...new Set(errors.sort((a,b)=>a.points-b.points).map(x=>x.topic))].join('、')}</p>}
    {!focus&&errors.length>0&&<button className="button button-primary" onClick={()=>start(current.id,true)}>练习最近错题的变式</button>}
    <button className="button button-outline" onClick={()=>start(current.id)}>整组复测</button>
   </article>:<>
    <p>{review?'参考答案匹配后预填 10 分。其他说法请自行核对，意思完整且语法正确得 10 分，细节遗漏参考 8–9 分，核心结构错误参考 5–7 分。表达优化、大小写和标点不扣分。':'先口述，再写下完整英文。草稿自动保存在此浏览器，交卷后显示参考答案。'}</p>
    <progress value={rows.filter(x=>review?x.points!==null:x.given.trim()).length} max={rows.length}/>
   </>}
   {rows.map((x,i)=><article key={i}>
    <b>{i+1}. {x.prompt}</b>
    {!review?<><textarea aria-label={'第'+(i+1)+'题'} placeholder="用英文作答…" value={x.given} onChange={e=>mark(i,{given:e.target.value})}/><details><summary>关键词提示</summary><English>{x.hint}</English></details></>:<>
     <p>你的答案　{x.given}</p><p>参考表达　<English>{x.answer}</English></p>
     <p>{feedback(x)}</p><div className="rule">{x.topic} · {x.rule}</div>
     {report?<strong>{x.points} / 10　{x.note}</strong>:<>
      <label>自评分　<select aria-label={'第'+(i+1)+'题分数'} value={x.points??''} onChange={e=>mark(i,{points:e.target.value===''?null:+e.target.value})}><option value="">待复核</option>{Array.from({length:11},(_,j)=><option key={j}>{10-j}</option>)}</select></label>
      <input aria-label="订正笔记" placeholder="记录拼写、语法或更自然的说法" value={x.note||''} onChange={e=>mark(i,{note:e.target.value})}/>
     </>}
    </>}
   </article>)}
   {!report&&<><button className="button button-primary" disabled={!ready} onClick={submit}>{review?'保存成绩与错题':'提交并对照讲解'}</button>
   <button className="button button-outline" onClick={()=>{if(window.confirm('放弃本次草稿？已保存的成绩不会改变。')){update({draft:null});top()}}}>放弃本轮</button></>}
  </section>
 }
 return <section className="plan">
  <small>英语强化计划　 /　 A1 → B2</small>
  <h1>五天，练习独立表达</h1>
  <p>按掌握程度推进。整组达到 90 分且每题至少 8 分即可达标。书面成绩与口语能力分开看。</p>
  <article className="route"><small>已达标 {done.filter(Boolean).length} / 10 组</small>
   <h2>{next<0?'完成全部书面训练':'建议下一组 · '+units[next].name}</h2>
   <progress max="10" value={done.filter(Boolean).length}/>
   {next>=0&&<button className="button button-primary" onClick={()=>start(next)}>开始推荐测试 →</button>}
  </article>
  <div className="days">{days.map((d,i)=><button key={d} aria-pressed={day===i} onClick={()=>{choose(i);learn(null)}}>第 {i+1} 天</button>)}</div>
  <h2>{days[day]}</h2>
  {units.map((u,i)=>{
   if(u.day!==day)return null
   const rounds=history.filter(r=>r.id===i)
   const last=rounds.at(-1)
   const weak=last?.rows.filter(x=>x.points<10)||[]
   return <article key={i}>
    <small>{day===0?'第 '+(i+1)+' 批　':''}{done[i]?'书面达标':last?'强化中':'可开始'} · {u.items.length} 题</small>
    <h2>{u.name}</h2>
    <p>{[...new Set(u.items.map(x=>x[0]))].join(' · ')}</p>
    {weak.length>0&&<p>建议强化　{[...new Set(weak.map(x=>x.topic))].join('、')}</p>}
    <button className="button button-outline" onClick={()=>learn(study===i?null:i)}>{study===i?'收起讲解':'学习要点'}</button>
    <button className="button button-primary" onClick={()=>start(i)}>{last?'整组复测':'独立测试'}</button>
    {!!weak.length&&<button className="button button-outline" onClick={()=>start(i,true)}>薄弱项复练</button>}
    {study===i&&u.items.map(([topic,rule,hint],j)=><div key={j} className="rule"><b>{topic} · <English>{hint}</English></b><p>{rule}</p></div>)}
    {rounds.slice().reverse().map(r=><button key={r.time} className="past" onClick={()=>{view(r);top()}}>{new Date(r.time).toLocaleDateString()} · {r.focus?'专项':'整组'}　{r.score} 分　查看答卷 →</button>)}
   </article>
  })}
  <article><h2>口头复述</h2><p>关闭讲解，用英语向同事讲述今天的练习场景。请对方追问一个细节，再检查能否独立回答。</p>
  <label><input type="checkbox" checked={!!plan.spoken?.[day]} onChange={e=>update({spoken:{...plan.spoken,[day]:e.target.checked}})}/> 已进行真实对话验证</label></article>
  <p>本机保存 · 不上传答卷。清除浏览器数据会删除进度。</p>
 </section>
}
