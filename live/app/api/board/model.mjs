// Inverse-distance k-nearest-neighbors regression on prior offers.
// Use only attributes known when a donation is posted.
export function predict(history, item){
 const key=x=>x.trim().toLowerCase();
 const similar=history.filter(r=>key(r.city)===key(item.city) && r.id!==item.id && r.posted<item.posted && (r.collected || r.deadline<=item.posted));
 if(similar.length<5) return null;
 const features=r=>{const t=r.posted/86400000;return [Math.log1p(r.qty),Math.log1p((r.deadline-r.posted)/3600000),Math.cos(t*2*Math.PI),Math.sin(t*2*Math.PI)]};
 const target=features(item);
 const neighbors=similar.map(r=>{
 const d=features(r).reduce((s,x,i)=>s+(x-target[i])**2,0)+(key(r.food)===key(item.food)?0:1)+(key(r.area)===key(item.area)?0:1);
 return {w:1/(0.25+Math.sqrt(d)),y:r.collected?1:0};
 }).sort((a,b)=>b.w-a.w).slice(0,15);
 const p=neighbors.reduce((s,n)=>s+n.w*n.y,0)/neighbors.reduce((s,n)=>s+n.w,0);
 return {n:neighbors.length,percent:Math.round(100*p)};
}
