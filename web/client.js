const engine = new Worker('/engine.js?v=__WORKER_VERSION__');
let requestSerial = 0;
const pendingQueries = new Map();
engine.onmessage=({data:{id,value,error}})=>{
 const pending=pendingQueries.get(id);
 pendingQueries.delete(id);
 if(error) pending.reject(new Error(error));
 else pending.resolve(value);
};
engine.onerror=()=>{
 for(const p of pendingQueries.values()) p.reject(new Error('讀取索引失敗，請重新整理頁面。'));
 pendingQueries.clear();
};
function api(name,params={}){
 const id=++requestSerial;
 return new Promise((resolve,reject)=>{
  pendingQueries.set(id,{resolve,reject});
  engine.postMessage({id,name,ed,params});
 });
}
function prepareChoice(list){
 if(typeof navigator==='undefined'||navigator.connection?.saveData)return;
 const first=list[0].hit;
 const [l,h]=first;
 const peer=fromRel({l,h,b:linksFor(l,h)})?.[0];
 api('prepare',{heads:[[l,h],peer].filter(x=>x?.[1])}).catch(()=>{});
}
