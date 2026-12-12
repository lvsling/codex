import {English,lookup} from './Lookup'
import {days, sections, route, confidence} from './week'
import {icons} from './Dashboard'
import { useState } from 'react'
import { ArrowRight, Bookmark, BookOpen, CalendarDays, Clock3, Target } from 'lucide-react'
import { allEntries, phrases, levels, skills, topics } from './curriculum.js'
import { dayNumber, dayKey, formatDuration, pastWeek } from './study.js'
import { AudioButton, SaveButton, SkillCards, skillIcons } from './ui.jsx'

export function Practice({ profile, onStart, onSettings, saved, onToggle, today, audio }) {
  const phrase=phrases[(dayNumber(today)+1)%phrases.length]
  return <>
    <div className="welcome inner-welcome">
      <h1>练习中心</h1>
      <p>选择一项技能，练习你当前的学习主题。</p>
    </div>
    <div className="practice-plan panel">
      <span className="plan-icon"><Target size={24} /></span>
      <div><h2>{topics[profile.topic].label}</h2><p className="muted">{profile.level} · {levels[profile.level]} · 每天 {profile.minutes} 分钟</p></div>
      <button className="text-link" onClick={onSettings}>调整计划 <ArrowRight size={17} /></button>
    </div>
    <SkillCards onStart={onStart} />
    <section className="phrase panel">
      <h2>每日一句</h2>
      <div className="phrase-copy"><p lang="en"><English>{phrase.sentence}</English></p><span>{phrase.translation}</span></div>
      <div className="phrase-actions"><AudioButton entry={phrase} audio={audio}/><SaveButton entry={phrase} saved={saved.includes(phrase.id)} onToggle={onToggle}/></div>
    </section>
  </>
}

export function Words({ saved, audio, onToggle }) {
  const [visible, setVisible] = useState([])
  const entries = saved.map((id) => allEntries.get(id)).filter(Boolean).reverse()

  function toggleMeaning(id) {
    setVisible((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id])
  }

  return <>
    <div className="welcome inner-welcome"><h1>我的词本</h1><p>收藏的单词和句子都在这里，随时复习。</p></div>
    {entries.length === 0 ? <section className="empty panel">
      <span className="empty-icon"><Bookmark size={27} /></span>
      <h2>还没有收藏</h2><p>在每日一句或练习反馈里点一下收藏，就能留到这里复习。</p>
      <a className="button button-primary" href="#practice">去看每日一句 <ArrowRight size={18} /></a>
    </section> : <section className="panel words-panel" aria-label="收藏列表">
      <div className="list-heading"><BookOpen size={20} /> 已收藏 {entries.length} 条</div>
      {entries.map((entry) => {
        const disclosed = visible.includes(entry.id)
        return <article className="word-row" key={entry.id}>
          <div className="word-copy">
            <h2 lang="en"><English>{entry.word}</English></h2>
            {entry.word !== entry.sentence && <p lang="en"><English>{entry.sentence}</English></p>}
            {disclosed && <p className="translation">{entry.word === entry.sentence ? entry.translation : `${entry.definition} · ${entry.translation}`}</p>}
          </div>
          <div className="row-actions">
            <button className="text-link" aria-expanded={disclosed} onClick={() => toggleMeaning(entry.id)}>{disclosed ? '隐藏释义' : '查看释义'}</button>
            <AudioButton entry={entry} audio={audio} compact />
            <SaveButton entry={entry} saved onToggle={onToggle} compact />
          </div>
        </article>
      })}
    </section>}
  </>
}

export function History({ sessions, today, minutes }) {
  const week = pastWeek(today)
  const minutesPerDay = new Map()
  for (const session of sessions) {
    minutesPerDay.set(session.day, (minutesPerDay.get(session.day) ?? 0) + session.seconds)
  }
  const total = sessions.reduce((sum, session) => sum + session.seconds, 0)

  return <>
    <div className="welcome inner-welcome"><h1>学习记录</h1><p>回顾练过的内容，看看进步如何积累。</p></div>
    <a className="reviewLink" href="#review">一周试学 · 查看错题和接话表现 →</a>
    <section className="panel week-panel" aria-labelledby="week-title">
      <div className="section-heading"><h2 id="week-title">最近 7 天</h2><span className="muted"><Target size={16} /> 每日目标 {minutes} 分钟</span></div>
      <div className="week-chart">
        {week.map((date, index) => {
          const day = dayKey(date)
          const seconds = minutesPerDay.get(day) ?? 0
          return <div className="week-day" key={day}>
            <span className="day-value">{seconds ? formatDuration(seconds) : '—'}</span>
            <div className="day-track" aria-hidden="true"><div style={{ height: seconds ? `max(4px, ${Math.min(seconds / (minutes * 60), 1) * 100}%)` : 0 }} /></div>
            <time dateTime={day} className={index === 6 ? 'current-day' : ''} aria-label={`${day}，${formatDuration(seconds)}`}>{index === 6 ? '今天' : `${date.getMonth() + 1}/${date.getDate()}`}</time>
          </div>
        })}
      </div>
    </section>
    <section className="panel history-panel" aria-labelledby="history-title">
      <div className="list-heading"><h2 id="history-title">已完成的练习</h2><span className="muted"><Clock3 size={16} /> 共 {sessions.length} 次 · {formatDuration(total)}</span></div>
      {sessions.length === 0 ? <div className="empty history-empty">
        <span className="empty-icon"><CalendarDays size={25} /></span>
        <h3>完成一次练习，记录就会出现在这里</h3>
        <a className="text-link" href="#practice">去练习 <ArrowRight size={17} /></a>
      </div> : [...sessions].reverse().map((session) => {
        if(session.skill==='week'){
          const {d,p,day,seconds}=session
          const Icon=icons[p]
          return <a className="history-row" href={route(d,p)} key={session.id}>
            <span className={'tile tile'+p}><Icon size={21}/></span>
            <div><h3>{sections[p]}</h3><p className="muted">{days[d].title} · {day}</p></div>
            <div className="history-outcome"><strong>{p===3?confidence[session.rating]:session.correct+' / '+session.total+' 题'}</strong><span className="muted">{formatDuration(seconds)}</span></div>
          </a>
        }
        const skill = skills.find((item) => item.id === session.skill)
        const Icon = skillIcons[session.skill]
        return <article className="history-row" key={session.id}>
          <span className={`history-kind skill-icon ${session.skill}`}><Icon size={23} /></span>
          <div><h3>{skill.title}</h3><p className="muted">{topics[session.topic].label} · {session.level} · {session.day}</p></div>
          <div className="history-outcome"><strong>{session.correct} / {session.total} 题</strong><span className="muted">{formatDuration(session.seconds)}</span></div>
        </article>
      })}
    </section>
  </>
}
