import {useState,useEffect} from 'react'
import {Volume2, Square} from 'lucide-react'
import {clips} from './weekClips'

export function clipUrl(text){
  if(Object.hasOwn(clips,text))return import.meta.env.BASE_URL + clips[text].replace(/^\//, '')
}

let current
export function silence(){
  const old=current
  current=null
  old?.pause()
  window.speechSynthesis?.cancel()
  old?.finish()
}
export function playLine(text,rate,finish,fail){
  silence()
  const handle={finish,pause:()=>{}}
  current=handle
  function end(error=false){
    if(current!==handle)return
    current=null
    if(error)fail()
    finish()
  }
  function fallback(){
    if(current!==handle)return
    if(!window.speechSynthesis)return end(true)
    const speech=new SpeechSynthesisUtterance(text)
    speech.lang='en-US'
    speech.rate=rate
    speech.onend=()=>end()
    speech.onerror=()=>end(true)
    speechSynthesis.speak(speech)
  }
  const url=clipUrl(text)
  if(!url)return fallback()
  const el=new Audio(url)
  handle.pause=()=>el.pause()
  el.playbackRate=rate
  el.onended=()=>end()
  el.play().catch(fallback)
}
export function Listen({text,label,slow=false}){
 const [active,set]=useState(false)
 const [error,fail]=useState(false)
 useEffect(()=>()=>{if(current?.owner===set)silence()},[text])
 return <><button type="button" className={'listen'+(label?' labeled':'')} aria-pressed={active} aria-label={active?'停止播放':label||'听发音'} onClick={()=>{
    if(active)return silence()
    fail(false)
    set(true)
    playLine(text,slow ? .76 : 1,()=>set(false),()=>fail(true))
    if(current)current.owner=set
 }}>
 {active?<Square size={16}/>:<Volume2 size={18}/>}{label&&(active?'停止播放':label)}
 </button>{error&&<small role="alert">请检查网络或设备英语语音包。</small>}</>
}
