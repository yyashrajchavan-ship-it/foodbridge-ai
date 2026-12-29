"use client"
import {useState,useRef,useEffect} from "react"
export default function Board(){
 const [rows,setRows]=useState<any[]|null>(null),[error,setError]=useState(''),[busy,lock]=useState(false),[tab,setTab]=useState('Available'),[q,search]=useState(''),[stamp,tick]=useState('')
 const modal=useRef<HTMLDialogElement>(null),version=useRef(0)
 async function load(){
 const n=++version.current
 try{
 const r=await fetch('/api/board',{cache:'no-store'})
 if(r.status===401){location.assign('/');return}
 if(!r.ok)throw Error()
 const data=await r.json()
 if(version.current===n){setRows(data);tick(new Date().toLocaleTimeString())}
 }catch{tick('offline')}
 }
 useEffect(()=>{load();const i=setInterval(()=>{if(!document.hidden)load()},10000);return()=>clearInterval(i)},[])
 async function send(payload:any){
 lock(true);setError('')
 try{
 const res=await fetch('/api/board',{method:'POST',headers:{'Content-Type':'application/json','X-FoodBridge':'board'},body:JSON.stringify(payload)})
 if(!res.ok){setError((await res.json()).error||'Please retry.');return}
 if(payload.action==='post'){modal.current?.close();setTab('My offers');search('')}
 if(payload.action==='reserve'){setTab('My pickups');search('')}
 }catch{setError('Connection interrupted. Check your board before retrying.')}
 finally{await load();lock(false)}
 }
 const visible=(rows||[]).filter(r=>(tab==='Available'?r.state==='open':tab==='My offers'?r.mine:r.reserved)&&[r.food,r.city,r.area].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
 function act(r:any,action:string,label:string){
 return <button disabled={busy} onClick={()=>{if((action==='collect'||action==='cancel')&&!confirm(label+' for '+r.food+'?'))return;send({id:r.id,action})}}>{label}</button>
 }
 return <section id="demo"><div className="wrap" id="board">
 <div className="row"><div><small>Community exchange</small><h2>Donation board</h2></div><button className="yellow" onClick={()=>{setError('');modal.current?.querySelector('form')?.reset();modal.current?.showModal()}}>＋ Add donation</button></div>
 <div className="filters">{['Available','My offers','My pickups'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>{setTab(t);search('');setError('')}}>{t}</button>)}<input type="search" aria-label="Filter by city, area or food" placeholder="City, area or food" value={q} onChange={e=>search(e.target.value)}/></div>
 <p role="status">{stamp==='offline'?'Connection lost. Retrying automatically.':stamp?'Updated '+stamp+' · Refreshes every 10 seconds':'Connecting…'}</p>
 {error&&<p role="alert">{error}</p>}
 {rows&&!visible.length&&<p>{q?'No matches. Try another area or food.':tab==='Available'?'No open offers yet. Add a donation to get started.':tab==='My offers'?'Your donations will appear here.':'Reserve an offer to see pickup instructions here.'}</p>}
 <div id="list">{visible.map(r=><article key={r.id}><span>{r.mine?'Your offer · ':''}{r.state}</span><h3>{r.food}</h3>
 <div>{r.qty} {r.qty===1?'serving':'servings'} · {r.area}, {r.city}<br/>Pickup by {new Date(r.deadline).toLocaleString()}</div>
 {r.instructions&&<div><strong>Meeting details</strong><br/>{r.instructions}</div>}
 {r.forecast&&<div>Estimated pickup chance <b>{r.forecast.percent}%</b> from {r.forecast.n} similar offers</div>}
 {r.state==='open'&&!r.mine&&act(r,'reserve','Reserve pickup')}
 {r.state==='reserved'&&!!r.reserved&&act(r,'release','Release reservation')}
 {r.state==='reserved'&&!!r.mine&&act(r,'collect','Confirm pickup')}
 {['open','reserved'].includes(r.state)&&!!r.mine&&act(r,'cancel','Cancel offer')}
 </article>)}</div>
 <details><summary>How pickup predictions work</summary>After five completed or expired offers in a city, a nearest-neighbour model estimates the chance of a pickup using up to 15 similar listings. It considers food, area, servings, time of day and remaining time. Estimates reflect recorded handoffs and can be inaccurate.</details>
 <dialog ref={modal} aria-label="New donation"><form onSubmit={e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.currentTarget));send({...f,qty:Number(f.qty),deadline:Date.parse(String(f.deadline)),action:'post'})}}>
 <h2>Share food</h2>Other signed-in members can see your listing. Leave out personal contact details.
 <label>Food and allergens<input required name="food" maxLength={80}/></label>
 <label>Servings<input name="qty" type="number" min="1" max="10000" required/></label>
 <label>City<input name="city" required maxLength={60}/></label>
 <label>Neighbourhood<input name="area" required maxLength={80}/></label>
 <label>Collect by (local time, within 7 days)<input type="datetime-local" name="deadline" required/></label>
 <label>Meeting details for the person reserving<input name="instructions" required maxLength={300} placeholder="Public meeting point"/></label>
 {error&&<div role="alert">{error}</div>}
 <div className="row"><button id="cancel" type="button" disabled={busy} onClick={()=>{modal.current?.close();setError('')}}>Cancel</button><button disabled={busy}>Post offer</button></div></form></dialog>
 </div></section>
}
