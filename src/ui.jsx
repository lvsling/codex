import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, BookOpen, Bookmark, Clock3, Headphones, Pencil, Volume2, X } from 'lucide-react'
import {clips} from './weekClips'
import {allEntries} from './curriculum'
import {silence} from './Listen'
import { levels, skills, topics } from './curriculum.js'

export const skillIcons = { vocab: BookOpen, listening: Headphones, sentence: Pencil }

export function SkillCards({ onStart }) {
  return <div className="skill-grid">
    {skills.map((skill) => {
      const Icon = skillIcons[skill.id]
      return <button className="skill-card panel" key={skill.id} onClick={() => onStart(skill.id)}>
        <span className={`skill-tile ${skill.id}`}><Icon size={39} strokeWidth={1.65} aria-hidden="true" /></span>
        <span className="skill-copy">
          <strong>{skill.title}</strong>
          <span className="muted">{skill.description}</span>
          <span className="skill-meta"><Clock3 size={16} /> 约 {skill.minutes} 分钟 <ArrowRight className="skill-arrow" size={19} /></span>
        </span>
      </button>
    })}
  </div>
}

export function useAudio() {
  const player = useRef(null)
  const [playing, setPlaying] = useState(null)
  const [audioError, setAudioError] = useState('')

  useEffect(() => () => player.current?.pause(), [])

  const stopAudio = useCallback(() => {
    player.current?.pause()
    player.current = null
    setPlaying(null)
    setAudioError('')
  }, [])

  async function playAudio(id, speed = 1) {
    stopAudio()
    silence()
    const audio = new Audio(clips[allEntries.get(id)?.sentence] || `${import.meta.env.BASE_URL}audio/${id}.mp3`)
    player.current = audio
    audio.playbackRate = speed
    audio.onended = () => {
      if (player.current === audio) stopAudio()
    }
    try {
      await audio.play()
      if (player.current === audio) setPlaying({ id, speed })
    } catch {
      if (player.current === audio) setAudioError('音频暂时无法播放，请重试。')
    }
  }

  return { playing, audioError, playAudio, stopAudio }
}

export function AudioButton({ entry, audio, slow = false, label = '朗读', compact = false }) {
  const speed = slow ? 0.75 : 1
  const isPlaying = audio.playing?.id === entry.id && audio.playing.speed === speed
  return <button type="button" className={compact ? 'icon-button' : 'button button-outline'} onClick={() => isPlaying ? audio.stopAudio() : audio.playAudio(entry.id, speed)} aria-label={label} aria-pressed={isPlaying}>
    <Volume2 size={compact ? 18 : 21} aria-hidden="true" />
    {!compact && (isPlaying ? '播放中' : label)}
  </button>
}

export function SaveButton({ entry, saved, onToggle, compact = false }) {
  return <button type="button" className={compact ? 'icon-button' : 'button button-outline'} aria-label={saved ? '取消收藏' : '收藏'} aria-pressed={saved} onClick={() => onToggle(entry.id)}>
    <Bookmark size={compact ? 18 : 21} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
    {!compact && (saved ? '已收藏' : '收藏')}
  </button>
}

export function Settings({ profile, onClose, onSave }) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  return <dialog className="settings-dialog" ref={dialog} aria-labelledby="settings-title" onCancel={(event) => { event.preventDefault(); onClose() }}>
    <div className="dialog-top">
      <div>
        <h2 id="settings-title">学习设置</h2>
        <p className="muted">时长用于分配每日试学时间，水平和主题用于练习中心。</p>
      </div>
      <button type="button" className="icon-button" aria-label="关闭设置" onClick={onClose}><X size={21} /></button>
    </div>
    <form className="settings-form" onSubmit={(event) => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      onSave({ name: data.get('name').trim(), level: data.get('level'), topic: data.get('topic'), minutes: Number(data.get('minutes')) })
    }}>
      <label>怎么称呼你？<input name="name" defaultValue={profile.name} maxLength={24} placeholder="你的昵称" /></label>
      <label>当前英语水平
        <select name="level" defaultValue={profile.level}>
          {Object.entries(levels).map(([value, label]) => <option key={value} value={value}>{value} · {label}</option>)}
        </select>
      </label>
      <label>主要学习目标
        <select name="topic" defaultValue={profile.topic}>
          {Object.entries(topics).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <label>每日学习时长
        <select name="minutes" defaultValue={profile.minutes}>
          {[5, 10, 15, 20, 30].map((minutes) => <option key={minutes} value={minutes}>{minutes} 分钟</option>)}
        </select>
      </label>
      <div className="dialog-actions">
        <button type="button" className="button button-outline" onClick={onClose}>取消</button>
        <button className="button button-primary" type="submit">保存设置</button>
      </div>
    </form>
  </dialog>
}
