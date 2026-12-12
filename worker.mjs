const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
export function validState(s){return s&&Array.isArray(s.projects)&&s.projects.length>0&&s.projects.length<=200&&typeof s.active==='string'&&s.projects.some(p=>p.id===s.active)&&s.projects.every(p=>typeof p.id==='string'&&typeof p.name==='string'&&Array.isArray(p.shots)&&Array.isArray(p.photos)&&Array.isArray(p.versions)&&p.defaults&&p.shots.length<=2000&&p.shots.every(q=>typeof q.id==='string'&&typeof q.title==='string'&&typeof q.place==='string'&&Number.isFinite(q.sec)&&q.sec>=0&&q.settings)&&p.photos.every(q=>typeof q.id==='string'&&typeof q.name==='string'&&typeof q.note==='string'&&/^data:image\/(png|jpeg|webp);base64,/.test(q.data)))}
export function createWorker(html){return {async fetch(request,env){try{const u=new URL(request.url);if(u.pathname==='/api/health')return json({ok:true,storage:!!(env.DB&&env.BUCKET)});if(u.pathname==='/api/state'){
// The hosted Site is owner-private; additionally require a trusted dispatch identity.
const owner=request.headers.get('oai-authenticated-user-id');if(!owner)return json({error:'請登入工作站'},401);
if(!env.DB||!env.BUCKET)return json({error:'雲端儲存尚未就緒'},503);
const id=owner;
if(request.method==='GET'){const row=await env.DB.prepare('SELECT revision,object_key FROM studio_state WHERE id = ?').bind(id).first();if(!row)return json({revision:0,state:null});const obj=await env.BUCKET.get(row.object_key);if(!obj)return json({error:'雲端資料檔案缺失'},503);return json({revision:row.revision,state:await obj.json()})}
if(request.method!=='PUT')return json({error:'Method not allowed'},405);
if(request.headers.get('Origin')!==u.origin)return json({error:'拒絕跨站寫入'},403);
if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'請使用 JSON'},415);
const raw=await request.text();if(new TextEncoder().encode(raw).length>25*1024*1024)return json({error:'專案含圖片超過 25 MB，請減少圖片或版本'},413);
let data;try{data=JSON.parse(raw)}catch{return json({error:'JSON 格式錯誤'},400)}
if(!Number.isSafeInteger(data.revision)||data.revision<0||!validState(data.state))return json({error:'專案資料格式不符'},400);
const revision=data.revision+1,key='studio/'+crypto.randomUUID()+'.json';await env.BUCKET.put(key,JSON.stringify(data.state),{httpMetadata:{contentType:'application/json'}});
let result;
if(data.revision===0)result=await env.DB.prepare('INSERT OR IGNORE INTO studio_state (id,revision,object_key,updated_at) VALUES (?,?,?,?)').bind(id,revision,key,new Date().toISOString()).run();
else result=await env.DB.prepare('UPDATE studio_state SET revision=?,object_key=?,updated_at=? WHERE id=? AND revision=?').bind(revision,key,new Date().toISOString(),id,data.revision).run();
if(!result.meta.changes){await env.BUCKET.delete(key);return json({error:'其他裝置已更新，請先備份後重新整理'},409)}
return json({revision});}
if(request.method!=='GET')return new Response('Method not allowed',{status:405});if(u.pathname!=='/'&&u.pathname!=='/index.html')return new Response('Not found',{status:404});return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin'}})
}catch(e){console.error('studio request failed',e.message);return json({error:'服務暫時無法處理，請保留本機備份後重試'},500)}}}}
