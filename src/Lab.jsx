import {useState} from 'react'
import {roots,grammar} from './lessons'
import rank from './rank.json'
import {English,lookup} from './Lookup'
import {shuffle} from './study'
import {skills} from './curriculum'
const score=r=>Math.min(rank[r[3]]||Infinity,rank[r[5]]||Infinity)
const families=[...roots].sort((a,b)=>score(a)-score(b))
const names={roots:'词根记忆',grammar:'语法练习',...Object.fromEntries(skills.map(s=>[s.id,s.title]))}
export function pending(log){
 const latest=new Map()
 for(const item of log)latest.set(item.mode+item.id,item)
 return [...latest.values()].filter(i=>!i.correct).sort((a,b)=>a.time-b.time)
}
function Lesson({mode,index,record,next}){
 const root=mode==='roots'
 const [name,hint,answer,b,c,example]=grammar[index%grammar.length]
 const [stem,meaning,parts,word,cn,other,cn2]=families[index]
 const solution=root?cn:answer
 const prompt=root?word:hint
 const [choices]=useState(()=>shuffle(root?[cn,...[1,2].map(n=>families[(index+n)%families.length][4])]:[answer,b,c]))
 const [picked,pick]=useState('')
 const [show,toggle]=useState(true)
 return <article className="labcard">
 <small>第 {index+1} 课 · {root?'词根联想':'聊天语法'}</small>
 <h2>{root?stem:name}</h2>
 <button className="button button-outline" onClick={()=>toggle(!show)}>{show?'收起讲解':'查看讲解'}</button>
 {(show||picked)&&<div className="rule">{root?<><b>{stem} · {meaning}</b><p>{parts} → <English>{word}</English> · {cn}</p>同族词　<English>{other}</English> · {cn2}</>:<>{example}<p><English>{grammar[index][6]}</English></p></>}</div>}
 <p>{root?'选出派生词的意思':'选择合适的表达填空'}</p>
 <h3><English>{prompt}</English></h3>
 <div className="choices">{choices.map(v=><div key={v}><button disabled={!!picked} className={'button '+(picked&&v===solution?'button-primary':'button-outline')} onClick={()=>{
 if(!root&&!v.includes(" "))lookup(v);pick(v);record({mode,id:index,prompt,solution,given:v,correct:v===solution})
 }}>{v}</button>{!root&&v.includes(" ")&&<small><English>{v}</English></small>}</div>)}</div>
 {picked&&<div role="status"><p>{picked===solution?'回答正确':'已记入错题，正确答案是 '+solution}</p>
 {!root&&<p><English>{hint.replace('___',solution)}</English></p>}
 <button className="button button-primary" onClick={next}>继续学习 →</button></div>}
 </article>
}
export function Lab({log,record,retry}){
 const due=pending(log)
 const [mode,set]=useState(due.length?'review':'roots')
 const [index,select]=useState(0)
 function open(m,i){
 const last=log.filter(x=>x.mode===m)
 const size=m==='roots'?families.length:grammar.length
 set(m);select(i??due.find(x=>x.mode===m)?.id??(last.length?(last.at(-1).id+1)%size:0))
 }
 const list=mode==='roots'?families:grammar
 return <section className="lab">
 <h1>学习实验室</h1>
 <p>点击英文单词查义、听发音。学习记录保存在本机浏览器。</p>
 <form onSubmit={e=>{e.preventDefault();lookup(e.target.elements.term.value)}}><input required name="term" placeholder="输入英文单词" aria-label="英文单词" pattern="[A-Za-zéÉ’']+"/><button className="button button-primary">查词</button></form>
 <div className="choices">{['roots','grammar','review'].map(m=><button key={m} className={'button '+(mode===m?'button-primary':'button-outline')} onClick={()=>open(m)}>{names[m]||'错题回顾 · '+due.length}</button>)}</div>
 {mode==='review'?<>
 <h2>{due.length?'优先复习 · '+names[due[0].mode]:'暂无待复习题目'}</h2>
 <p>先复习最早未订正的题目，答对后保留历史。</p>
 {log.filter(x=>!x.correct).reverse().map((x,i)=>{
 const active=due.includes(x)
 return <article key={i} className="labcard"><small>{names[x.mode]} · {new Date(x.time).toLocaleString()} · {active?'待复习':due.some(d=>d.mode===x.mode&&d.id===x.id)?'此前错误':'已订正'}</small>
 <h3><English>{x.prompt}</English></h3>
 <p>当时答案　<English>{x.given}</English></p><p>正确答案　<English>{x.solution}</English></p>
 <button className="button button-outline" onClick={()=>typeof x.id==='number'?open(x.mode,x.id):retry(x.mode,x.id)}>重新练习</button></article>})}
 </>:<>
 <p>{mode==='roots'?'按 ECDICT 中每组两个例词较高的使用频率排序。':'先读规则与例句，再收起讲解试一试。'}</p>
 <select value={index} aria-label="选择课程" onChange={e=>select(+e.target.value)}>{list.map((r,i)=><option value={i} key={i}>{i+1} · {r[0]} {log.findLast(x=>x.mode===mode&&x.id===i)?.correct?'✓':''}</option>)}</select>
 <Lesson key={mode+index} {...{mode,index,record}} next={()=>select((index+1)%list.length)}/>
 </>}
 </section>
}
