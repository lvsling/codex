import {useEffect, useRef, useState} from 'react'
import {ArrowLeft, ArrowRight, CalendarDays, CircleCheck} from 'lucide-react'
import {Question} from './WeekLesson'
import {silence} from './Listen'
import {sections} from './week'
import './recall.css'

function RecallCard({card, position, total, onAnswer, advance}) {
  const [result, setResult] = useState(null)
  const answered = useRef(false)
  const clock = useRef({elapsed: 0, since: null})
  const {d,p,n,q} = card

  useEffect(() => {
    function trackVisibility() {
      const now = performance.now()
      const c = clock.current
      if (c.since !== null) c.elapsed += now - c.since
      c.since = document.hidden ? null : now
    }
    trackVisibility()
    document.addEventListener('visibilitychange', trackVisibility)
    return () => {
      document.removeEventListener('visibilitychange', trackVisibility)
      silence()
    }
  }, [])

  function submit(choice) {
    if (answered.current) return
    answered.current = true
    const {elapsed, since} = clock.current
    const ms = elapsed + (since === null ? 0 : performance.now() - since)
    const date = onAnswer(card, choice, Math.max(1, Math.round(ms / 1000)))
    setResult({choice, date, correct: choice === q.correct})
  }

  return <>
    <div className="recall-progress">
      <span>第 {d+1} 天 · {sections[p]}</span>
      <progress aria-label="本轮已答" max={total} value={position + Number(!!result)}/>
      <b>{position+1} / {total}</b>
    </div>
    <Question question={q} index={p===1 ? n : undefined} history={result ? [result.choice] : []}
      allowRetry={false} choose={submit}/>
    {result && <div className="between recall-actions">
      <span role="status"><CalendarDays size={17}/> 下次复习 <time dateTime={result.date}>{result.date}</time></span>
      <button className="button button-primary" onClick={()=>advance(result)}>
        {position+1===total ? '查看本轮结果' : '下一题'} <ArrowRight size={16}/>
      </button>
    </div>}
  </>
}

export function Recall({cards, onAnswer}) {
  // Keep order and content stable while the parent updates each item's next due date.
  const [initial] = useState(()=>cards.slice())
  const [queue, setQueue] = useState(()=>initial.filter(c=>c.due))
  const [results, setResults] = useState([])
  const title = useRef(null)
  const active = queue[results.length]
  const practiceLength = Math.min(5,initial.length)
  const correct = results.filter(r=>r.correct).length
  const nextDate = results.map(r=>r.date).sort()[0]

  function advance(result) {
    silence()
    setResults(prev=>[...prev,result])
    title.current?.focus({preventScroll:true})
    window.scrollTo(0,0)
  }

  return <div className="trial subpage learn recall">
    <a href="#history" className="text-link"><ArrowLeft size={16}/> 返回学习记录</a>
    <h1 ref={title} tabIndex={-1}>{queue[0] && !queue[0].due ? '提前复习' : '间隔复习'}</h1>
    {active ? <RecallCard key={active.id} card={active} position={results.length} total={queue.length}
      onAnswer={onAnswer} advance={advance}/> :
      <section className="panel recall-summary">
        {results.length>0 ? <>
          <h2><CircleCheck size={22}/> 完成本轮复习</h2>
          <p>共复习 {results.length} 题，答对 {correct} 题。{nextDate && <>本轮题目最早于 <time dateTime={nextDate}>{nextDate}</time> 再次复习。</>}</p>
          <a className="button button-primary" href="#history">查看学习记录 <ArrowRight size={16}/></a>
        </> : initial.length ? <>
          <h2>目前没有到期的题目</h2>
          <p>可以先学新内容，或提前复习已学过的题目。</p>
          <div className="buttons">
            <button className="button button-primary" onClick={()=>setQueue(initial.slice(0,practiceLength))}>
              提前复习 {practiceLength} 题 <ArrowRight size={16}/>
            </button>
            <a href="#home" className="button button-outline">今日学习</a>
          </div>
        </> : <>
          <h2>先完成一道试学题</h2>
          <p>一周试学中的选择题会在作答后加入复习计划。</p>
          <a className="button button-primary" href="#home">去学习 <ArrowRight size={16}/></a>
        </>}
      </section>}
  </div>
}
