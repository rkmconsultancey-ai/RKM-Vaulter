const DEFAULTS={pendingTabs:[],apiKey:"",lastSession:[],historyCache:[],historyCaptureEnabled:true,historyRetentionDays:90,historyLastFetched:null};
let captureQueue=Promise.resolve();
chrome.runtime.onInstalled.addListener(async()=>{
 const saved=await chrome.storage.local.get(DEFAULTS);
 await chrome.storage.local.set({...DEFAULTS,...saved,installedAt:saved.installedAt||new Date().toISOString(),extensionVersion:chrome.runtime.getManifest().version});
});
chrome.history.onVisited.addListener(item=>{
 captureQueue=captureQueue.then(async()=>{
  const settings=await chrome.storage.local.get({historyCaptureEnabled:true,historyRetentionDays:90,historyCache:[]});
  if(!settings.historyCaptureEnabled||!item.url||!/^https?:/i.test(item.url))return;
  const visitedAt=item.lastVisitTime||Date.now();
  const record={id:crypto.randomUUID(),url:item.url,title:item.title||item.url,visitedAt,visitCount:item.visitCount||1,typedCount:item.typedCount||0,source:"chrome.history.onVisited"};
  const cutoff=Date.now()-Math.max(1,Number(settings.historyRetentionDays)||90)*86400000;
  const cache=[record,...settings.historyCache.filter(x=>x.visitedAt>=cutoff)].slice(0,10000);
  await chrome.storage.local.set({historyCache:cache,historyLastFetched:new Date().toISOString(),historyCapturedTotal:(await chrome.storage.local.get({historyCapturedTotal:0})).historyCapturedTotal+1});
 }).catch(error=>console.error("RKM Vaulter history capture:",error));
});
chrome.runtime.onMessage.addListener((message,sender,sendResponse)=>{
 if(message?.type==="VAULTER_STATUS"){
  Promise.all([chrome.storage.local.get({historyCache:[],historyCaptureEnabled:true,historyLastFetched:null}),chrome.sessions.getDevices({})])
   .then(([data,devices])=>sendResponse({ok:true,capturedCount:data.historyCache.length,captureEnabled:data.historyCaptureEnabled,lastCaptured:data.historyLastFetched,deviceCount:devices.length}))
   .catch(error=>sendResponse({ok:false,error:error.message}));
  return true;
 }
});