const $=id=>document.getElementById(id);let rows=[],devices=[],view="history";
const fmtTime=t=>t?new Date(t).toLocaleString(): "Time unavailable";
const domainOf=u=>{try{return new URL(u).hostname.replace(/^www\./,"")}catch{return "Other"}};
const dayOf=t=>new Date(t||Date.now()).toLocaleDateString(undefined,{weekday:"long",year:"numeric",month:"long",day:"numeric"});
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el}
function entry(item){const row=node("div","entry"),glyph=node("div","glyph","↗"),info=node("div","info"),a=node("a","",item.title||item.url),sub=node("small","",item.url),meta=node("span","meta",(item.visitCount||1)+" visits · "+fmtTime(item.lastVisitTime));a.href=item.url;a.target="_blank";a.rel="noopener";info.append(a,sub);row.append(glyph,info,meta);return row}
function renderList(items){const content=$("content");content.replaceChildren();if(!items.length){content.append(node("div","empty","No matching history entries were returned. Try a wider date range or a shorter search."));return}
 const byDay=new Map();for(const item of items){const key=dayOf(item.lastVisitTime);if(!byDay.has(key))byDay.set(key,[]);byDay.get(key).push(item)}
 for(const [day,list] of byDay){const section=node("section","group"),heading=node("h2","",day);section.append(heading);for(const item of list)section.append(entry(item));content.append(section)}
}
function renderGrouped(items){const content=$("content");content.replaceChildren();if(!items.length){content.append(node("div","empty","No grouped history to display."));return}
 const sites=new Map();for(const item of items){const key=domainOf(item.url);if(!sites.has(key))sites.set(key,[]);sites.get(key).push(item)}
 for(const [site,list] of [...sites].sort((a,b)=>b[1].length-a[1].length)){const section=node("section","group"),heading=node("h2","",site+" · "+list.length+" pages");section.append(heading);for(const item of list)section.append(entry(item));content.append(section)}
}
function renderDevices(list){const content=$("content");content.replaceChildren();if(!list.length){content.append(node("div","empty","No synced devices or remote tabs were returned. Check that Chrome Sync is enabled and that 'Open tabs' is selected in Chrome Sync settings."));return}
 for(const device of list){const card=node("section","group"),head=node("div","device"),info=node("div","info"),name=node("h3","",device.deviceName||"Chrome device"),detail=node("small","",(device.deviceType||"Unknown device")+" · "+(device.sessions?.length||0)+" sessions");info.append(name,detail);head.append(info,node("span","pill","SYNCED DEVICE"));card.append(head);
  for(const session of device.sessions||[]){const tabs=session.window?.tabs||(session.tab?[session.tab]:[]);for(const tab of tabs){if(!tab.url||!/^https?:/i.test(tab.url))continue;const item=node("div","entry"),glyph=node("div","glyph","↗"),txt=node("div","info"),title=node("a","",tab.title||tab.url),url=node("small","",tab.url),open=node("a","open","Open ↗");title.href=tab.url;title.target="_blank";title.rel="noopener";open.href=tab.url;open.target="_blank";open.rel="noopener";txt.append(title,url);item.append(glyph,txt,open);card.append(item)}}
  content.append(card)
 }
}
async function load(){const content=$("content");content.replaceChildren(node("div","empty","Reading Chrome history and synced sessions…"));try{
 const q=$("query").value.trim(),range=$("range").value,now=Date.now(),start=range==="all"?0:now-Number(range)*86400000;
 const [history,remote]=await Promise.all([
  chrome.history.search({text:q,startTime:start,endTime:now,maxResults:2000}),
  chrome.sessions.getDevices({})
 ]);
 rows=history.filter(x=>/^https?:/i.test(x.url||"")).sort((a,b)=>(b.lastVisitTime||0)-(a.lastVisitTime||0));devices=remote||[];
 $("total").textContent=rows.length.toLocaleString();$("sites").textContent=new Set(rows.map(x=>domainOf(x.url))).size.toLocaleString();$("devicesCount").textContent=devices.length.toLocaleString();$("updated").textContent=new Date().toLocaleTimeString();
 if(view==="history")renderList(rows);else if(view==="grouped")renderGrouped(rows);else renderDevices(devices);
 }catch(error){content.replaceChildren(node("div","empty","Chrome could not return this data: "+error.message+". Confirm the History and Sessions permissions are enabled for RKM Vaulter."));}}
document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>{view=btn.dataset.view;document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===btn));load()}));
$("search").addEventListener("click",load);$("refresh").addEventListener("click",load);$("query").addEventListener("keydown",e=>{if(e.key==="Enter")load()});$("range").addEventListener("change",load);load();