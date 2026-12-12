import {useEffect,useRef,useState} from 'react'
import {Mic, Square} from 'lucide-react'
import {silence} from './Listen'

// Keep recordings in memory for this exercise only.
export function Record(){
 const ref=useRef(null)
 const [url,setUrl]=useState('')
 const [state,setState]=useState('')
 useEffect(()=>()=>{ref.current?.dispose()},[])
 useEffect(()=>()=>{if(url)URL.revokeObjectURL(url)},[url])

 async function begin(){
  silence()
  setState('pending')
  setUrl('')
  let mic,recorder,timer
  const job={dispose(){
    clearTimeout(timer)
    if(recorder?.state==='recording')recorder.stop()
    mic?.getTracks().forEach(t=>t.stop())
    ref.current=null
  }}
  ref.current=job
  try{
    mic=await navigator.mediaDevices.getUserMedia({audio:true})
    if(job!==ref.current){mic.getTracks().forEach(t=>t.stop());return}
    recorder=new MediaRecorder(mic)
    const chunks=[]
    recorder.ondataavailable=e=>chunks.push(e.data)
    recorder.onstop=()=>{
      if(job!==ref.current)return
      job.dispose()
      if(chunks.some(c=>c.size)){
        setUrl(URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType})))
        setState('')
      }else setState('error')
    }
    job.stop=()=>{if(recorder.state==='recording')recorder.stop()}
    recorder.start()
    timer=setTimeout(job.stop,60000)
    setState('recording')
  }catch{
    job.dispose()
    setState('error')
  }
 }
 const live=state==='recording'
 return <div className="rec">
  <button type="button" disabled={state==='pending'} className="button button-outline" onClick={()=>live?ref.current.stop():begin()}>
    {live?<Square size={15}/>:<Mic size={17}/>}
    {live?'停止录音':state==='pending'?'等待麦克风授权':url?'重新录制':'录音回听'}
  </button>
  <small>{state==='error'?'无法录音。可检查麦克风权限，或直接开口练习。':'可选 · 限时 60 秒，仅供本次回听，离开后清除。'}</small>
  {url&&<audio controls src={url} onPlay={silence}/>}
 </div>
}
