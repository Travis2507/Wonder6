const BD=typeof BACKDROPS!=="undefined"?BACKDROPS:{};
const F=[];RAW.split("\n").forEach(l=>{const[g,t,r]=l.split("|");r.replace("Steins;Gate","Steins§Gate").split(";").forEach(x=>{const i=x.lastIndexOf(":");const n=x.slice(0,i).replace("§",";");F.push({t:n,y:+x.slice(i+1),g,type:t,mood:MOOD[g],st:ONGOING.includes(n)?"Ongoing":(t=="Movie"||t=="Documentary"?"Completed":"Completed"),id:F.length})})});
const byT=n=>F.find(f=>f.t==n);
const TOP=["Inception","The Dark Knight","Parasite","Interstellar","Dune","Oppenheimer","Spirited Away","The Matrix","Breaking Bad","Get Out"].map(byT);
const GEMS=["Prisoners","It Follows","Past Lives","Pan's Labyrinth","Before Sunrise","Ex Machina","Zodiac","Shaun of the Dead","Princess Mononoke","Free Solo","Moonlight","Heat"].map(byT);
const HERO=["Dune","Oppenheimer","Spirited Away","Mad Max: Fury Road","The Last of Us","Parasite"].map(byT);
let view="Home",sel={},hi=0,timer;
const MENU=["Home","Watchlist","Genre","Types","Updated","Added"];
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let WL=store.get("wl",[]),LOGS=store.get("logs",{});
const hue=s=>[...s].reduce((a,c)=>a*31+c.charCodeAt(0),7)%360;
const grad=f=>`linear-gradient(150deg,hsl(${hue(f.t)},45%,30%),hsl(${(hue(f.t)+60)%360},50%,12%))`;
const esc=s=>s.replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
function card(f,r){const u=POSTERS[f.t];return `<div class="c" onclick="detail(${f.id})"><div class="p" style="background:${grad(f)}">${u?`<img src="${esc(u)}" alt="" loading="lazy" onerror="this.remove()">`:""}${r?`<div class="badge">TOP ${String(r).padStart(2,"0")}</div>`:""}<span style="position:relative">${u?"":esc(f.t)}</span></div><small>${esc(f.t)} · ${f.y}</small></div>`}
const row=(t,a,rk)=>a.length?`<h2>${t}</h2><div class="row">${a.map((f,i)=>card(f,rk?i+1:0)).join("")}</div>`:"";
const grid=(t,a)=>`<h2>${t}</h2>${a.length?`<div class="grid">${a.map(f=>card(f)).join("")}</div>`:'<div class="empty">Nothing here yet.</div>'}`;
nav.innerHTML=MENU.map(m=>`<button onclick="go('${m}')">${m}</button>`).join("")+`<div class="me"><div class="av">${PROFILE.avatar?`<img src="${esc(PROFILE.avatar)}" alt="">`:esc(PROFILE.name[0])}</div><div><b>${esc(PROFILE.name)}</b><small>${esc(PROFILE.handle)}</small></div><span>•••</span></div>`;
function go(v){view=v;sel={};nav.classList.remove("open");q.value="";render();scrollTo(0,0)}
function pick(k,v){sel[k]=sel[k]==v?null:v;render()}
function chips(k,a){return `<div class="chips">${a.map(x=>`<div class="chip ${sel[k]==x?"on":""}" onclick="pick('${k}','${x.replace(/'/g,"\\'")}')">${x}</div>`).join("")}</div>`}
const GEN=[...new Set(F.map(f=>f.g))],TYP=[...new Set(F.map(f=>f.type))],MOODS=[...new Set(Object.values(MOOD))];
function hero(){const f=HERO[hi];return `<div class="hero" style="background-image:${grad(f)}">${(BD[f.t]||POSTERS[f.t])?`<div class="hbg" style="background-image:url('${esc(BD[f.t]||POSTERS[f.t])}')"></div>`:""}<div><div class="tag">TRENDING THIS WEEK</div><h1>${esc(f.t)}</h1><div class="meta">${f.y} · ${f.type.toUpperCase()} · ${f.g.toUpperCase()}</div><p>${esc(DESC[f.t]||"")}</p><button class="btn" onclick="detail(${f.id})">Details</button></div><div class="dots"><span onclick="hs(-1)">&lt;</span>${HERO.map((_,i)=>`<b class="${i==hi?"on":""}" onclick="hi=${i};render()"></b>`).join("")}<span onclick="hs(1)">&gt;</span></div></div>`}
function hs(d){hi=(hi+d+HERO.length)%HERO.length;render()}
function render(){
nav.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.textContent==view));
const s=q.value.trim().toLowerCase();let h="";clearInterval(timer);
if(s){h=`<div class="pad"></div>`+grid(`Results for “${esc(s)}”`,F.filter(f=>f.t.toLowerCase().includes(s)||f.g.toLowerCase().includes(s)||f.type.toLowerCase().includes(s)))}
else if(view=="Home"){h=hero()+row("Top 10 this week",TOP,1)+(MOODS.map(m=>m).length?`<h2>Movie by mood</h2>${chips("mood",MOODS)}<div class="row" style="margin-top:12px">${F.filter(f=>!sel.mood||f.mood==sel.mood).filter(f=>f.type=="Movie").slice(0,sel.mood?40:12).map(f=>card(f)).join("")}</div>`:"")+row("Hidden gems",GEMS);timer=setInterval(()=>hs(1),6000)}
else if(view=="Watchlist")h=`<div class="pad"></div>`+grid("Your watchlist",WL.map(i=>F[i]))
else if(view=="Genre")h=`<div class="pad"></div><h2>Genre</h2>${chips("g",GEN)}<div style="height:14px"></div>`+(sel.g?grid(sel.g,F.filter(f=>f.g==sel.g)):'<div class="empty">Pick a genre, or use search to find any title.</div>')
else if(view=="Types")h=`<div class="pad"></div><h2>Types</h2>${chips("t",TYP)}<div style="height:14px"></div>`+(sel.t?grid(sel.t,F.filter(f=>f.type==sel.t)):'<div class="empty">Pick a type, or use search to find any title.</div>')
else if(view=="Updated")h=`<div class="pad"></div>`+grid("Recently updated",[...F].sort((a,b)=>b.y-a.y).slice(0,12))
else if(view=="Added")h=`<div class="pad"></div>`+grid("Recently added",[...F].reverse().slice(0,12))
else if(view=="Filter")h=`<div class="pad"></div><h2>Filter</h2>${chips("g",GEN)}<div style="height:10px"></div>${chips("t",TYP)}<div style="height:10px"></div>${chips("mood",MOODS)}<div style="height:14px"></div>`+((sel.g||sel.t||sel.mood)?grid("Matches",F.filter(f=>(!sel.g||f.g==sel.g)&&(!sel.t||f.type==sel.t)&&(!sel.mood||f.mood==sel.mood))):'<div class="empty">Pick a filter, or use search to find any title.</div>');
main.innerHTML=h}
function stars(n,id){return `<div class="stars" id="st">${[1,2,3,4,5].map(i=>`<span class="${i<=n?"on":""}" onclick="rate(${id},${i})">★</span>`).join("")}</div>`}
function rate(id,n){LOGS[id]=Object.assign(LOGS[id]||{},{r:n});store.set("logs",LOGS);detail(id)}
function detail(id){const f=F[id],L=LOGS[id]||{},w=WL.includes(id);dlg.innerHTML=`<h2 style="margin:0 0 6px;border:0;padding:0;font-size:20px;text-transform:none">${esc(f.t)}</h2><div class="meta" style="color:#9aa">${f.y} · ${f.type} · ${f.g} · ${f.mood}</div><p style="color:#bbb;font-size:13px;line-height:1.4;margin:10px 0">${esc(DESC[f.t]||"")}</p>${stars(L.r||0,id)}<textarea id="rv" rows="3" placeholder="Write a review...">${esc(L.rv||"")}</textarea><div style="display:flex;gap:8px"><button class="btn" onclick="tw(${id})">${w?"Remove from watchlist":"+ Watchlist"}</button><button class="btn" onclick="sv(${id})">Save log</button><button class="btn" onclick="dlg.close()">Close</button></div>`;dlg.showModal()}
function tw(id){WL=WL.includes(id)?WL.filter(x=>x!=id):[...WL,id];store.set("wl",WL);detail(id)}
function sv(id){LOGS[id]=Object.assign(LOGS[id]||{},{rv:document.getElementById("rv").value,d:new Date().toISOString().slice(0,10)});store.set("logs",LOGS);dlg.close()}
function openLog(){dlg.innerHTML=`<h2 style="margin:0 0 8px;border:0;padding:0">Log a film</h2><input id="lt" list="dl" placeholder="Title"><datalist id="dl">${F.map(f=>`<option value="${esc(f.t)}">`).join("")}</datalist><button class="btn" onclick="const f=byT(lt.value);f?detail(f.id):lt.style.borderColor='red'">Continue</button> <button class="btn" onclick="dlg.close()">Cancel</button>`;dlg.showModal()}
render();
