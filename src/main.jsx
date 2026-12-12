import {answer,cardsFor} from './memory'
import {Recall} from './Recall'
import {lazy,Suspense} from 'react'
import {Plan} from './Plan'
import {Lab,pending} from './Lab'
import {Dictionary} from './Lookup'
import {GraduationCap} from 'lucide-react'
import { useEffect, useState } from 'react'
import { BarChart3, BookOpen, CalendarDays, House, CirclePlay, Settings as SettingsIcon } from 'lucide-react'
import { createRoot } from 'react-dom/client'
import { getLesson, skills } from './curriculum.js'
import { WeekLesson } from './WeekLesson'
import { silence } from './Listen'
import { Dashboard, WeekPlan, Review } from './Dashboard.jsx'
import { History, Practice, Words } from './Library.jsx'
import { dayKey, dayNumber, readStudy, writeStudy } from './study.js'
import { Settings, useAudio } from './ui.jsx'
import Workout from './Workout.jsx'
import './styles.css'
import './week.css'
import './insights.css'

const Insights=lazy(()=>import('./Insights').then(m=>({default:m.Insights})))

const navigation = [
  { id: 'home', label: '今日学习', icon: House },
  { id: 'plan', label: '学习计划', icon: CalendarDays },
  { id: 'practice', label: '练习中心', icon: CirclePlay },
  { id: 'lab', label: '专项学习', icon: GraduationCap },
  { id: 'words', label: '我的词本', icon: BookOpen },
  { id: 'history', label: '学习记录', icon: BarChart3 },
]

function readPage() {
  const page = window.location.hash.slice(1)
  if (/^week\/[1-7]\/[1-5]$/.test(page) || ['classic','review','recall'].includes(page)) return page
  return navigation.some((item) => item.id === page) ? page : 'home'
}

function Sidebar({ page, profile, onSettings, onNavigate }) {
  return <aside className="sidebar">
    <a className="brand" href="#home" onClick={() => onNavigate('home')} aria-label="拾句 · 今日学习">
      <span className="brand-icon"><BookOpen size={30} strokeWidth={1.7} aria-hidden="true" /></span>
      <span><strong>拾句</strong><small lang="en">STUDIO</small></span>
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
    silence()
    window.dispatchEvent(new Event('closeDictionary'))
    window.scrollTo(0, 0)
  }, [page, session?.id, stopAudio])

  const { profile, saved, sessions } = study
  const openSettings = () => setSettingsOpen(true)

  function navigate(nextPage) {
    setPage(nextPage)
    setSession(null)
  }

  const trial=study.trial||{}
  const pageKey=page.startsWith('week/')?'home':page==='classic'?'plan':['review','recall'].includes(page)?'history':page
  const [,day,part]=page.split('/').map(x=>Number(x)-1)
  function saveTrial(patch){
    setStudy(s=>({...s,trial:{...s.trial,...patch}}))
  }
  function updateTask(id,patch,session){
    setStudy(s=>{
      const tasks=s.trial?.tasks||{}
      return {...s,
        trial:{...s.trial,day,tasks:{...tasks,[id]:{...tasks[id],...patch}}},
        sessions:session?[...s.sessions,session]:s.sessions}
    })
  }
  function finishTask(id,session){
    updateTask(id,{done:true},{...session,id:crypto.randomUUID?.()??String(Date.now())})
  }
  useEffect(()=>{
    if(page.startsWith('week/'))saveTrial({day})
  },[page])
  function respond(d,p,n,choice,seconds=null){
    const updated=answer(trial,d,p,n,choice,dayKey(),seconds)
    setStudy(s=>({...s,trial:updated}))
    return updated.memory[d+'-'+p+'-'+n].date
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
    <Sidebar page={pageKey} profile={profile} onSettings={openSettings} onNavigate={navigate} />
    <div className="workspace">
      <header className="topbar">
        <span>{page==='home'?'学习工作台':navigation.find(item=>item.id===pageKey).label}</span>
        <button className="button button-outline" onClick={openSettings}><SettingsIcon size={19} aria-hidden="true" /> 学习设置</button>
      </header>
      <main className="content" id="main-content" tabIndex={-1}>
        {storageError && <p className="notice" role="status">浏览器无法保存学习数据。本次打开期间仍可练习。</p>}
        {audio.audioError && <p className="notice" role="status">{audio.audioError}</p>}
        {page==='lab' && <Lab log={log} record={record} retry={start}/>}
        {page==='classic' && <Plan plan={study.plan} save={plan=>setStudy(s=>({...s,plan}))}/>}
        {page==='plan' && <WeekPlan study={study} save={saveTrial}/>}
        {page==='review' && <Review sessions={sessions} trial={trial} save={saveTrial}/>}
        {page.startsWith('week/') && <WeekLesson key={page} study={study} d={day} p={part} update={updateTask} toggle={toggleSaved} finish={finishTask} respond={respond}/>}
        {page==='home' && <Dashboard study={study} save={saveTrial} today={today} due={due.length}/>}
        {page === 'practice' && (session
          ? <Workout record={record} key={session.id} session={session} audio={audio} saved={saved} onToggle={toggleSaved} onComplete={complete} onRestart={() => start(session.skill.id)} onExit={() => navigate('practice')} />
          : <Practice saved={saved} audio={audio} onToggle={toggleSaved} today={today} profile={profile} onStart={start} onSettings={openSettings} />)}
        {page === 'words' && <Words saved={saved} audio={audio} onToggle={toggleSaved} />}
        {page==='recall' && <Recall cards={cardsFor(trial,dayKey(today))} onAnswer={(card,choice,seconds)=>respond(card.d,card.p,card.n,choice,seconds)}/>}
        {page==='history' && <Suspense fallback={<p role="status">正在加载学习数据…</p>}><Insights study={study} today={today}/><History sessions={sessions}/></Suspense>}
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
