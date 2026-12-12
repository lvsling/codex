import { levels, topics } from './curriculum.js'

const storageKey = 'shiju-study-v1'
export const defaultProfile = { name: '', level: 'A2', topic: 'daily', minutes: 15 }

export function readStudy() {
  const initial = { profile: defaultProfile, saved: [], sessions: [] }
  try {
    const data = JSON.parse(localStorage.getItem(storageKey))
    const profile = data?.profile
    if (!profile || !Object.hasOwn(levels, profile.level) || !Object.hasOwn(topics, profile.topic)) return initial
    return {
      profile: { ...defaultProfile, ...profile },
      plan: data.plan,
      trial: data.trial,
      attempts: Array.isArray(data.attempts) ? data.attempts : [],
      saved: Array.isArray(data.saved) ? data.saved : [],
      sessions: Array.isArray(data.sessions) ? data.sessions : [],
    }
  } catch {
    return initial
  }
}

export function writeStudy(study) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(study))
    return true
  } catch {
    return false
  }
}

export function dayKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function dayNumber(date) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000)
}

export function pastWeek(today) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today)
    date.setDate(date.getDate() - (6 - index))
    return date
  })
}

export function formatDuration(seconds) {
  if (seconds < 60) return `${seconds} 秒`
  const minutes = Math.floor(seconds / 60)
  return `${minutes} 分钟`
}

export function shuffle(items) {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1))
    const item = shuffled[index]
    shuffled[index] = shuffled[swap]
    shuffled[swap] = item
  }
  return shuffled
}
