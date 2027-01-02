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
let editing=null, period=28;
const MOMENTS=["À tout moment","Matin","Après-midi","Soir"];
const COLORS=["#5ee0a0","#ff9a5c","#b79bff","#6cc8ff","#ffd23f","#ff85b3","#ff7b7b","#4fd6d2"];
const val=(h,d)=>entry(d).val?.[h.id]??(done(h,d)?cfg(h,d).t||1:0);
const ratio=(h,d)=>Math.min(1,val(h,d)/(cfg(h,d).t||1));
function editor(h){const c=cfg(h,today),mode=c.w?"w":c.days?"days":"all";
 const field=(l,id,v,type="text")=>`<label>${l}<input id="${id}" type="${type}" value="${esc(v)}" ${type=="number"?'min="0" step="any" inputmode="decimal"':""}></label>`;
 return `<div class="editor">${field("Nom","en",h.n)}${field("Emoji","ee",h.e)}${field("Description","q",c.q||"")}
 <label>Couleur<input id="col" type="color" value="${h.c}"></label><div class="chips">${COLORS.map(x=>`<button data-color="${x}" aria-label="Couleur" style="background:${x};width:38px;height:38px"></button>`).join("")}</div>
 ${field("Quantité visée (vide = simple coche)","t",c.t||"","number")}${field("Unité (L, km, min, pages…)","u",c.u||"")}${field("Ajout à chaque toucher","st",c.st||1,"number")}
 <label>Moment<select id="mom">${MOMENTS.map((x,i)=>`<option value="${i}" ${(c.m||0)==i?"selected":""}>${x}</option>`).join("")}</select></label>
 <label>Fréquence<select id="mode"><option value="all" ${mode=="all"?"selected":""}>Tous les jours</option><option value="days" ${mode=="days"?"selected":""}>Certains jours</option><option value="w" ${mode=="w"?"selected":""}>X fois par semaine</option></select></label>
 <div class="chips" id="days" ${mode=="days"?"":"hidden"}>${["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"].map((x,i)=>`<button data-wd="${i}" style="--c:${h.c}" class="${c.days?.includes(i)?"on":""}">${x}</button>`).join("")}</div>
 <input id="times" type="number" min="1" max="6" value="${c.w||3}" aria-label="Fois par semaine" ${mode=="w"?"":"hidden"}>
 <button class="main" data-save="${h.id}">Enregistrer</button></div>`}
const range=(from,to)=>{const r=[],x=date(from);while(iso(x)<=to){r.push(iso(x));x.setDate(x.getDate()+1)}return r};
const ago=n=>{const x=date(today);x.setDate(x.getDate()-n);return iso(x)};
const first=()=>data.habits.map(h=>h.from).sort()[0]||today;
function run(h){let n=0;for(const d of range(h.from,today).reverse()){if(done(h,d))n++;else if(d!=today&&!cfg(h,d).w&&due(h,d))break}return n}
function tally(days){let ok=0,all=0;for(const d of days)for(const h of active(d))if(due(h,d)){all++;if(done(h,d))ok++}return{ok,all,p:all?Math.round(100*ok/all):0}}
function card(h,day){const c=cfg(h,day),on=done(h,day),v=val(h,day),p=Math.round(100*ratio(h,day)),r=run(h);
 const info=[c.q,c.t?`${+v.toFixed(2)} / ${c.t} ${c.u||""}`:"",c.w?`${before(h,day)+(on?1:0)}/${c.w} cette semaine`:""].filter(Boolean).join(" · ");
 return `<div class="row"><button class="habit fill" style="--c:${h.c};--p:${p}%" data-check="${h.id}"><i>${esc(h.e)}</i><span>${esc(h.n)}<small>${r?"🔥 "+r+" · ":""}${esc(info)}</small></span><em>${on?"✓":c.t?"+":""}</em></button>${c.t&&v>0?`<button data-minus="${h.id}" aria-label="Retirer une quantité">−</button>`:""}</div>`}
function stats(){const days=range(ago(period-1),today),now=tally(days),old=tally(range(ago(2*period-1),ago(period))),diff=now.p-old.p;
 const all=range(first(),today);let best=0,cur=0,perfect=0,total=0;
 for(const d of all){total+=entry(d).done.length;const p=score(d);if(p==100)perfect++;if(p>0)cur++;else if(d!=today&&active(d).some(h=>due(h,d)))cur=0;best=Math.max(best,cur)}
 const bars=["L","M","M","J","V","S","D"].map((l,i)=>{const t=tally(days.filter(d=>wd(d)==i));return `<div><small>${t.p}%</small><i style="height:${t.p}px"></i>${l}</div>`}).join("");
 const goals=[["✅ Objectifs accomplis",total,[1,10,50,100,250,500,1000]],["🔥 Meilleure série",best,[3,7,14,30,60,100,365]],["⭐ Journées parfaites",perfect,[1,7,30,100,365]]];
 return `<div class="chips">${[7,28,90].map(n=>`<button data-period="${n}" class="${period==n?"on":""}" style="--c:#b79bff">${n} jours</button>`).join("")}</div>
 <div class="stats"><div><b>${now.p}%</b>réussite${old.all?`<br><small>${diff>=0?"▲":"▼"} ${Math.abs(diff)} pts</small>`:""}</div><div><b>${streak()} 🔥</b>série</div><div><b>${best}</b>record</div></div>
 <h2>Par jour de la semaine</h2><div class="panel week">${bars}</div>
 <h2>Par objectif</h2>${active(today).map(h=>{let ok=0,all=0;for(const d of days)if(d>=h.from&&due(h,d)){all++;if(done(h,d))ok++}const p=all?Math.round(100*ok/all):0;return `<div class="panel">${esc(h.e)} ${esc(h.n)} <b>${p}%</b><div class="meter"><i style="width:${p}%;background:${h.c}"></i></div></div>`}).join("")}
 <h2>Paliers à atteindre</h2>${goals.map(([t,v,l])=>{const next=l.find(x=>x>v);return `<div class="panel">${t} : <b>${v}</b><div class="badges">${l.map(x=>`<span class="${v>=x?"got":""}">${v>=x?"🏆":"🔒"} ${x}</span>`).join("")}</div><div class="meter"><i style="width:${next?100*v/next:100}%;background:#ffd23f"></i></div><small>${next?`Encore ${next-v} pour le palier ${next}`:"Tous les paliers sont atteints !"}</small></div>`}).join("")}`}
function score(d){const a=active(d).filter(h=>due(h,d));return a.length?Math.round(100*a.filter(h=>entry(d).done.includes(h.id)).length/a.length):0}
const level=p=>p>=100?"l4":p>=67?"l3":p>=34?"l2":p>0?"l1":"";
// Les jours de repos ne cassent pas la série
function streak(){let n=0,d=date(today);if(!score(today))d.setDate(d.getDate()-1);
 const first=data.habits.map(h=>h.from).sort()[0];
 while(first&&iso(d)>=first){const k=iso(d);if(score(k)>0)n++;else if(active(k).some(h=>due(h,k)))break;d.setDate(d.getDate()-1)}return n}

const TIERS=[7,14,30,60,90,180,365];
const chs=()=>data.ch||(data.ch=[]);
function progress(c){const h=data.habits.find(x=>x.id==c.hid);let n=0;if(!h)return 0;for(const d of range(c.from,today)){if(done(h,d))n++;else if(d<today&&!cfg(h,d).w&&due(h,d))n=0}return n}
const bar=(v,max,col)=>`<div class="track"><i style="width:${Math.min(100,100*v/max)}%;background:${col}"></i></div><div class="ticks"><span>0</span><span>${Math.round(max/2)}</span><span>${max}</span></div>`;
function party(title,text,icon,c){document.querySelector(".party")?.remove();
 const conf=[...Array(40)].map((_,i)=>`<s style="left:${Math.random()*100}%;background:${COLORS[i%8]};animation-delay:${Math.random()*1.5}s"></s>`).join("");
 document.body.insertAdjacentHTML("beforeend",`<div class="party" role="dialog">${conf}<div class="medal">${esc(icon)}</div><h2>${title}</h2><p>${esc(text)}</p>${c?`<button class="main" data-keep="${c.id}">Poursuivre le défi</button><button data-close>Terminer le défi</button>`:`<button class="main" data-close>Continuer</button>`}</div>`)}
function checkWins(){for(const c of chs()){if(c.end)continue;if(progress(c)>=c.n){c.end=today;party("Vous avez réussi ! 🎉",`${c.title} : ${c.n} jours. Ce badge est à vous.`,c.e,c)}}}

const views={
defis(){const s=streak(),next=TIERS.find(x=>x>s)||s,run_=chs().filter(c=>!c.end&&active(today).some(h=>h.id==c.hid)),won=chs().filter(c=>c.end);
 const free=active(today).filter(h=>!run_.some(c=>c.hid==h.id));
 return `<div class="hero flame"><div>🔥 ${s}</div><strong>jours de série</strong><p>Encore ${next-s} pour le palier ${next}</p>${bar(s,next,"#ff9a3c")}</div>
 <h2>Défis en cours</h2>${run_.map(c=>{const v=progress(c);return `<div class="panel"><div class="chead"><span class="hex" style="background:${c.c}">${esc(c.e)}</span><div><b>${esc(c.title)}</b><small>Défi de ${c.n} jours · encore ${Math.max(0,c.n-v)}</small></div><button data-drop="${c.id}" aria-label="Abandonner">✕</button></div>${bar(v,c.n,c.c)}</div>`}).join("")||"<p>Aucun défi. Lances-en un ci-dessous !</p>"}
 <h2>Suggestions pour toi</h2><div class="sugg">${free.map(h=>`<div class="panel"><span class="hex" style="background:${h.c}">${esc(h.e)}</span><b>${esc(h.n)}</b><select id="n-${h.id}">${TIERS.map(n=>`<option value="${n}" ${n==30?"selected":""}>${n} jours</option>`).join("")}</select><button class="main" data-start="${h.id}">Commencer</button></div>`).join("")||`<p>Ajoute une autre habitude pour lancer un nouveau défi.</p>`}</div>
 <h2>Mes badges</h2><div class="sugg">${won.map(c=>`<div class="panel"><span class="hex" style="background:#ffd23f">${esc(c.e)}</span><b>${esc(c.title)}</b><small>${c.n} jours</small></div>`).join("")||"<p>Tes badges gagnés apparaîtront ici.</p>"}</div>`},
stats,
jour(){const a=active(day).filter(h=>visible(h,day)),e=entry(day),p=score(day);
 const msg=!a.length?(active(day).length?"Jour de repos 🌿":"Choisis tes premiers objectifs"):p==100?"Journée parfaite 🎉":p>=50?"Belle lancée !":"Un petit pas compte";
 const mon=date(day);mon.setDate(mon.getDate()-wd(day));
 const strip=[...Array(7)].map((_,i)=>{const x=new Date(mon);x.setDate(x.getDate()+i);const d=iso(x);return `<button data-day="${d}" class="${d==day?"sel":""}" ${d>today?"disabled":""}>${"LMMJVSD"[i]}<b style="--p:${score(d)}"><span>${x.getDate()}</span></b></button>`}).join("");
 const hr=new Date().getHours();
 return `<header><div><h1>${hr<18?"Bonjour":"Bonsoir"} 👋</h1><p>${date(day).toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"})}</p></div><button data-tab="objectifs" aria-label="Ajouter une habitude">+</button></header><div class="strip">${strip}</div><div class="hero"><div class="bar"><button data-move="-1" aria-label="Jour précédent">‹</button><strong>${day==today?"Aujourd’hui":date(day).toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"})}</strong><button data-move="1" aria-label="Jour suivant">›</button></div>
 <div class="ring" style="--p:${p}"><b>${p}%</b></div><div>${msg}</div></div>
 ${MOMENTS.map((t,i)=>{const l=a.filter(h=>(cfg(h,day).m||0)==i);return l.length?`<h2>${t}</h2>${l.map(h=>card(h,day)).join("")}`:""}).join("")}${a.length?"":`<button class="main" data-tab="objectifs">Gérer mes objectifs</button>`}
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
 <details><summary>➕ Créer ma propre habitude</summary><input id="name" placeholder="Ex. : Arroser les plantes" maxlength="50"><input id="emoji" placeholder="Emoji (facultatif)" maxlength="8">
 <select id="cat">${Object.keys(CATS).map(c=>`<option>${c}</option>`).join("")}</select><button class="main" data-create>Ajouter</button></details>
 <h2>Actifs</h2><p>Touche un objectif pour le régler.</p>${mine.map(h=>editing==h.id?editor(h):`<div class="row"><button class="habit" style="--c:${h.c}" data-set="${h.id}"><i>${esc(h.e)}</i><span>${esc(h.n)}<small>${esc([cfg(h,today).q,freq(cfg(h,today))].filter(Boolean).join(" · "))}</small></span>⚙️</button><button data-remove="${h.id}" aria-label="Retirer">✕</button></div>`).join("")||"<p>Aucun pour l’instant.</p>"}
 <details ${mine.length?"":"open"}><summary>💡 Idées d’habitudes</summary>${Object.entries(CATS).map(([cat,[c,list]])=>`<h2>${cat}</h2><div class="chips">${list.map(s=>{const i=s.indexOf(" "),n=s.slice(i+1),h=mine.find(x=>x.n==n);return `<button class="${h?"on":""}" style="--c:${c}" ${h?`data-remove="${h.id}"`:`data-add="${s}" data-c="${c}"`}>${s}</button>`}).join("")}</div>`).join("")}
 </details><h2>Sauvegarde</h2><p>Tes données restent sur cet appareil. Exporte-les de temps en temps.</p><button class="main" data-export>Exporter mes données</button><p style="margin-top:12px">Restaurer une sauvegarde :</p><input type="file" id="import" accept=".json">`}
};
function render(){app.innerHTML=views[tab]();document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("on",b.dataset.tab==tab))}
function add(e,n,c){editing=Date.now().toString(36)+Math.random().toString(36).slice(2,5);data.habits.push({id:editing,e,n,c,from:today})}

document.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;const d=b.dataset;
 if(d.wd){b.classList.toggle("on");return}
 if(d.set)editing=d.set;
 else if(d.save){const h=data.habits.find(x=>x.id==d.save),g=i=>document.getElementById(i).value.trim(),mode=g("mode");
  const days=[...document.querySelectorAll("#days .on")].map(x=>+x.dataset.wd);
  if(mode=="days"&&!days.length)return alert("Choisis au moins un jour.");
  h.n=g("en")||h.n;h.e=g("ee")||h.e;h.c=g("col");
  h.v=(h.v||[]).filter(x=>x.from<today);
  h.v.push({from:today,q:g("q"),t:Math.max(0,+g("t")||0),u:g("u"),st:+g("st")>0?+g("st"):1,m:+g("mom"),days:mode=="days"?days:null,w:mode=="w"?Math.min(6,Math.max(1,+g("times")||1)):0});
  editing=null}
 else if(d.color){document.getElementById("col").value=d.color;return}
 else if(d.period)period=+d.period;
 else if("close" in d)document.querySelector(".party").remove();
 else if(d.keep){const c=chs().find(x=>x.id==d.keep),n=TIERS.find(x=>x>c.n);if(n)chs().push({...c,id:c.id+"+",n,end:undefined});document.querySelector(".party").remove()}
 else if(d.start){const h=data.habits.find(x=>x.id==d.start);chs().push({id:Date.now().toString(36),hid:h.id,title:h.n,e:h.e,c:h.c,n:+document.getElementById("n-"+h.id).value,from:today})}
 else if(d.drop){if(!confirm("Abandonner ce défi ?"))return;data.ch=chs().filter(c=>c.id!=d.drop)}
 else if(d.tab){tab=d.tab;if(tab=="jour")day=today;scrollTo(0,0)}
 else if(d.check||d.minus){const h=data.habits.find(x=>x.id==(d.check||d.minus)),e=edit(day),c=cfg(h,day),on=done(h,day);
  let v=c.t?Math.max(0,+(val(h,day)+(d.minus?-1:1)*(c.st||1)).toFixed(2)):on?0:1;
  (e.val||(e.val={}))[h.id]=v;e.done=e.done.filter(x=>x!=h.id);if(v>=(c.t||1))e.done.push(h.id);
  if(!on&&v>=(c.t||1)&&score(day)==100)party("Journée parfaite !","Tous tes objectifs du jour sont atteints.","⭐");
  checkWins();navigator.vibrate?.(20)}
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
