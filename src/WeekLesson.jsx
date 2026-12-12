import {useEffect, useRef, useState} from 'react'
import {ArrowLeft, ArrowRight, Check, RotateCcw} from 'lucide-react'
import {English} from './Lookup'
import {Listen,silence} from './Listen'
import {Record} from './Record'
import {SaveButton} from './ui'
import {key, days, sections, route, confidence, minutesFor, transfer} from './week'
import {dayKey} from './study'

function Line({text,zh}){
 return <div className="utterance">
   <div><English>{text}</English>{zh&&<p>{zh}</p>}</div>
   <Listen text={text}/>
 </div>
}

function Question({question:q,history=[],choose,index}){
 const [retry,setRetry]=useState(false)
 const selected=retry?undefined:history.at(-1)
 const revealed=selected!==undefined
 const listening=q.part<5||!!q.audio
 return <section className="panel block quiz">
  <h2>{q.part?'Part '+q.part+' · '+q.title:q.audio?'听音辨词':index!=null?'回忆单词 '+(index+1)+'/4':'换个句子试试'}</h2>
  {listening&&<div className="buttons"><Listen text={q.audio||q.text} label="播放听力"/><Listen text={q.audio||q.text} slow label="慢速"/></div>}
  {q.text&&!listening&&<div className="passage"><English>{q.text}</English></div>}
  <p className="question">{q.prompt}</p>
  <div className="answers">
   {q.options.map((opt,j)=><div key={j}>
     <button disabled={revealed} className={revealed&&q.correct===j?'right':j===selected?'wrong':''}
       onClick={()=>{silence();choose(j);setRetry(false)}}>
      <span>{'ABCD'[j]}</span> {opt}{revealed&&q.correct===j&&<Check size={18}/>}
     </button>
     {q.part===2&&<Listen text={opt}/>}
   </div>)}
  </div>
  {revealed&&<div className="feedback" role="status">
    <b>{selected===q.correct?'回答正确':'已记入本周错题 · 正确选项 '+ 'ABCD'[q.correct]}</b>
    {listening&&<p><English>{q.audio||q.text}</English></p>}
    {q.part&&<p><English>{q.options[q.correct]}</English></p>}
    {q.translation&&<p>{q.translation}</p>}
    <p>{q.why}</p>
    <button className="text-link" onClick={()=>setRetry(true)}><RotateCcw size={15}/> 再答一次</button>
  </div>}
 </section>
}

function Pronunciation({sounds}){
 return <section className="panel block">
  <h2>{sounds.title}</h2>
  <p>{sounds.tip}</p>
  <div className="soundGrid">{sounds.pairs.map(([word,ipa,meaning,blend])=>
    <div key={word}><div className="between"><b lang="en"><English>{word}</English></b><Listen text={word}/></div>
     <p>/{ipa}/　{meaning}</p><strong>{blend}</strong></div>)}</div>
  <h3>拼读规律</h3><p>{sounds.rule}</p>
  <details><summary>第一次学音标？</summary><p>斜线里是读音，字母之间的点用来划分拼写组合。先听一遍，再把各组的声音连成一个词。ː 表示长音，ˈ 标在重读音节前。字母和声音不一定一一对应。</p></details>
  <Record/>
 </section>
}

function Vocabulary({item,d,saved,toggle}){
 const [hidden,hide]=useState(false)
 return <section className="panel block">
  <div className="between"><h2>把单词放进句子里</h2><button className="text-link" onClick={()=>hide(!hidden)}>{hidden?'展开词卡':'收起词卡'}</button></div>
  <p>先读搭配，再换成自己的信息说一句。收起词卡后，凭记忆选词。</p>
  {!hidden&&item.words.map(([word,ipa,meaning,phrase,sentence,zh],i)=>{
   const id='week-'+d+'-'+i
   return <div key={word} className="wordStudy">
    <div className="between">
     <div className="wordTitle"><English>{word}</English> <Listen text={word}/> <small>/{ipa}/</small></div>
     <SaveButton entry={{id}} saved={saved.includes(id)} compact onToggle={toggle}/>
    </div>
    <p>{meaning}　·　<English>{phrase}</English></p>
    <Line text={sentence} zh={zh}/>
   </div>
  })}
 </section>
}

function Conversation({item,task,patch,d}){
 const {role,dialogue}=item
 const [stage,advance]=useState(task.rating!=null?2:task.stage||0)
 const [sample,show]=useState(false)
 return <>
  <section className="panel block">
   <h2>先听问题，再用自己的话回答</h2>
   <p>{role.cue}</p>
   <details><summary>需要热身？展开示范对话</summary>
    {dialogue.map(([text,zh],i)=><Line text={text} zh={zh} key={i}/>)}
   </details>
   {[role.ask,role.follow].slice(0,stage+1).map((text,i)=>
    <div className="turn" key={i}>
     <h3>{i?'接住追问':'第一轮'}</h3>
     <div className="buttons"><Listen text={text} label={i?'听追问':'听对方说'}/><Listen text={text} label="慢速" slow/></div>
     <details><summary>显示英文原句</summary><English>{text}</English></details>
     <Record/>
     <textarea aria-label={i?'我的第二句':'我的第一句'} placeholder="可选 · 记下刚才说的话" value={task['response'+i]||''} onChange={e=>patch({['response'+i]:e.target.value})}/>
     {stage===i&&<button className="button button-outline" onClick={()=>{silence();advance(i+1);patch({stage:i+1})}}>{i?'说完了，开始自评':'已回答，听追问'} <ArrowRight size={16}/></button>}
    </div>)}
  </section>
  {stage===2&&<section className="panel block">
    <h2>我能做到吗？</h2><p>{role.check}</p>
    <button className="text-link" onClick={()=>show(!sample)}>{sample?'收起':'查看'}参考表达</button>
    {sample&&<><Line text={role.reply}/><Line text={role.model}/></>}
    <div className="buttons">{confidence.map((level,i)=><button key={level} className={'button '+(task.rating===i?'button-primary':'button-outline')} aria-pressed={task.rating===i} onClick={()=>patch({rating:i})}>{level}</button>)}</div>
    <h3>不看答案，换个场景</h3>
    <p>{transfer[d]}</p>
    <label><input type="checkbox" checked={!!task.real} onChange={e=>patch({real:e.target.checked})}/> 已和同事或朋友实际练过这个场景</label><br/>
    <button className="text-link" onClick={()=>{advance(0);show(false);patch({rating:null,stage:0})}}>重新接话</button>
  </section>}
 </>
}

export function WeekLesson({study,d,p,update,toggle,finish}){
 const item=days[d]
 const {grammar}=item
 const id=key(d,p)
 const task=study.trial?.tasks?.[id]||{}
 const patch=changes=>update(id,changes)
 const questions=item.tests[p]
 const ready=p===3?task.rating!=null:questions.every((_,i)=>task.answers?.[i]?.length)
 const [submitted,submit]=useState(false)
 const clock=useRef({elapsed:0,since:null})
 useEffect(()=>{
   function visibility(){
     const c=clock.current
     if(c.since!==null)c.elapsed+=Date.now()-c.since
     c.since=document.hidden?null:Date.now()
   }
   visibility()
   document.addEventListener('visibilitychange',visibility)
   return ()=>{document.removeEventListener('visibilitychange',visibility);silence()}
 },[])
 function complete(){
  const {elapsed,since}=clock.current
  const seconds=Math.max(1,Math.round((elapsed+(since===null?0:Date.now()-since))/1000))
  finish(id,{day:dayKey(),skill:'week',d,p,seconds,total:questions.length,
    correct:questions.filter((q,i)=>task.answers[i].at(-1)===q.correct).length,rating:task.rating})
  silence()
  submit(true)
 }
 const remaining=sections.map((_,i)=>(p+1+i)%5).find(j=>j!==p&&!study.trial?.tasks?.[key(d,j)]?.done)
 return <div className="trial subpage learn">
   <a className="text-link" href="#home"><ArrowLeft size={16}/> 第 {d+1} 天 · {item.title}</a>
   <div className="between"><h1>{sections[p]}</h1><small>约 {minutesFor(study.profile.minutes)[p]} 分钟</small></div>
   {p===0&&<Pronunciation sounds={item.sounds}/>}
   {p===1&&<Vocabulary item={item} d={d} saved={study.saved} toggle={toggle}/>}
   {p===2&&<section className="panel block"><h2>{grammar.title}</h2><p>{grammar.rule}</p>
    <Line text={grammar.example} zh={grammar.translation}/><p>试着替换一个人、地点或时间，再把句子说出来。</p></section>}
   {p===3&&<Conversation {...{item,task,patch,d}}/>}
   {p===4&&<p>托业听读题型改编练习。先按正常语速听一遍，再选答案。可重听，提交后查看原文与解析。</p>}
   {questions.map((question,i)=><Question key={i} question={question} index={p===1?i:null}
     history={task.answers?.[i]} choose={answer=>{
       const history=task.answers?.[i]||[]
       patch({answers:{...task.answers,[i]:[...history,answer]}})
     }}/>)}
   <div className="lessonEnd">
   {submitted?<><span><Check size={17}/> {remaining===undefined?'当天任务已完成':'已记录本次练习'}</span>
     <a className="button button-primary" href={remaining===undefined?'#home':route(d,remaining)}>{remaining===undefined?'回到今日学习':'下一项 · '+sections[remaining]} <ArrowRight size={16}/></a></>:
    <>{!ready&&<small>{p===3?'完成两轮接话后自评':'回答本页所有问题后完成'}</small>}
    <button className="button button-primary" onClick={complete} disabled={!ready}>完成练习 <Check size={17}/></button></>}
   </div>
 </div>
}
