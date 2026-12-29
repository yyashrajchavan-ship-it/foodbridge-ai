const assert=require('node:assert/strict')
const base='http://127.0.0.1:8879',url=base+'/api/board'
const hdr=u=>u?{'oai-authenticated-user-id':u,'oai-authenticated-user-email':u+'@example.test'}:{}
const get=async u=>{const r=await fetch(url,{headers:hdr(u)});assert.equal(r.status,200);return await r.json()}
async function post(u,action,obj,status=200){
 const r=await fetch(url,{method:'POST',headers:{...hdr(u),'x-foodbridge':'board','sec-fetch-site':'same-origin','content-type':'application/json'},body:JSON.stringify({action,...obj})})
 assert.equal(r.status,status,action+' returned '+r.status+' '+(await r.text()).slice(0,150))
}
;(async()=>{
assert.equal((await fetch(url)).status,401)
const city='Local'+Date.now(),buyer='buyer',owner='owner'
const data={food:'Rolls',area:'North',city,qty:8,deadline:Date.now()+3600000,instructions:'Kiosk'}
await post(owner,'post',{...data,qty:-1},400)
for(let i=0;i<6;i++){
 await post(owner,'post',data)
 const row=(await get(buyer)).find(x=>x.city===city&&x.state==='open')
 assert(row&&!row.instructions&&!row.owner)
 const {id}=row
 if(i===5){assert.equal(row.forecast.percent,100);await post(owner,'cancel',{id});break}
 await post(owner,'reserve',{id},409)
 await post(buyer,'reserve',{id})
 await post('other','reserve',{id},409)
 assert.equal((await get(buyer)).find(x=>x.id===id).instructions,'Kiosk')
 await post(buyer,'collect',{id},409)
 await post(buyer,'release',{id});await post(buyer,'reserve',{id})
 await post(owner,'collect',{id})
}
console.log('Auth, privacy, reservations, handoffs and forecast passed')
const {chromium}=require('playwright-core')
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
for(const width of [390,1440]){
 const page=await browser.newPage({viewport:{width,height:850}})
 page.setDefaultTimeout(7000)
 await page.goto(base)
 assert(await page.locator('a[href^="/signin-with-chatgpt"]').count())
 await page.setExtraHTTPHeaders(hdr(owner))
 await page.goto(base)
 await page.getByText('Add donation',{exact:false}).first().click()
 await page.fill('[name=food]','Rice');await page.fill('[name=qty]','11');await page.fill('[name=area]','East');await page.fill('[name=city]',city)
 await page.fill('[name=instructions]','Gate')
 await page.fill('[name=deadline]',new Date(Date.now()+86400000).toISOString().slice(0,16))
 await page.click('form button:last-child')
 await page.waitForSelector('article h3:text("Rice")')
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 console.log(width,'passed')
 await page.close()
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
