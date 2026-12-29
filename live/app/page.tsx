import {getChatGPTUser,chatGPTSignInPath,chatGPTSignOutPath} from "./chatgpt-auth"
import Board from "./board"
export const dynamic="force-dynamic"
export default async function Page(){
 const user=await getChatGPTUser(),login=chatGPTSignInPath('/#board')
 return <>
 <header className="wrap"><a className="brand" href="/"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#153f32"/><path fill="#ffca45" d="M7 25h34a17 17 0 0 1-34 0M24 23Q23 8 38 8Q38 22 24 23M22 23Q9 23 10 12Q22 12 22 23"/></svg>FoodBridge AI</a>
 <nav><a href="#how">How it works</a>{user&&<span>{user.displayName}</span>}<a target="_top" className="btn" href={user?chatGPTSignOutPath():login}>{user?'Sign out':'Sign in'}</a></nav></header>
 <main>{!user?<section className="wrap hero"><div><small>Community food sharing</small><h1>Share food.<br/><em>Feed more.</em></h1><p>Share surplus food with your neighbours. Find a nearby offer, reserve it and arrange a pickup.</p><div className="actions"><a className="btn" target="_top" href={login}>Sign in with ChatGPT</a><a href="#how">How it works</a></div></div><img src="/share.png" alt="Two volunteers sharing a crate of fresh produce"/></section>:<Board/>}
 <section id="how" className="wrap"><small>From donor to kitchen</small><h2>How it works</h2><ol>
 <li><b>Share an offer</b>List the food, servings, area and pickup deadline. Keep specific meeting instructions in the private field.</li>
 <li><b>Reserve nearby</b>Search by city or food. Reserve only what you can collect and release the offer if your plans change.</li>
 <li><b>Confirm the handoff</b>Meet at the agreed spot. The donor confirms pickup to close the listing and update the forecast history.</li></ol></section></main>
 <footer className="wrap"><span>FoodBridge AI · Yashraj Chavhan</span><a href="https://github.com/yyashrajchavan-ship-it/foodbridge-ai">GitHub project</a></footer></>
}
