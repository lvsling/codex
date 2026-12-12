import { dayNumber, defaultProfile } from './study.js'
import { days, key, sections } from './week.js'

// Store calendar dates as ordinal days. The local clock may skip or repeat
// an hour, so don't subtract elapsed milliseconds from a local timestamp.
const DAY = 86_400_000
const dateLabel = ordinal => new Date(ordinal * DAY).toISOString().slice(0, 10)

export function activity(study = {}, today = new Date(), range = 7) {
  const end = dayNumber(today)
  const length = Number.isInteger(range) && range > 0 ? range : 7
  const start = end - length + 1
  const goalSeconds = (study.profile?.minutes || defaultProfile.minutes) * 60
  const time = new Map()
  const first = new Map()

  function collect({ day, seconds, skill, d, p }) {
    const ordinal = Date.parse(day + 'T00:00:00Z') / DAY
    if (!Number.isInteger(ordinal) || ordinal > end || dateLabel(ordinal) !== day) return
    const duration = Number.isFinite(seconds) ? Math.max(0, seconds) : 0
    time.set(ordinal, (time.get(ordinal) || 0) + duration)
    if (skill === 'week' && days[d]?.tests[p]) {
      const id = key(d, p)
      first.set(id, Math.min(first.get(id) ?? Infinity, ordinal))
    }
  }

  for (const session of study.sessions || []) collect(session)
  for (const { day, seconds } of study.trial?.reviews || []) collect({ day, seconds })

  const series = Array.from({ length }, (_, index) => {
    const ordinal = start + index
    const seconds = time.get(ordinal) || 0
    return { day: dateLabel(ordinal), seconds, completed: 0, goal: seconds >= goalSeconds }
  })
  for (const ordinal of first.values()) {
    if (ordinal >= start) series[ordinal - start].completed++
  }

  let seconds = 0, previousSeconds = 0, activeDays = 0
  let streak = 0, bestStreak = 0, last
  for (const ordinal of [...time.keys()].sort((a, b) => a - b)) {
    if (ordinal >= start) {
      activeDays++
      seconds += time.get(ordinal)
    } else if (ordinal >= start - length) {
      previousSeconds += time.get(ordinal)
    }
    streak = last === ordinal - 1 ? streak + 1 : 1
    bestStreak = Math.max(streak, bestStreak)
    last = ordinal
  }
  if (last < end - 1) streak = 0
  const goalDays = series.filter(point => point.goal).length
  return { series, previousSeconds, seconds, activeDays, goalDays, streak, bestStreak }
}

export function skillsSummary(trial = {}) {
  const rows = [...sections.slice(0, 3), '托业听力', '托业阅读'].map(label =>
    ({ label, total: 0, answered: 0, first: 0, latest: 0 })
  )
  days.forEach((day, d) => {
    day.tests.forEach((questions, p) => {
      if (p === 3) return // Conversation uses a separate self-assessment.
      const answers = trial.tasks?.[key(d, p)]?.answers
      questions.forEach(({ part, correct }, i) => {
        const row = p === 4 ? rows[part < 5 ? 3 : 4] : rows[p]
        row.total++
        const history = answers?.[i]
        if (!history?.length) return
        row.answered++
        if (history[0] === correct) row.first++
        if (history.at(-1) === correct) row.latest++
      })
    })
  })
  return rows
}
