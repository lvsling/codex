import {English,lookup} from './Lookup'
import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CircleCheck, RotateCcw, Trophy } from 'lucide-react'
import { shuffle } from './study.js'
import { AudioButton, SaveButton, skillIcons } from './ui.jsx'

const instructions = {
  vocab: '选出这个词在例句中的意思。',
  listening: '听完录音后，选出与句子相符的中文意思。',
  sentence: '依次点选下面的单词，组成符合中文提示的句子。',
}

function makeQuestion(entry, entries, mode) {
  const answer = mode === 'listening' ? 'translation' : 'definition'
  const options = shuffle(entries.map((item) => ({ id: item.id, label: item[answer] })))
  const words = entry.sentence.replace(/[.!?]+$/, '').split(' ').map((label, index) => ({ label, index }))
  const bank = shuffle(words)
  if (bank.every((word, index) => word.index === index)) bank.push(bank.shift())
  return { entry, options, words, bank }
}

function SentenceBuilder({ question, chosen, onChoose, locked }) {
  return <>
    <div className="answer-bank" aria-label="已选单词">
      {chosen.length === 0 && <span className="muted">点选下方单词</span>}
      {chosen.map((index) => (
        <button key={index} type="button" lang="en" className="word-token selected-token" disabled={locked} onClick={() => {lookup(question.words[index].label);onChoose(chosen.filter((word) => word !== index))}}>
          {question.words[index].label}
        </button>
      ))}
    </div>
    <div className="token-bank" aria-label="可选单词">
      {question.bank.map((word) => (
        <button key={word.index} type="button" lang="en" className="word-token" disabled={locked || chosen.includes(word.index)} onClick={() => {lookup(word.label);onChoose([...chosen, word.index])}}>
          {word.label}
        </button>
      ))}
    </div>
  </>
}

export default function Workout({ record, session, audio, saved, onToggle, onComplete, onRestart, onExit }) {
  const { skill, entries, level, topic } = session
  const mode = skill.id
  const isSentence = mode === 'sentence'
  const [questions] = useState(() => entries.map((entry) => makeQuestion(entry, entries, mode)))
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState('')
  const [chosen, setChosen] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [finished, setFinished] = useState(false)
  const [start] = useState(() => Date.now())
  const question = questions[index]
  const { entry } = question
  const lastQuestion = index === questions.length - 1
  const Icon = skillIcons[mode]

  function check() {
    const correct = isSentence
      ? chosen.map((word) => question.words[word].label.toLowerCase()).join(' ') === question.words.map((word) => word.label.toLowerCase()).join(' ')
      : selected === entry.id
    record({mode,id:entry.id,correct,prompt:mode==='vocab'?entry.word:entry.sentence,
      given:isSentence?chosen.map(i=>question.words[i].label).join(' '):question.options.find(o=>o.id===selected).label,
      solution:isSentence?entry.sentence:mode==='vocab'?entry.definition:entry.translation})
    setFeedback({ correct })
    if (correct) setCorrectCount((count) => count + 1)
    if (lastQuestion) {
      const seconds = Math.max(1, Math.round((Date.now() - start) / 1000))
      onComplete({ skill: mode, topic, level, correct: correctCount + Number(correct), total: questions.length, seconds })
    }
  }

  function advance() {
    audio.stopAudio()
    if (lastQuestion) {
      setFinished(true)
      return
    }
    setIndex(index + 1)
    setSelected('')
    setChosen([])
    setFeedback(null)
  }

  return <div className="lesson-layout">
    <button type="button" className="text-link back-link" onClick={onExit}><ArrowLeft size={18} /> 练习中心</button>
    {finished ? <section className="lesson-card panel result-card" aria-labelledby="result-title">
      <div className="result-icon"><Trophy size={34} strokeWidth={1.65} /></div>
      <h1 id="result-title">练习完成！</h1>
      <p className="muted">{skill.title} · 答对 {correctCount} / {questions.length} 题</p>
      <p>这次练习已计入今日学习记录。</p>
      <div className="result-actions">
        <button className="button button-outline" onClick={onRestart}><RotateCcw size={17} /> 再练一次</button>
        <a className="button button-primary" href="#home">返回今日学习 <ArrowRight size={18} /></a>
      </div>
    </section> : <section className="lesson-card panel" aria-labelledby="lesson-title">
      <div className="lesson-top">
        <div className="lesson-title"><Icon className={`skill-icon ${mode}`} size={30} /><h1 id="lesson-title">{skill.title}</h1></div>
        <span className="muted">第 {index + 1} / {questions.length} 题</span>
      </div>
      <div className="lesson-progress" role="progressbar" aria-label="答题进度" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={index + Number(Boolean(feedback))}>
        <div style={{ width: `${(index + Number(Boolean(feedback))) / questions.length * 100}%` }} />
      </div>
      <p className="question-instruction">{instructions[mode]}</p>
      {mode === 'vocab' && <div className="question-prompt">
        <strong lang="en"><English>{entry.word}</English></strong>
        <p lang="en"><English>{entry.sentence}</English></p>
      </div>}
      {mode === 'listening' && <div className="listen-actions">
        <AudioButton entry={entry} audio={audio} label="播放录音" />
        <AudioButton entry={entry} audio={audio} label="慢速播放" slow />
      </div>}
      {isSentence ? <>
        <p className="question-translation">{entry.translation}</p>
        <SentenceBuilder question={question} chosen={chosen} onChoose={setChosen} locked={Boolean(feedback)} />
      </> : <div className="options" role="group" aria-label="选项">
        {question.options.map((option) => {
          const correct = feedback && option.id === entry.id
          const incorrect = feedback && selected === option.id && !correct
          return <button type="button" key={option.id} className={`option ${correct ? 'correct' : ''} ${incorrect ? 'incorrect' : ''}`} aria-pressed={selected === option.id} disabled={Boolean(feedback)} onClick={() => setSelected(option.id)}>
            {option.label}{correct && <Check size={18} aria-label="正确选项" />}
          </button>
        })}
      </div>}

      {feedback && <div className={`feedback ${feedback.correct ? 'feedback-correct' : ''}`} role="status">
        <div>
          <strong>{feedback.correct ? '答对了！' : '正确用法'}</strong>
          <p lang="en"><English>{entry.sentence}</English></p>
          <span>{entry.translation}</span>
        </div>
        <div className="feedback-actions">
          <AudioButton entry={entry} audio={audio} compact />
          <SaveButton entry={entry} saved={saved.includes(entry.id)} onToggle={onToggle} compact />
        </div>
      </div>}

      <div className="lesson-footer">
        {feedback ? (
          <button className="button button-primary" onClick={advance}>{lastQuestion ? '查看结果' : '下一题'} {lastQuestion ? <CircleCheck size={18} /> : <ArrowRight size={18} />}</button>
        ) : (
          <button className="button button-primary" disabled={isSentence ? chosen.length !== question.words.length : !selected} onClick={check}>检查答案 <Check size={18} /></button>
        )}
      </div>
    </section>}
  </div>
}
