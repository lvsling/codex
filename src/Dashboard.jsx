import {ArrowRight, AudioLines, Bookmark, Layers, MessagesSquare, Headphones, Clock3, Check, ChevronRight, CircleCheck} from 'lucide-react'
import { English } from './Lookup'
import { Listen } from './Listen'
import { days, key, sections, minutesFor, progress, route, confidence, exportReview } from './week'
import { activity } from './activity'
import { cardsFor } from './memory'
import { dayKey, formatDuration } from './study'
import {useEffect,useRef} from 'react'

export const icons=[AudioLines,Bookmark,Layers,MessagesSquare,Headphones]
const number=i=>String(i+1).padStart(2,'0')

export function Dashboard({study,save,today,due}){
 const {trial={},profile}=study
 const {complete,finished,count,tasks,needs}=progress(trial)
 const d=trial.day||0
 const data=days[d]
 const next=sections.findIndex((_,p)=>!tasks[key(d,p)]?.done)
 const another=complete.findIndex((v,i)=>i>d&&v<5)
 const nextDay=another<0?complete.findIndex(v=>v<5):another
 const minutes=minutesFor(profile.minutes)
 const focus=useRef(null)
 useEffect(()=>{
   const button=focus.current
   const container=button.parentElement
   container.scrollLeft=button.offsetLeft-(container.offsetWidth-button.offsetWidth)/2
 },[d])
 const {series,streak}=activity(study,today)
 const {seconds,completed}=series.at(-1)
 const pending=cardsFor(trial,dayKey(today)).filter(c=>c.due).length
 const goal=complete[d]===5
 return <div className="trial">
  <section className="scene">
   <div>
    <h1>{d===0?'和新同事打招呼':data.title}</h1>
    <p>{data.goal}</p>
    {goal?(nextDay<0?<a className="button button-primary" href="#review">查看一周复盘 <ArrowRight size={18}/></a>:
      <button className="button button-primary" onClick={()=>save({day:nextDay})}>前往第 {nextDay+1} 天 <ArrowRight size={18}/></button>):
      <a className="button button-primary" href={route(d,next)}>{complete[d]||tasks[key(d,next)]?'继续学习':'开始学习'} <ArrowRight size={18}/></a>}
   </div>
   <img src={import.meta.env.BASE_URL+'study.webp'} alt="" width="1240" height="443"/>
  </section>
  <div className="homeMetric">
   <a href="#history">学习数据 <ArrowRight size={15}/></a>
   <span>连续学习 <b>{streak} 天</b>　今日新完成 <b>{completed} 项</b></span>
   <a href={pending?'#recall':'#history'}>{pending?'现在复习 '+pending+' 题':'查看遗忘曲线'} <ChevronRight size={15}/></a>
  </div>
  <div className="weekline"><h2>一周试学</h2><span>{finished} / 7</span><progress value={count} max="35" aria-label="任务进度"/><a href="#review">一周复盘 <ArrowRight size={16}/></a></div>
  <div className="strip" aria-label="选择学习日">{days.map((item,i)=>
   <button key={i} ref={i===d?focus:null} aria-pressed={i===d} onClick={()=>save({day:i})}><b>DAY {number(i)} {complete[i]===5&&<Check size={15}/>}</b>{item.title}</button>)}</div>
  <div className="lessonGrid">
   <section className="panel tasks">
    <div className="between"><h2>今日任务</h2><small>约 {profile.minutes} 分钟</small></div>
    {sections.map((name,p)=>{
      const Icon=icons[p], done=tasks[key(d,p)]?.done
      return <a key={name} className="task" href={route(d,p)}>
       <span className={'tile tile'+p}><Icon size={24} strokeWidth={1.8}/></span>
       <div><b>{name}</b><span>{data.details[p]}</span></div>
       {done?<small className="pass"><CircleCheck size={16}/> 已完成</small>:<small><Clock3 size={15}/> {minutes[p]} 分钟</small>}
       <ChevronRight size={18}/>
      </a>
    })}
   </section>
   <aside className="weekSide">
    <section className="panel quote">
     <h2>今日一句</h2>
     <p><English>{data.phrase[0]}</English></p>
     <div>{data.phrase[1]}</div>
     <Listen text={data.phrase[0]}/>
    </section>
    <section className="panel stats">
     <div className="between"><h2>本周进度</h2><a className="text-link" href="#history">统计详情 <ArrowRight size={15}/></a></div><div className="meter"><progress value={count} max={35} aria-label="已完成任务"/>{count}/35</div>
     <div className="numbers"><div>今日用时<b>{seconds<60?seconds+' 秒':formatDuration(seconds)}</b></div><div>完成天数<b>{finished} 天</b></div><div>待订正<b>{needs.length} 题</b></div></div>
    </section>
   </aside>
  </div>
  {d>0&&<a className="reviewLink" href={route(d-1,3)}>隔天回忆 · 不看提示，试着再说一遍「{days[d-1].title}」 →</a>}
  {needs.length>0&&<a className="reviewLink" href={route(needs[0].d,needs[0].p)}>优先复练 · 第 {needs[0].d+1} 天的{sections[needs[0].p]} →</a>}
  {due>0&&<a className="reviewLink" href="#lab">专项学习还有 {due} 道错题待订正 →</a>}
  {study.plan?.draft&&<a href="#classic" className="reviewLink">继续上次五天强化计划的答卷 →</a>}
 </div>
}

export function WeekPlan({study,save}){
 const {trial={},profile}=study
 const {complete,tasks}=progress(trial)
 return <div className="trial subpage">
  <div className="between"><h1>一周学习计划</h1><a className="text-link" href="#review">一周复盘 <ArrowRight size={16}/></a></div>
  <p>每天约 {profile.minutes} 分钟，可在学习设置中调整。先听辨、拼读，再用当天的词句回答追问，最后练一听一读。时间紧时可分次完成。</p>
  <section className="panel outline">
   {days.map((day,d)=><article key={d}>
     <div className="between"><h2><span>DAY {number(d)}</span>{day.title}</h2>
      <a href="#home" className="text-link" onClick={()=>save({day:d})}>{complete[d]}/5 任务 <ChevronRight size={17}/></a></div>
     <p>{day.goal}</p>
     <div className="links">{sections.map((section,p)=><a key={section} href={route(d,p)} onClick={()=>save({day:d})}>{tasks[key(d,p)]?.done&&<Check size={15}/>}{p===0?day.sounds.title:p===2?day.grammar.title:section}</a>)}</div>
    </article>)}
  </section>
  <a href="#classic" className="reviewLink">五天强化计划 · {study.plan?.draft?'继续上次答卷':'查看分批翻译、历史答卷与变式复测'} →</a>
 </div>
}

export function Review({trial={},save,sessions}){
 const {errors,needs,answered,firstCorrect,complete,spoken,count,tasks}=progress(trial)
 const next=complete.findIndex(x=>x<5)
 const weak=spoken.findIndex(x=>x<2)
 const suggest=needs.length?route(needs[0].d,needs[0].p):weak>=0?route(weak,3):next>=0?route(next,sections.findIndex((s,p)=>!tasks[key(next,p)]?.done)):'#plan'
 return <div className="trial subpage">
  <div className="between"><h1>一周复盘</h1><a className="text-link" href="#home">回到学习 <ArrowRight size={16}/></a></div>
  <a href="#history" className="text-link">查看推进数据与间隔复习 <ArrowRight size={16}/></a>
  <p>选择题统计首次作答。口语按接话时需要的帮助单独记录，不折算托业分数。</p>
  <section className="panel stats">
    <div className="numbers"><div>完成任务<b>{count} / 35</b></div><div>首答正确<b>{answered?firstCorrect+' / '+answered:'待练习'}</b></div><div>独立接话<b>{spoken.filter(x=>x===2).length} 天</b></div></div>
    <a href={suggest} className="reviewLink">{needs.length?'先复习第 '+(needs[0].d+1)+' 天的'+sections[needs[0].p]:weak>=0?'关掉提示，再试一次「'+days[weak].title+'」':next>=0?'继续第 '+(next+1)+' 天 · '+days[next].title:'换一位真实的对话伙伴，抽选本周场景再练一次'} →</a>
    <label>下周想怎么调整？
    <textarea value={trial.notes||''} onChange={e=>save({notes:e.target.value})} placeholder="哪句说不出来？哪些任务需要加减时间？" maxLength={1500}/></label>
    <div className="between"><small>仅本机保存。下载内容含调整建议，不含录音和答题原文。</small>
    <a className="button button-outline" download="拾句-一周试学复盘.txt" href={'data:text/plain;charset=utf-8,'+encodeURIComponent(exportReview(trial,sessions))}>下载周报</a></div>
  </section>
  <h2>每天的接话表现</h2>
  <section className="panel outline">{days.map((item,i)=><a key={i} href={route(i,3)} className="between"><b>{i+1} · {item.title}</b><span>{tasks[key(i,3)]?.real?'已和真人练习 · ':''}{confidence[spoken[i]]||'待练习'} <ChevronRight size={15}/></span></a>)}</section>
  <h2>错题回看 · {needs.length} 道待订正</h2>
  <section className="panel outline">
   {!errors.length&&<p>暂无错题。答错后会保留选项和讲解。</p>}
   {errors.map(({d,p,n,q,wrong,count,fixed})=><article key={key(d,p)+n}>
    <div className="between"><b>第 {d+1} 天 · {sections[p]} · 错 {count} 次</b><a className="text-link" href={route(d,p)}>{fixed?'已订正':'去复练'} <ChevronRight size={16}/></a></div>
    <p>{q.text||q.audio||q.prompt}</p><p>上次错选　{q.options[wrong]}　 /　正确答案　{q.options[q.correct]}</p><p>{q.why}</p>
   </article>)}
  </section>
 </div>
}
