const CATS = {
 "Santé":["#5ee0a0",["💧 Boire 1,5 L d’eau","🥗 Manger des légumes","🍎 Manger un fruit","😴 Dormir 8 h","🦷 Fil dentaire","💊 Prendre mes vitamines","🚭 Ne pas fumer"]],
 "Sport":["#ff9a5c",["🏃 Courir","🚶 Marcher 30 min","🏋️ Musculation","🧘 Étirements","🚲 Faire du vélo","🪜 Prendre les escaliers"]],
 "Esprit":["#b79bff",["🧠 Méditer 10 min","📓 Écrire 3 gratitudes","📵 Pas d’écran avant de dormir","🌳 Sortir prendre l’air","🌬️ Respirer calmement"]],
 "Apprendre":["#6cc8ff",["📚 Lire 20 pages","🗣️ Pratiquer une langue","🎸 Jouer de la musique","🎨 Créer quelque chose","💻 Coder 30 min"]],
 "Quotidien":["#ffd23f",["🛏️ Faire mon lit","🧹 Ranger 10 min","⏰ Me lever à l’heure","💰 Noter mes dépenses","📝 Planifier demain"]],
 "Liens":["#ff85b3",["📞 Appeler un proche","💌 Dire un mot gentil","👨‍👩‍👧 Temps en famille","🤝 Rendre un service"]]
};
const KEY="habitudes-v1", app=document.getElementById("app");
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const date=s=>new Date(s+"T12:00");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let data={habits:[],days:{}};
try{data=JSON.parse(localStorage.getItem(KEY))||data}catch(e){}
let tab=data.habits.length?"jour":"objectifs", today=iso(new Date()), day=today, month=date(today);
function save(){try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){alert("Impossible d’enregistrer sur cet appareil.")}}
const active=d=>data.habits.filter(h=>h.from<=d&&(!h.to||d<h.to));
const entry=d=>data.days[d]||{done:[]};
const edit=d=>data.days[d]||(data.days[d]={done:[]});
// Réglages (précision, jours) en vigueur à la date d
const cfg=(h,d)=>[...(h.v||[])].reverse().find(x=>x.from<=d)||h;
const wd=d=>(date(d).getDay()+6)%7; // 0 = lundi
const done=(h,d)=>entry(d).done.includes(h.id);
const before=(h,d)=>{let n=0;const x=date(d);for(let i=wd(d);i>0;i--){x.setDate(x.getDate()-1);if(done(h,iso(x)))n++}return n};
// due : compte dans le pourcentage ; visible : affiché dans la journée
function due(h,d){const c=cfg(h,d);if(done(h,d))return true;if(c.w)return c.w-before(h,d)>=7-wd(d);return !c.days||c.days.includes(wd(d))}
const visible=(h,d)=>cfg(h,d).w?done(h,d)||before(h,d)<cfg(h,d).w:due(h,d);
const freq=c=>c.w?c.w+" fois par semaine":c.days?c.days.map(i=>["lun","mar","mer","jeu","ven","sam","dim"][i]).join(", "):"tous les jours";
let editing=null;
function editor(h){const c=cfg(h,today),mode=c.w?"w":c.days?"days":"all";
 return `<div class="editor"><strong>${esc(h.e)} ${esc(h.n)}</strong>
 <input id="q" placeholder="Précision : 2 L, 5 km, 30 min…" value="${esc(c.q||"")}" maxlength="30">
 <select id="mode"><option value="all" ${mode=="all"?"selected":""}>Tous les jours</option><option value="days" ${mode=="days"?"selected":""}>Certains jours</option><option value="w" ${mode=="w"?"selected":""}>X fois par semaine</option></select>
 <div class="chips" id="days" ${mode=="days"?"":"hidden"}>${["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"].map((x,i)=>`<button data-wd="${i}" style="--c:${h.c}" class="${c.days?.includes(i)?"on":""}">${x}</button>`).join("")}</div>
 <input id="times" type="number" min="1" max="6" value="${c.w||3}" aria-label="Fois par semaine" ${mode=="w"?"":"hidden"}>
 <button class="main" data-save="${h.id}">Enregistrer</button></div>`}
function score(d){const a=active(d).filter(h=>due(h,d));return a.length?Math.round(100*a.filter(h=>entry(d).done.includes(h.id)).length/a.length):0}
const level=p=>p>=100?"l4":p>=67?"l3":p>=34?"l2":p>0?"l1":"";
// Les jours de repos ne cassent pas la série
function streak(){let n=0,d=date(today);if(!score(today))d.setDate(d.getDate()-1);
 const first=data.habits.map(h=>h.from).sort()[0];
 while(first&&iso(d)>=first){const k=iso(d);if(score(k)>0)n++;else if(active(k).some(h=>due(h,k)))break;d.setDate(d.getDate()-1)}return n}

const views={
jour(){const a=active(day).filter(h=>visible(h,day)),e=entry(day),p=score(day);
 const msg=!a.length?(active(day).length?"Jour de repos 🌿":"Choisis tes premiers objectifs"):p==100?"Journée parfaite 🎉":p>=50?"Belle lancée !":"Un petit pas compte";
 return `<div class="hero"><div class="bar"><button data-move="-1" aria-label="Jour précédent">‹</button><strong>${day==today?"Aujourd’hui":date(day).toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"})}</strong><button data-move="1" aria-label="Jour suivant">›</button></div>
 <div class="ring" style="--p:${p}"><b>${p}%</b></div><div>${msg}</div></div>
 <h2>Mes objectifs</h2>${a.map(h=>{const on=e.done.includes(h.id);return `<button class="habit ${on?"on":""}" style="--c:${h.c}" data-check="${h.id}" aria-pressed="${on}"><i>${esc(h.e)}</i><span>${esc(h.n)}<small>${esc([cfg(h,day).q,cfg(h,day).w?before(h,day)+(on?1:0)+"/"+cfg(h,day).w+" cette semaine":""].filter(Boolean).join(" · "))}</small></span><em>${on?"✓":""}</em></button>`}).join("")||`<button class="main" data-tab="objectifs">Choisir mes objectifs</button>`}
 <h2>Bilan du soir</h2><div class="moods">${["😫","😕","😐","🙂","🤩"].map((m,i)=>`<button data-mood="${i}" class="${e.mood===i?"on":""}">${m}</button>`).join("")}</div>
 <textarea id="note" rows="4" placeholder="Qu’est-ce qui s’est bien passé ? Qu’est-ce que je retiens ?">${esc(e.note||"")}</textarea>`},
resume(){const y=month.getFullYear(),m=month.getMonth(),n=new Date(y,m+1,0).getDate(),off=(new Date(y,m,1).getDay()+6)%7;
 const days=[...Array(n)].map((_,i)=>iso(new Date(y,m,i+1))), tracked=days.filter(d=>d<=today&&(data.days[d]?.done.length));
 const avg=tracked.length?Math.round(tracked.reduce((s,d)=>s+score(d),0)/tracked.length):0;
 return `<div class="hero bar"><button data-month="-1" aria-label="Mois précédent">‹</button><strong>${month.toLocaleDateString("fr-FR",{month:"long",year:"numeric"})}</strong><button data-month="1" aria-label="Mois suivant">›</button></div>
 <div class="stats"><div><b>${streak()} 🔥</b>jours de suite</div><div><b>${avg}%</b>moyenne</div><div><b>${days.filter(d=>score(d)==100).length} ⭐</b>parfaits</div></div><br>
 <div class="cal">${[..."LMMJVSD"].map(x=>`<p>${x}</p>`).join("")}${"<span></span>".repeat(off)}${days.map((d,i)=>`<button class="${level(score(d))} ${d==today?"today":""}" data-day="${d}" ${d>today?"disabled":""}>${i+1}</button>`).join("")}</div>
 <div class="legend"><span><i class="l1"></i>1–33 %</span><span><i class="l2"></i>34–66 %</span><span><i class="l3"></i>67–99 %</span><span><i class="l4"></i>100 %</span></div>
 <h2>Les mois de ${y}</h2><div class="months">${[...Array(12)].map((_,k)=>{const t=[...Array(new Date(y,k+1,0).getDate())].map((_,i)=>iso(new Date(y,k,i+1))).filter(d=>data.days[d]?.done.length);const p=t.length?Math.round(t.reduce((s,d)=>s+score(d),0)/t.length):0;return `<button class="${level(p)}" data-goto="${k}">${new Date(y,k,1).toLocaleDateString("fr-FR",{month:"short"})}<br><small>${t.length?p+"%":"–"}</small></button>`}).join("")}</div>`},
objectifs(){const mine=active(today);
 return `<div class="hero"><h2 style="margin:0">Mes objectifs (${mine.length})</h2>Touche une idée pour l’ajouter ou la retirer</div>
 <h2>Créer le mien</h2><input id="name" placeholder="Ex. : Arroser les plantes" maxlength="50"><input id="emoji" placeholder="Emoji (facultatif)" maxlength="8">
 <select id="cat">${Object.keys(CATS).map(c=>`<option>${c}</option>`).join("")}</select><button class="main" data-create>Ajouter mon objectif</button>
 <h2>Actifs</h2><p>Touche un objectif pour le régler.</p>${mine.map(h=>editing==h.id?editor(h):`<div class="row"><button class="habit" style="--c:${h.c}" data-set="${h.id}"><i>${esc(h.e)}</i><span>${esc(h.n)}<small>${esc([cfg(h,today).q,freq(cfg(h,today))].filter(Boolean).join(" · "))}</small></span>⚙️</button><button data-remove="${h.id}" aria-label="Retirer">✕</button></div>`).join("")||"<p>Aucun pour l’instant.</p>"}
 ${Object.entries(CATS).map(([cat,[c,list]])=>`<h2>${cat}</h2><div class="chips">${list.map(s=>{const i=s.indexOf(" "),n=s.slice(i+1),h=mine.find(x=>x.n==n);return `<button class="${h?"on":""}" style="--c:${c}" ${h?`data-remove="${h.id}"`:`data-add="${s}" data-c="${c}"`}>${s}</button>`}).join("")}</div>`).join("")}
 <h2>Sauvegarde</h2><p>Tes données restent sur cet appareil. Exporte-les de temps en temps.</p><button class="main" data-export>Exporter mes données</button><p style="margin-top:12px">Restaurer une sauvegarde :</p><input type="file" id="import" accept=".json">`}
};
function render(){app.innerHTML=views[tab]();document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("on",b.dataset.tab==tab))}
function add(e,n,c){editing=Date.now().toString(36)+Math.random().toString(36).slice(2,5);data.habits.push({id:editing,e,n,c,from:today})}

document.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;const d=b.dataset;
 if(d.wd){b.classList.toggle("on");return}
 if(d.set)editing=d.set;
 else if(d.save){const h=data.habits.find(x=>x.id==d.save),mode=document.getElementById("mode").value;
  const days=[...document.querySelectorAll("#days .on")].map(x=>+x.dataset.wd);
  if(mode=="days"&&!days.length)return alert("Choisis au moins un jour.");
  h.v=(h.v||[]).filter(x=>x.from<today);
  h.v.push({from:today,q:document.getElementById("q").value.trim(),days:mode=="days"?days:null,w:mode=="w"?Math.min(6,Math.max(1,+document.getElementById("times").value||1)):0});
  editing=null}
 else if(d.tab){tab=d.tab;if(tab=="jour")day=today;scrollTo(0,0)}
 else if(d.check){const e=edit(day),i=e.done.indexOf(d.check);i<0?e.done.push(d.check):e.done.splice(i,1);navigator.vibrate?.(20)}
 else if(d.mood)edit(day).mood=+d.mood;
 else if(d.move){const x=date(day);x.setDate(x.getDate()+ +d.move);if(iso(x)<=today)day=iso(x)}
 else if(d.month)month=new Date(month.getFullYear(),month.getMonth()+ +d.month,1,12);
 else if(d.goto)month=new Date(month.getFullYear(),+d.goto,1,12);
 else if(d.day){day=d.day;tab="jour";scrollTo(0,0)}
 else if(d.add){const i=d.add.indexOf(" ");add(d.add.slice(0,i),d.add.slice(i+1),d.c)}
 else if(d.remove){const h=data.habits.find(x=>x.id==d.remove);h.to=today}
 else if("create" in d){const n=document.getElementById("name").value.trim();if(!n)return document.getElementById("name").focus();add(document.getElementById("emoji").value.trim()||"⭐",n,CATS[document.getElementById("cat").value][0])}
 else if("export" in d){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:"application/json"}));a.download=`habitudes-${today}.json`;a.click();return}
 save();render();
 if(d.add||"create" in d)document.querySelector(".editor")?.scrollIntoView({block:"center"})});
document.addEventListener("input",e=>{if(e.target.id=="note"){edit(day).note=e.target.value;save()}});
document.addEventListener("change",async e=>{if(e.target.id=="mode"){document.getElementById("days").hidden=e.target.value!="days";document.getElementById("times").hidden=e.target.value!="w"}
 if(e.target.id!="import")return;
 try{const x=JSON.parse(await e.target.files[0].text());if(!Array.isArray(x.habits)||!x.days)throw 0;
 if(confirm("Remplacer les données actuelles ?")){data=x;save();render()}}catch(err){alert("Ce fichier n’est pas une sauvegarde valide.")}});
document.addEventListener("visibilitychange",()=>{const now=iso(new Date());if(!document.hidden&&now!=today){today=day=now;month=date(now);render()}});
render();
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js");
