import {Plan} from './Plan'
import {Lab,pending} from './Lab'
import {Dictionary} from './Lookup'
import {GraduationCap} from 'lucide-react'
import { useEffect, useState } from 'react'
import { BarChart3, BookOpen, CalendarDays, CirclePlay, Settings as SettingsIcon } from 'lucide-react'
import { createRoot } from 'react-dom/client'
import { getLesson, skills } from './curriculum.js'
import { Dashboard } from './Dashboard.jsx'
import { History, Practice, Words } from './Library.jsx'
import { dayKey, dayNumber, readStudy, writeStudy } from './study.js'
import { Settings, useAudio } from './ui.jsx'
import Workout from './Workout.jsx'
import './styles.css'

const navigation = [
  { id: 'home', label: '今日学习', icon: CalendarDays },
  { id: 'plan', label: '学习计划', icon: BookOpen },
  { id: 'practice', label: '练习中心', icon: CirclePlay },
  { id: 'lab', label: '专项学习', icon: GraduationCap },
  { id: 'words', label: '我的词本', icon: BookOpen },
  { id: 'history', label: '学习记录', icon: BarChart3 },
]

function readPage() {
  const page = window.location.hash.slice(1)
  return navigation.some((item) => item.id === page) ? page : 'home'
}

function Sidebar({ page, profile, onSettings, onNavigate }) {
  return <aside className="sidebar">
    <a className="brand" href="#home" onClick={() => onNavigate('home')} aria-label="拾句 · 今日学习">
      <span className="brand-icon"><BookOpen size={30} strokeWidth={1.7} aria-hidden="true" /></span>
      <span><strong>拾句</strong><small lang="en">ENGLISH STUDIO</small></span>
    </a>
    <nav className="nav" aria-label="学习导航">
      {navigation.map(({ id, label, icon: Icon }) => <a key={id} className="nav-link" href={`#${id}`} aria-current={page === id ? 'page' : undefined} onClick={() => onNavigate(id)}>
        <Icon size={22} strokeWidth={1.75} aria-hidden="true" /><span>{label}</span>
      </a>)}
    </nav>
    <button type="button" className="profile-link" onClick={onSettings}>
      <span className="avatar">{Array.from(profile.name)[0]?.toUpperCase() || 'L'}</span>
      <span>我的学习档案</span><SettingsIcon size={18} aria-hidden="true" />
    </button>
  </aside>
}

function App() {
  const [study, setStudy] = useState(readStudy)
  const [today, setToday] = useState(() => new Date())
  const [page, setPage] = useState(readPage)
  const [session, setSession] = useState(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [storageError, setStorageError] = useState(false)
  const audio = useAudio()
  const { stopAudio } = audio

  useEffect(() => {
    setStorageError(!writeStudy(study))
  }, [study])

  useEffect(() => {
    function onHashChange() {
      const nextPage = readPage()
      setPage(nextPage)
      if (nextPage !== 'practice') setSession(null)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = new Date()
      setToday((date) => dayKey(date) === dayKey(now) ? date : now)
    }, 60_000)
    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    stopAudio()
    window.scrollTo(0, 0)
  }, [page, session?.id, stopAudio])

  const { profile, saved, sessions } = study
  const openSettings = () => setSettingsOpen(true)

  function navigate(nextPage) {
    setPage(nextPage)
    setSession(null)
  }

  const log=study.attempts||[]
  const due=pending(log)
  function record(item){
    const attempt={...item,time:Date.now()}
    setStudy(s=>({...s,attempts:[...(s.attempts||[]),attempt]}))
  }
  function start(skillId, retryId) {
    const [topic,level]=typeof retryId==='string'?retryId.split('-'):[profile.topic,profile.level]
    const skill = skills.find((item) => item.id === skillId)
    const lesson = getLesson(topic, level)
    const offset = dayNumber(new Date()) % lesson.length
    const priority=[retryId,...due.filter(x=>x.mode===skillId).map(x=>x.id)]
    const entries = [...new Set([...priority.map(id=>lesson.find(e=>e.id===id)).filter(Boolean), ...lesson.slice(offset), ...lesson.slice(0, offset)])].slice(0,3)
    setSession({
      id: crypto.randomUUID?.() ?? String(Date.now()), skill, topic, level, entries,
    })
    setPage('practice')
    if (window.location.hash !== '#practice') window.location.hash = 'practice'
  }

  function toggleSaved(id) {
    setStudy((current) => ({
      ...current,
      saved: current.saved.includes(id) ? current.saved.filter((item) => item !== id) : [...current.saved, id],
    }))
  }

  function complete(record) {
    const day = dayKey()
    setStudy((current) => {
      if (current.sessions.some((item) => item.id === session.id)) return current
      return { ...current, sessions: [...current.sessions, { ...record, day, id: session.id }] }
    })
  }

  return <div className="app-shell">
    <a href="#main-content" className="skip-link" onClick={(event) => {
      event.preventDefault()
      document.getElementById('main-content').focus()
    }}>跳到学习内容</a>
    <Sidebar page={page} profile={profile} onSettings={openSettings} onNavigate={navigate} />
    <div className="workspace">
      <header className="topbar">
        <span>学习工作台</span>
        <button className="button button-outline" onClick={openSettings}><SettingsIcon size={19} aria-hidden="true" /> 学习设置</button>
      </header>
      <main className="content" id="main-content" tabIndex={-1}>
        {storageError && <p className="notice" role="status">浏览器无法保存学习数据。本次打开期间仍可练习。</p>}
        {audio.audioError && <p className="notice" role="status">{audio.audioError}</p>}
        {page==='lab' && <Lab log={log} record={record} retry={start}/>}
        {page==='home' && due.length>0 && <a className="reviewLink" href="#lab">建议先订正 {due.length} 道错题 · 去复习 →</a>}
        {page==='plan' && <Plan plan={study.plan} save={plan=>setStudy(s=>({...s,plan}))}/> }
        {page==='home' && <a className="reviewLink" href="#plan">{study.plan?.draft?'继续上次答卷':'五天强化计划 · 分批学习与独立表达'} →</a>}
        {page === 'home' && <Dashboard study={study} today={today} audio={audio} onStart={start} onToggle={toggleSaved} />}
        {page === 'practice' && (session
          ? <Workout record={record} key={session.id} session={session} audio={audio} saved={saved} onToggle={toggleSaved} onComplete={complete} onRestart={() => start(session.skill.id)} onExit={() => navigate('practice')} />
          : <Practice profile={profile} onStart={start} onSettings={openSettings} />)}
        {page === 'words' && <Words saved={saved} audio={audio} onToggle={toggleSaved} />}
        {page === 'history' && <History sessions={sessions} today={today} minutes={profile.minutes} />}
      </main>
    </div>
    <Dictionary/>
    {settingsOpen && <Settings profile={profile} onClose={() => setSettingsOpen(false)} onSave={(nextProfile) => {
      setStudy((current) => ({ ...current, profile: nextProfile }))
      setSettingsOpen(false)
    }} />}
  </div>
}

createRoot(document.getElementById('root')).render(<App />)
