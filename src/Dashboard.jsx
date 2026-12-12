import {English,lookup} from './Lookup'
import { ArrowRight } from 'lucide-react'
import { phrases, skills, topics } from './curriculum.js'
import { dayKey, dayNumber, formatDuration } from './study.js'
import { AudioButton, SaveButton, SkillCards } from './ui.jsx'

const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']

export function Dashboard({ study, today, audio, onStart, onToggle }) {
  const { profile, sessions, saved } = study
  const dateKey = dayKey(today)
  const todaySessions = sessions.filter((session) => session.day === dateKey)
  const seconds = todaySessions.reduce((total, session) => total + session.seconds, 0)
  const reachedGoal = seconds >= profile.minutes * 60
  const progress = Math.min(100, (seconds / (profile.minutes * 60)) * 100)
  const recommendedSkill = skills.find((skill) => !todaySessions.some((session) => (
    session.skill === skill.id && session.topic === profile.topic && session.level === profile.level
  ))) ?? skills[0]
  const topic = topics[profile.topic]
  const phrase = phrases[(dayNumber(today) + 1) % phrases.length]

  return <>
    <div className="welcome">
      <time dateTime={dateKey}>{today.getMonth() + 1}月{today.getDate()}日 · {weekdays[today.getDay()]}</time>
      <h1>你好，{profile.name || '学习者'}</h1>
      <p>每天练一点，把英语用进生活里。</p>
    </div>

    <div className="today-grid">
      <section className="hero" aria-labelledby="recommended-title">
        <div className="hero-art" aria-hidden="true"><span>hello.</span></div>
        <div className="hero-body">
          <div className="hero-label">今日推荐</div>
          <h2 id="recommended-title">{topic.title}</h2>
          <p>{topic.description}</p>
          <button className="button button-hero" onClick={() => onStart(recommendedSkill.id)}>
            开始今日练习 <ArrowRight size={19} aria-hidden="true" />
          </button>
        </div>
      </section>

      <section className="goal panel" aria-labelledby="goal-title">
        <h2 id="goal-title">今日目标</h2>
        <div className="goal-ring" style={{ '--progress': `${progress}%` }} role="progressbar" aria-label="今日学习时长" aria-valuemin={0} aria-valuemax={profile.minutes * 60} aria-valuenow={Math.min(seconds, profile.minutes * 60)} aria-valuetext={`已练习 ${formatDuration(seconds)}，目标 ${profile.minutes} 分钟`}>
          <div className="goal-ring-center">
            <strong>{Math.floor(seconds / 60)} / {profile.minutes}</strong><span>分钟</span>
          </div>
        </div>
        <p>{reachedGoal ? '已达成今天的学习目标。' : seconds > 0 ? `今天已练习 ${formatDuration(seconds)}，继续加油！` : '完成一项练习，迈出今天的第一步。'}</p>
      </section>
    </div>

    <section className="skills-section" aria-labelledby="skills-title">
      <div className="section-heading">
        <h2 id="skills-title">练习一项技能</h2>
        <a className="text-link" href="#practice">全部练习 <ArrowRight size={18} aria-hidden="true" /></a>
      </div>
      <SkillCards onStart={onStart} />
    </section>

    <section className="phrase panel" aria-labelledby="phrase-title">
      <h2 id="phrase-title">每日一句</h2>
      <div className="phrase-copy">
        <p lang="en"><English>{phrase.sentence}</English></p>
        <span>{phrase.translation}</span>
      </div>
      <div className="phrase-actions">
        <AudioButton entry={phrase} audio={audio} />
        <SaveButton entry={phrase} saved={saved.includes(phrase.id)} onToggle={onToggle} />
      </div>
    </section>
  </>
}
