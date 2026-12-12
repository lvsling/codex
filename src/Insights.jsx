import {useState} from 'react'
import {ArrowRight, ChartNoAxesCombined, Clock3, Flame, CalendarCheck, Target, Check, RotateCcw} from 'lucide-react'
import {activity,skillsSummary} from './activity'
import {addDays,cardsFor,curveValue,retentionSamples} from './memory'
import {dayKey,formatDuration} from './study'
import {progress,days,route,sections,key} from './week'


const fraction=(n,base)=>base?Math.round(100*n/base)+'%':'—'
const short=date=>date.slice(5).replace('-','/')
const duration=s=>s>=3600?Math.floor(s/3600)+' 小时 '+Math.floor(s%3600/60)+' 分':formatDuration(s)

function Metric({icon:Icon,label,value,detail}){
 return <div className="statBox">
   <span><Icon size={17}/>{label}</span><strong>{value}</strong><small>{detail}</small>
 </div>
}

function ActivityChart({stats,minutes}){
 const [mode,setMode]=useState('seconds')
 const {series}=stats
 const [focus,select]=useState(series.length-1)
 const selected=series[focus]
 const time=mode==='seconds'
 const max=Math.max(time?minutes*60:1,...series.map(point=>point[mode]))
 return <section className="panel sheet">
   <div className="between">
     <h2>学习趋势</h2>
     <div className="segment">
       <button aria-pressed={time} onClick={()=>setMode('seconds')}>时长</button>
       <button aria-pressed={!time} onClick={()=>setMode('completed')}>新完成任务</button>
     </div>
   </div>
   <p className="dataCaption" aria-live="polite">{short(selected.day)}　{duration(selected.seconds)}　·　首次完成 {selected.completed} 项</p>
   <div className="activityGraph">
    {time&&<span style={{bottom:(minutes*6000/max)+'%'}} className="goalLine"><span>目标 {minutes} 分钟</span></span>}
    {series.map(({day,seconds,completed},i)=>{
      const amount=time?seconds:completed
      return <button type="button" key={day} className="dateBar" aria-pressed={i===focus}
        aria-label={day+'，'+duration(seconds)+'，新完成 '+completed+' 项'} onFocus={()=>select(i)} onMouseEnter={()=>select(i)} onClick={()=>select(i)}>
       <span style={{height:amount?'max(4px, '+(amount*100/max)+'%)':'3px'}} className={amount?'':'zero'}/>
       {(i===series.length-1||i===0||(i%Math.ceil(series.length/7)===0&&i<series.length-Math.ceil(series.length/7)))&&
         <small>{i===series.length-1?'今天':short(day)}</small>}
      </button>
    })}
   </div>
   <small>{time?'统计已完成的试学任务、练习中心和间隔复习用时。':'按首次完成日期统计 35 项试学任务，重复练习不重复计数。'}</small>
 </section>
}

function Queue({cards,today}){
 const due=cards.filter(c=>c.due)
 const pending=cards.filter(c=>c.date===null).length
 const tomorrow=addDays(today,1)
 return <section className="panel sheet queue">
   <div className="between"><h2>间隔复习</h2><RotateCcw size={20}/></div>
   <div className="dueNumber"><b>{due.length}</b> 题待复习</div>
   <p>{pending?'有 '+pending+' 道旧题缺少作答日期，本次复测后开始计时。':!cards.length?'试学答题后，系统会自动安排下一次复习。':due.length?'优先复习答错和已到期的题目。':'下次复习在 '+short(cards[0].date)+'，也可以提前练习。'}</p>
   <div className="upcoming">
    <span>已学 <b>{cards.length} / 56</b></span>
    <span>明日到期 <b>{cards.filter(c=>c.date===tomorrow).length} 题</b></span>
   </div>
   <a className="button button-primary" href={cards.length?'#recall':'#home'}>{due.length?'开始复习':cards.length?'提前复习':'开始学习'} <ArrowRight size={16}/></a>
 </section>
}

function Curve({reviews,cards,today}){
 const [offset,setOffset]=useState(3)
 const bins=retentionSamples(reviews)
 const measured=bins.reduce((sum,b)=>sum+b.count,0)
 const hits=bins.reduce((sum,b)=>sum+b.hits,0)
 const x=t=>t*100/14
 const y=value=>100-value
 const points=withReview=>{
   const coords=[]
   for(let i=0;i<=140;i++){
     const t=i/10
     if(withReview&&[1,4,11].includes(t))coords.push([x(t),y(curveValue(t-.00001,true))])
     coords.push([x(t),y(curveValue(t,withReview))])
   }
   return coords.map(pair=>pair.join(',')).join(' ')
 }
 return <section className="panel sheet memoryPlot">
   <div className="between"><h2>遗忘曲线</h2><small>模型示意 · 非个人实测</small></div>
   <p className="dataCaption">从首次答对一题开始，比较未来两周的记忆保持率。</p>
   <div className="plotLayout">
    <div>
     <div className="legend">
      <span><i/>按期答对</span><span><i/>不复习</span>
     </div>
     <div className="curve">
      {[0,25,50,75,100].map(v=><div className="gridline" style={{bottom:v+'%'}} key={v}><span>{v}%</span></div>)}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
       <polyline points={points(false)} stroke="#ad682e" strokeDasharray="5 5"/>
       <polyline points={points(true)} stroke="#28704d"/>
      </svg>
      {[0,1,4,7,11,14].map(v=><span className="xLabel" key={v} style={{left:x(v)+'%'}}>{v}</span>)}
      <div className="cursorLine" style={{left:x(offset)+'%'}}>
       {[false,true].map(withReview=><i key={String(withReview)} style={{bottom:curveValue(offset,withReview)+'%'}}/>)}
      </div>
      <input aria-label="查看学习后第几天" type="range" min={0} max={14} step={1} value={offset} onChange={e=>setOffset(+e.target.value)}/>
     </div>
     <div className="readout" aria-live="polite">
      <b>{offset?offset+' 天后':'刚学完'}</b>
      <span>按期答对 <strong>{Math.round(curveValue(offset,true))}%</strong></span>
      <span>不复习 <strong>{Math.round(curveValue(offset,false))}%</strong></span>
     </div>
     <small>拖动曲线查看各天估算。复习当天显示答对后的数值。</small>
    </div>
    <div className="observations">
      <div className="between"><h3>跨日复测正确率</h3><b>{fraction(hits,measured)}</b></div>
      <p>按距离上次作答的天数分组，统计间隔复习中的实际答题结果。</p>
      {bins.map(({label,count,hits})=><div className="bin" key={label}><span>{label}</span><progress value={hits} max={count||1} aria-label={label+'答对 '+hits+' 题'}/><b>{count?hits+'/'+count:'—'}</b></div>)}
      <small>{measured?'已记录 '+measured+' 次跨日复测。样本量少时波动较大。':'暂无跨日样本。同日反复练习不计入。'}</small>
    </div>
   </div>
   {cards.length>0&&<div className="agenda">
    <div className="between"><h3>未来 7 天复习安排</h3><small>按目前到期日统计，不含今天和后续新增题</small></div>
    <div className="agendaDays">{Array.from({length:7},(_,i)=>{
      const date=addDays(today,i+1)
      const n=cards.filter(card=>card.date===date).length
      return <div key={date} className={n?'planned':''}><small>{short(date)}</small><b>{n} 题</b></div>
    })}</div>
   </div>}
   <details><summary>如何估算和安排复习？</summary>
    <p>首次答对后隔 1 天复习。到期且跨日答对，间隔依次延长至 3、7、14、30、60 天。答错回到当天待复习，订正后隔 1 天再测。提前练习不会升级。</p>
    <p>图中假定保持率随时间指数衰减，半衰期取当前间隔的两倍，每次按期答对重置为 100%。第 1、4、11 天为示例复习日。曲线仅用于解释间隔复习，不预测个人成绩。</p>
   </details>
 </section>
}

function ProgressMap({summary,series}){
 const {tasks,count,spoken,finished}=summary
 const thisWeek=series.slice(-7)
 const pace=thisWeek.reduce((total,day)=>total+day.completed,0)
 const studyDays=thisWeek.filter(day=>day.completed>0).length
 const next=days.findIndex((_,d)=>summary.complete[d]!==5)
 const part=sections.findIndex((_,p)=>!tasks[key(next,p)]?.done)
 const labels=['拼读','词汇','语法','口语','托业']
 const real=days.filter((_,i)=>tasks[key(i,3)]?.real).length
 return <section className="panel sheet">
  <div className="between"><h2>课程推进</h2><b>{count} / 35 项</b></div>
  <p className="dataCaption">完成 {finished} 天 · 选择任一格继续练习</p>
  <div className="taskMatrix">
   <span/>{days.map((_,d)=><small key={d}>D{d+1}</small>)}
   {sections.map((title,p)=><div className="matrixRow" key={title}>
     <span>{labels[p]}</span>
     {days.map((day,d)=>{
       const task=tasks[key(d,p)]
       const status=task?.done?'已完成':task?'进行中':'未开始'
       const name=day.title+' · '+title+' · '+status
       return <a key={d} title={name} aria-label={name} href={route(d,p)} className={task?.done?'filled':task?'partial':''}>{task?.done?<Check size={15}/>:task?'•':''}</a>
     })}
   </div>)}
  </div>
  <div className="legend matrixKey"><span><i/>已完成</span><span><i/>进行中</span><span><i/>未开始</span></div>
  <p>近 7 天新增 {pace} 项{studyDays>0&&'，有新进度的 '+studyDays+' 天平均每天完成 '+(pace/studyDays).toFixed(1)+' 项'}。</p>
  {next>=0&&<a className="text-link" href={route(next,part)}>继续未完成的任务 · 第 {next+1} 天{sections[part]} <ArrowRight size={16}/></a>}
  <p>口语自评能独立接话 {spoken.filter(v=>v===2).length} 天，实际与他人练习 {real} 天。</p>
 </section>
}

function Skills({trial,summary}){
 const rows=skillsSummary(trial)
 const {answered,errors,firstCorrect,needs}=summary
 return <section className="panel sheet">
   <div className="between"><h2>分项表现</h2><a className="text-link" href="#review">错题回看 <ArrowRight size={16}/></a></div>
   <p className="dataCaption">一周试学选择题 · 历次答错 {errors.length} 题，已订正 {errors.length-needs.length} 题</p>
   <div className="skillRows">
    <small>分项</small><small>已答</small><small>首答</small><small>最近一次</small>
    {rows.map(row=><div className="matrixRow" key={row.label}>
     <span>{row.label.replace('音标与自然拼读','音标拼读')}</span>
     <span>{row.answered}/{row.total}</span><span>{fraction(row.first,row.answered)}</span>
     <b>{fraction(row.latest,row.answered)}</b>
    </div>)}
   </div>
   <p>总正确率　{fraction(firstCorrect,answered)} → {fraction(answered-needs.length,answered)}</p>
   <small>仅比较已答题目的首次与最新答案，含当日订正。</small>
   {summary.needs.length>0&&<p>建议优先复习第 {summary.needs[0].d+1} 天的{sections[summary.needs[0].p]}，其中一题已错 {summary.needs[0].count} 次。</p>}
 </section>
}

export function Insights({study,today}){
 const [range,setRange]=useState(7)
 const {trial={},profile}=study
 const stats=activity(study,today,range)
 const {seconds,previousSeconds,activeDays,goalDays,streak,bestStreak,series}=stats
 const delta=seconds-previousSeconds
 const cards=cardsFor(trial,dayKey(today))
 const summary=progress(trial)
 const newTasks=series.reduce((s,row)=>s+row.completed,0)
 return <div className="trial insights">
   <div className="between reportTitle">
    <h1>学习数据</h1>
    <a className="text-link" href="#review">一周复盘与下载 <ArrowRight size={16}/></a>
   </div>
   <div className="between period">
    <h2>近 {range} 天概览</h2>
    <div className="segment">{[7,14,30].map(n=><button key={n} aria-pressed={range===n} onClick={()=>setRange(n)}>{n} 天</button>)}</div>
   </div>
   <div className="kpis panel">
    <Metric icon={Clock3} label="累计学习" value={duration(seconds)} detail={previousSeconds?'比前 '+range+' 天'+(delta===0?'持平':(delta>0?'多 ':'少 ')+duration(Math.abs(delta))):'前 '+range+' 天无用时记录'}/>
    <Metric icon={Flame} label="连续学习" value={streak+' 天'} detail={'历史最长 '+bestStreak+' 天'}/>
    <Metric icon={CalendarCheck} label="达标天数" value={goalDays+' 天'} detail={'有学习记录 '+activeDays+' 天'}/>
    <Metric icon={ChartNoAxesCombined} label="新完成任务" value={newTasks+' 项'} detail={'试学还剩 '+(35-summary.count)+' 项'}/>
   </div>
   <div className="reportGrid">
    <ActivityChart key={range} stats={stats} minutes={profile.minutes}/>
    <Queue cards={cards} today={dayKey(today)}/>
   </div>
   <div className="between period"><h2>一周试学 · 全部记录</h2><a className="text-link" href="#plan"><Target size={16}/> 课程计划</a></div>
   <Curve reviews={trial.reviews} cards={cards} today={dayKey(today)}/>
   <div className="reportGrid split">
    <ProgressMap series={series} summary={summary}/>
    <Skills trial={trial} summary={summary}/>
   </div>
   <small>数据保存在此浏览器。达标天数按当前每日目标计算，连续学习统计截至今天或昨天。</small>
 </div>
}
