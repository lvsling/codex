import {useState,useEffect} from 'react'
import base from './dict.json'
import lexicon from './weekLexicon.json'
import {playLine} from './Listen'
const dict={...base,...lexicon}
import {allEntries} from './curriculum'
import {Volume2,X} from 'lucide-react'
const meanings=new Map([...allEntries.values()].map(e=>[e.word.toLowerCase(),e.definition]))
export function lookup(word){
 window.dispatchEvent(new CustomEvent('lookup',{detail:word.toLowerCase().replaceAll('’',"'").replace(/[^a-zé']/g,'')}))
}
export function English({children}){
 return <span lang="en">{children.split(/([a-zé]+(?:['’][a-z]+)?)/gi).map((w,i)=>i%2?<button className="term" key={i} onClick={()=>lookup(w)}>{w}</button>:w)}</span>
}
export function Dictionary(){
 const [word,set]=useState('')
 const [error,fail]=useState(false)
 function speak(w){
  fail(false)
  playLine(w,.86,()=>{},()=>fail(true))
 }
 useEffect(()=>{
  const open=e=>{set(e.detail);speak(e.detail)}
  const close=e=>{if(e.type==='closeDictionary'||e.key==='Escape')set('')}
  window.addEventListener('closeDictionary',close)
  window.addEventListener('lookup',open)
  window.addEventListener('keydown',close)
  return ()=>{window.removeEventListener("closeDictionary",close);window.removeEventListener('lookup',open);window.removeEventListener('keydown',close)}
 },[])
 if(!word)return null
 const entry=Object.hasOwn(dict,word)?dict[word]:null
 return <aside className="lookup" aria-live="polite">
 <button aria-label="关闭词典" onClick={()=>set('')}><X size={18}/></button>
 <strong>{word}</strong> {entry && '/'+entry[0]+'/'} <button aria-label="发音" onClick={()=>speak(word)}><Volume2 size={19}/></button>
 <p>{(Object.hasOwn(lexicon,word)&&entry[1])||meanings.get(word)||entry?.[1]||'本地词库未收录'}</p>
 {error&&<p>请启用设备的英语语音包。</p>}
 <small>英汉词典 · <a href={import.meta.env.BASE_URL+'ECDICT.txt'} target="_blank">ECDICT</a> · {Object.keys(dict).length} 词</small>
 </aside>
}
