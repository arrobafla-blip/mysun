/* DESK desktop shell: folders, independent windows, Dock and personal widgets. */
(function(){
 const $=id=>document.getElementById(id);
 const folders={
  health:{title:"HEALTH",items:[["food","NUTRITION","Diário alimentar e metas"],["training","TRAINING","Treinos e evolução"],["cycle","CYCLE","Ciclo e registros"],["habits","HABITS","Hábitos, água, passos e sono"],["challenge","21-DAY CHALLENGE","Desafio de 21 dias"]]},
  mind:{title:"MIND",items:[["journal","JOURNAL","Diário e reflexões"],["mood","MOOD","Humor e emoções"],["selfcare","SELF-CARE","Autocuidado e meditações"],["spiritual","SPIRITUALITY","Espiritualidade"],["rituals","RITUALS","Rituais e fases da lua"]]},
  planner:{title:"PLANNER",items:[["calendar","CALENDAR","Calendário e registros por data"],["tasks","TASKS","Tarefas com prazo e prioridade"],["lifelist","LIFE LIST","Checklist livre, sem data obrigatória"],["wishlist","WISHLIST","Desejos com preço e link de compra"]]},
  finance:{title:"FINANCE",items:[["finance","FINANCE","Receitas, despesas, orçamento e objetivos"]]}
 };
 const titles={food:"NUTRITION",training:"TRAINING",cycle:"CYCLE",habits:"HABITS",challenge:"21-DAY CHALLENGE",journal:"JOURNAL",mood:"MOOD",selfcare:"SELF-CARE",spiritual:"SPIRITUALITY",rituals:"RITUALS",calendar:"CALENDAR",tasks:"TASKS",lifelist:"LIFE LIST",wishlist:"WISHLIST",finance:"FINANCE",settings:"SETTINGS"};
 const parents={food:"health",training:"health",cycle:"health",habits:"health",challenge:"health",journal:"mind",mood:"mind",selfcare:"mind",spiritual:"mind",rituals:"mind",calendar:"planner",tasks:"planner",lifelist:"planner",wishlist:"planner",finance:"finance"};
 const allowed=new Set(Object.keys(titles)),windows=new Map();let z=30,serial=0;
 const types=[["clock","Clock","Relógio e data","◷"],["calendar","Calendar","Data de hoje","▦"],["tasks","Daily tasks","Pendências da Life List","☑"],["water","Water tracker","Hidratação registrada","💧"],["finance","Finance","Saldo financeiro do mês","＄"],["quote","Daily inspiration","Uma frase para o dia","✦"]];
 let widgets=[];try{widgets=JSON.parse(localStorage.getItem("desk.widgets.v1")||"null")||[]}catch(e){}
 if(!widgets.length)widgets=[{id:"clock-1",type:"clock",title:"Clock",x:250,y:175,w:205,h:126},{id:"calendar-1",type:"calendar",title:"Calendar",x:470,y:175,w:205,h:126},{id:"tasks-1",type:"tasks",title:"Daily tasks",x:690,y:175,w:205,h:126},{id:"water-1",type:"water",title:"Water tracker",x:910,y:175,w:205,h:126}];
 const saveWidgets=()=>localStorage.setItem("desk.widgets.v1",JSON.stringify(widgets));
 function bring(w){w.style.zIndex=++z;w.classList.remove("is-minimized")}
 function windowGlyph(id,title){if(id.startsWith("folder-"))return ({health:"♡",mind:"✧",planner:"▦",finance:"＄"})[id.slice(7)]||"▱";const key=id.replace("page-","");return ({food:"♧",training:"↗",cycle:"☾",habits:"♡",challenge:"✦",journal:"✎",mood:"☁",selfcare:"♡",spiritual:"☾",rituals:"✧",calendar:"▦",tasks:"☷",lifelist:"☑",wishlist:"♡",finance:"＄",settings:"⚙"})[key]||"▱"}
 function dockWindow(id,title){const host=$("deskDockWindows");let b=host.querySelector('[data-window-ref="'+id+'"]');if(!b){b=document.createElement("button");b.type="button";b.className="desk-window-shortcut";b.dataset.windowRef=id;b.title="Abrir "+title;b.setAttribute("aria-label","Abrir "+title);const glyph=document.createElement("span");glyph.className="desk-window-glyph";glyph.textContent=windowGlyph(id,title);const close=document.createElement("span");close.className="desk-dock-close";close.textContent="×";close.title="Fechar "+title;close.setAttribute("aria-label","Fechar "+title);close.onclick=e=>{e.stopPropagation();const w=windows.get(id);if(w)w.querySelector(".desk-window-controls .close")?.click()};b.append(glyph,close);b.onclick=()=>{const w=windows.get(id);if(w)bring(w)};host.appendChild(b)}}
 function removeDock(id){$("deskDockWindows").querySelector('[data-window-ref="'+id+'"]')?.remove()}
 function createWindow(id,title,crumb,content,isPage){
  const win=document.createElement("section");win.className="desk-window";win.dataset.windowId=id;win.style.zIndex=++z;const offset=(serial++%5)*24;win.style.left=(28+offset)+"px";win.style.top=(20+offset)+"px";
  const bar=document.createElement("div");bar.className="desk-window-bar";const controls=document.createElement("div");controls.className="desk-window-controls";
  [["close","Fechar","×"],["minimize","Minimizar","−"],["maximize","Maximizar","□"]].forEach(([kind,label,symbol])=>{const b=document.createElement("button");b.type="button";b.className=kind;b.title=label;b.setAttribute("aria-label",label);b.textContent=symbol;b.onclick=e=>{e.stopPropagation();if(kind==="close"){if(isPage&&content){content.classList.remove("active");$("deskPageStash").appendChild(content)}win.remove();windows.delete(id);removeDock(id)}else if(kind==="minimize")win.classList.add("is-minimized");else{win.classList.toggle("is-maximized");bring(win)}};controls.appendChild(b)});
  const t=document.createElement("div");t.className="desk-window-title";t.textContent=title;const c=document.createElement("div");c.className="desk-window-crumb";c.textContent=crumb;bar.append(controls,t,c);win.appendChild(bar);
  const body=document.createElement("div");body.className="desk-window-content";if(content){content.classList.add("active");body.appendChild(content)}win.appendChild(body);
  bar.addEventListener("pointerdown",e=>{if(e.target.closest("button")||win.classList.contains("is-maximized")||matchMedia("(max-width:760px)").matches)return;bring(win);const sx=e.clientX,sy=e.clientY,l=win.offsetLeft,tp=win.offsetTop;bar.setPointerCapture(e.pointerId);const move=ev=>{win.style.left=Math.max(0,l+ev.clientX-sx)+"px";win.style.top=Math.max(0,tp+ev.clientY-sy)+"px"};const up=()=>{bar.removeEventListener("pointermove",move);bar.removeEventListener("pointerup",up)};bar.addEventListener("pointermove",move);bar.addEventListener("pointerup",up,{once:true})});
  win.addEventListener("pointerdown",()=>bring(win));$("deskWindowLayer").appendChild(win);windows.set(id,win);dockWindow(id,title);return win;
 }
 function openFolder(key){
  const f=folders[key];if(!f)return;const id="folder-"+key;if(windows.has(id)){bring(windows.get(id));return}
  const content=document.createElement("div");content.className="desk-folder-window-content";
  f.items.forEach(([page,label,desc])=>{const b=document.createElement("button");b.type="button";b.className="desk-subfolder";b.dataset.page=page;const ico=document.createElement("span");ico.className="desk-subfolder-icon";ico.textContent="▱";const copy=document.createElement("span"),strong=document.createElement("b"),small=document.createElement("small");strong.textContent=label;small.textContent=desc;copy.append(strong,small);b.append(ico,copy);content.appendChild(b)});
  createWindow(id,f.title,"DESK  ›  "+f.title,content,false);
 }
 function mountCalendar(){
  const mount=$("deskCalendarMount");if(!mount)return;
  ["overview-calendar-card","overview-day-card"].forEach(cls=>{const el=document.querySelector("#page-home ."+cls);if(el&&el.parentElement!==mount)mount.appendChild(el)});
 }
 function moveGoals(){
  const cards=[...document.querySelectorAll("#page-monthlygoals .monthly-goal-card")],dest=["food","training","habits"];
  cards.forEach((card,i)=>{const p=$("page-"+dest[i]);if(p&&card.parentElement!==p)p.appendChild(card)});
  const water=document.querySelector("#page-home .water-card");if(water)$("page-habits").appendChild(water);
 }
 function openPage(page){
  if(!allowed.has(page))return;const id="page-"+page;if(windows.has(id)){bring(windows.get(id));return}
  const el=$(id);if(!el)return;const parent=parents[page],crumb=parent?("DESK  ›  "+folders[parent].title+"  ›  "+titles[page]):"DESK  ›  SETTINGS";
  const win=createWindow(id,titles[page],crumb,el,true);
  const intro=el.querySelector(".page-intro");if(intro){const back=document.createElement("button");back.type="button";back.className="desk-window-back";back.textContent="← "+(parent?folders[parent].title:"DESK");back.onclick=()=>parent&&openFolder(parent);intro.insertBefore(back,intro.firstChild)}
  if(page==="calendar")mountCalendar();
 }
 function setupBackup(){
  const area=$("deskBackupArea"),backup=$("backupBtn"),label=document.querySelector(".import-label");
  if(area&&backup)area.appendChild(backup);if(area&&label)area.appendChild(label);
  if(backup)backup.textContent="Export backup";
  if(label){label.classList.add("secondary-btn");label.childNodes.forEach(n=>{if(n.nodeType===3)n.textContent="Import backup "})}
 }
 function renderWidgets(){
  const host=$("deskWidgetLayer");if(!host)return;host.innerHTML="";$("deskEmptyHint").style.display=widgets.length?"none":"block";
  widgets.forEach(w=>{
   const el=document.createElement("article");el.className="desk-widget";el.dataset.widgetId=w.id;el.style.left=(w.x||0)+"px";el.style.top=(w.y||0)+"px";el.style.width=(w.w||205)+"px";el.style.height=(w.h||126)+"px";
   const head=document.createElement("div");head.className="desk-widget-head";const title=document.createElement("span");title.className="desk-widget-title";title.textContent=w.title||w.type;
   const actions=document.createElement("span");actions.className="desk-widget-actions";const edit=document.createElement("button");edit.type="button";edit.title="Personalizar";edit.textContent="•••";edit.onclick=()=>{const value=prompt("Nome do widget",w.title||"");if(value&&value.trim()){w.title=value.trim();saveWidgets();renderWidgets()}};
   const remove=document.createElement("button");remove.type="button";remove.title="Remover";remove.textContent="×";remove.onclick=()=>{widgets=widgets.filter(x=>x.id!==w.id);saveWidgets();renderWidgets()};actions.append(edit,remove);head.append(title,actions);
   const body=document.createElement("div");body.className="desk-widget-body";const d=new Date();
   if(w.type==="clock"){body.innerHTML='<div class="desk-widget-big">'+d.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})+'</div><div class="desk-widget-sub">'+d.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"})+'</div>'}
   else if(w.type==="calendar"){body.innerHTML='<div class="desk-widget-big">'+d.getDate()+'</div><div class="desk-widget-sub">'+d.toLocaleDateString("pt-BR",{weekday:"long",month:"long",year:"numeric"})+'</div>'}
   else if(w.type==="tasks"){const v=$("lifeCount")?.textContent||"0 pendentes";body.innerHTML='<div class="desk-widget-big">'+v.split(" ")[0]+'</div><div class="desk-widget-sub">itens na Life List</div>'}
   else if(w.type==="water"){body.innerHTML='<div class="desk-widget-big">'+($("waterCount")?.textContent||"0")+'</div><div class="desk-widget-sub">garrafas · '+($("waterMl")?.textContent||"0")+' ml registrados</div>'}
   else if(w.type==="finance"){body.innerHTML='<div class="desk-widget-big" style="font-size:19px">'+($("financeBalance")?.textContent||"Abra Finance para atualizar")+'</div><div class="desk-widget-sub">saldo do mês</div>'}
   else{body.innerHTML='<div class="desk-widget-big">Make it yours.</div><div class="desk-widget-sub">Um passo de cada vez também é progresso.</div>'}
   el.append(head,body);host.appendChild(el);
   head.addEventListener("pointerdown",e=>{
    if(e.target.closest("button"))return;
    if(matchMedia("(max-width:760px)").matches){
     const startX=e.clientX,startY=e.clientY;let moved=false;head.setPointerCapture(e.pointerId);
     const move=ev=>{if(Math.abs(ev.clientX-startX)+Math.abs(ev.clientY-startY)>12){moved=true;el.style.opacity=".65"}};
     const up=ev=>{head.removeEventListener("pointermove",move);head.removeEventListener("pointerup",up);el.style.opacity="";if(moved){const target=document.elementFromPoint(ev.clientX,ev.clientY)?.closest(".desk-widget");if(target&&target!==el){const from=widgets.findIndex(x=>x.id===w.id),to=widgets.findIndex(x=>x.id===target.dataset.widgetId);if(from>=0&&to>=0){const item=widgets.splice(from,1)[0];widgets.splice(to,0,item);saveWidgets();renderWidgets()}}}};
     head.addEventListener("pointermove",move);head.addEventListener("pointerup",up,{once:true});return;
    }
    const canvas=$("deskCanvas").getBoundingClientRect(),sx=e.clientX,sy=e.clientY,ox=w.x||0,oy=w.y||0;head.setPointerCapture(e.pointerId);
    const move=ev=>{w.x=Math.max(0,Math.min(canvas.width-el.offsetWidth,ox+ev.clientX-sx));w.y=Math.max(0,Math.min(canvas.height-el.offsetHeight,oy+ev.clientY-sy));el.style.left=w.x+"px";el.style.top=w.y+"px"};
    const up=()=>{saveWidgets();head.removeEventListener("pointermove",move);head.removeEventListener("pointerup",up)};head.addEventListener("pointermove",move);head.addEventListener("pointerup",up,{once:true});
   });
   el.addEventListener("pointerup",()=>{if(!matchMedia("(max-width:760px)").matches){w.w=el.offsetWidth;w.h=el.offsetHeight;saveWidgets()}});
  });
 }
 function initWidgets(){
  const host=$("deskWidgetOptions");types.forEach(([type,name,desc,icon])=>{const b=document.createElement("button");b.type="button";b.className="desk-widget-option";b.innerHTML='<span style="font-size:19px;color:#e33191">'+icon+'</span><span><b>'+name+'</b><small>'+desc+'</small></span>';b.onclick=()=>{widgets.push({id:"widget-"+Date.now(),type,title:name,x:250,y:180,w:205,h:126});saveWidgets();renderWidgets();$("deskWidgetPicker").hidden=true};host.appendChild(b)});
  $("deskAddWidget").addEventListener("click",()=>$("deskWidgetPicker").hidden=false);$("deskCloseWidgetPicker").addEventListener("click",()=>$("deskWidgetPicker").hidden=true);$("deskWidgetPicker").addEventListener("click",e=>{if(e.target===$("deskWidgetPicker"))$("deskWidgetPicker").hidden=true});
  $("deskResetWidgets").addEventListener("click",()=>{if(confirm("Restaurar os widgets iniciais?")){widgets=[{id:"clock-1",type:"clock",title:"Clock",x:250,y:175,w:205,h:126},{id:"calendar-1",type:"calendar",title:"Calendar",x:470,y:175,w:205,h:126},{id:"tasks-1",type:"tasks",title:"Daily tasks",x:690,y:175,w:205,h:126},{id:"water-1",type:"water",title:"Water tracker",x:910,y:175,w:205,h:126}];saveWidgets();renderWidgets()}});
 }
 function updateGreeting(){const hour=new Date().getHours();const greeting=hour<12?"Bom dia":hour<18?"Boa tarde":"Boa noite";const heading=document.querySelector(".desk-home-heading h1");if(heading)heading.textContent=greeting+", Flá!";const sub=document.querySelector(".desk-home-heading .muted");if(sub)sub.textContent="Seu espaço pessoal, organizado do seu jeito."}
 function boot(){
  updateGreeting();mountCalendar();moveGoals();setupBackup();renderWidgets();initWidgets();
  document.addEventListener("click",e=>{
   const folder=e.target.closest("[data-folder]");if(folder){e.preventDefault();e.stopImmediatePropagation();openFolder(folder.dataset.folder);return}
   const settings=e.target.closest("[data-open-settings]");if(settings){e.preventDefault();e.stopImmediatePropagation();openPage("settings");return}
   const link=e.target.closest("[data-page]");if(link&&allowed.has(link.dataset.page)){e.preventDefault();e.stopImmediatePropagation();openPage(link.dataset.page)}
  },true);
  window.addEventListener("resize",()=>{if(matchMedia("(max-width:760px)").matches)windows.forEach(w=>{w.style.left="0";w.style.top="0"})});
  setInterval(()=>{if(widgets.some(w=>["clock","calendar","water","tasks","finance"].includes(w.type)))renderWidgets()},30000);
  window.addEventListener("mySunStateUpdated",renderWidgets);
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();