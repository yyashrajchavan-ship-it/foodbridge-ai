import {env} from 'cloudflare:workers'
import {getChatGPTUser} from '../../chatgpt-auth'
import {predict} from './model.mjs'
export const dynamic='force-dynamic'
const reply=(value:any,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store'}})
export async function GET(){
 const user=await getChatGPTUser()
 if(!user)return reply({error:'Sign in to see offers.'},401)
 const id=user.userId,now=Date.now(),db=env.DB!
 const {results}=await db.prepare("SELECT id,food,qty,city,area,posted,deadline,state,owner=? AS mine,collector=? AS reserved,CASE WHEN (owner=? OR collector=?) AND deadline>? AND state IN ('open','reserved') THEN instructions END AS instructions FROM donations WHERE (state='open' AND deadline>?) OR owner=? OR collector=? ORDER BY posted DESC LIMIT 300").bind(id,id,id,id,now,now,id,id).all<any>()
 const {results:history}=await db.prepare("SELECT id,city,food,area,qty,posted,deadline,collected FROM donations WHERE state='collected' OR (state IN ('open','reserved') AND deadline<=?) ORDER BY posted DESC LIMIT 1500").bind(now).all()
 return reply(results.map(row=>({...row,state:row.deadline<=now&&['open','reserved'].includes(row.state)?'expired':row.state,forecast:row.state==='open'&&row.deadline>now?predict(history,{...row,posted:now}):null})))
}
export async function POST(request:Request){
 const user=await getChatGPTUser()
 if(!user)return reply({error:'Please sign in again.'},401)
 if(request.headers.get('sec-fetch-site')!=='same-origin'||request.headers.get('x-foodbridge')!=='board'||!request.headers.get('content-type')?.startsWith('application/json'))return reply({error:'Use the website to update offers.'},403)
 const b=await request.json().catch(()=>null) as any
 const invalid=()=>reply({error:'Check your entries and choose a future pickup deadline within seven days.'},400)
 if(!b)return invalid()
 const db=env.DB!,me=user.userId,now=Date.now()
 if(b.action==='post'){
 const {food,qty,city,area,instructions,deadline}=b
 if(![food,city,area,instructions].every((x,i)=>typeof x==='string'&&x.trim()&&x.length<=[80,60,80,300][i])||!Number.isInteger(qty)||qty<1||qty>10000||!Number.isSafeInteger(deadline)||deadline<=now||deadline>now+604800000)return invalid()
 const result=await db.prepare("INSERT INTO donations(id,owner,food,qty,city,area,instructions,deadline,posted,state) SELECT ?,?,?,?,?,?,?,?,?,'open' WHERE (SELECT COUNT(*) FROM donations WHERE owner=? AND posted>?)<30").bind(crypto.randomUUID(),me,food.trim(),qty,city.trim(),area.trim(),instructions.trim(),deadline,now,me,now-86400000).run()
 return result.meta.changes?reply({ok:true}):reply({error:'Daily listing limit reached.'},429)
 }
 if(typeof b.id!=='string'||b.id.length!==36)return invalid()
 const statements={
 reserve:()=>db.prepare("UPDATE donations SET collector=?,state='reserved' WHERE id=? AND owner<>? AND state='open' AND deadline>? AND (SELECT COUNT(*) FROM donations WHERE collector=? AND state='reserved' AND deadline>?)<5").bind(me,b.id,me,now,me,now),
 release:()=>db.prepare("UPDATE donations SET collector=NULL,state='open' WHERE id=? AND collector=? AND state='reserved' AND deadline>?").bind(b.id,me,now),
 collect:()=>db.prepare("UPDATE donations SET collected=?,state='collected',instructions='' WHERE id=? AND owner=? AND state='reserved' AND deadline>?").bind(now,b.id,me,now),
 cancel:()=>db.prepare("UPDATE donations SET state='cancelled',instructions='' WHERE id=? AND owner=? AND state IN ('open','reserved')").bind(b.id,me)
 }
 if(!Object.hasOwn(statements,b.action))return invalid()
 const result=await statements[b.action as keyof typeof statements]().run()
 return result.meta.changes?reply({ok:true}):reply({error:'Offer unavailable or reservation limit reached. Refresh your board.'},409)
}
