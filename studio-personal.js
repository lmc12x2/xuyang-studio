import{Cloud,CloudError}from'./studio-cloud.js';
import{validateDocument}from'./studio-model.js';
export class PersonalCloud extends Cloud{
 constructor(){super();this.personal=true;this.configured=true}
 async call(path,{method='GET',body,headers={}}={}){const r=await fetch('/__personal'+path,{method,headers:{...(body!==undefined&&!(body instanceof Blob)?{'Content-Type':'application/json'}:{}),...headers},...(body!==undefined?{body:body instanceof Blob?body:JSON.stringify(body)}:{})});let data;try{data=await r.json()}catch{throw new CloudError('工作站已鎖定或連線中斷，請先下載草稿再重新開啟。',r.status===200?401:r.status)}if(!r.ok)throw new CloudError(data.message||'雲端操作未完成',r.status);return data}
 async restore(){const b=await this.call('/bootstrap');this.session={user:b.user};return b.user}
 async list(table,query=''){const q=new URLSearchParams(query),params=new URLSearchParams();for(const key of ['project_id','id']){const val=q.get(key);if(val)params.set(key,val.replace(/^eq\./,''))}return this.call('/list/'+table+'?'+params)}
 async request(path,opts={}){const u=new URL(path,'https://studio.invalid');if(u.pathname==='/rest/v1/studio_clients'&&opts.method==='PATCH')return this.call('/clients/'+String(u.searchParams.get('id')).replace(/^eq\./,''),{method:'PATCH',body:opts.body});throw new CloudError('個人工作站不需要這個帳號操作',400)}
 async workspace(){throw new CloudError('你目前使用的是單一個人工作站',400)}
 async createProject(ws,client,name,document){validateDocument(document);return this.call('/projects',{method:'POST',body:{client_id:client||null,name,document}})}
 async saveProject(p){validateDocument(p.document);return this.call('/projects/'+p.id,{method:'PATCH',body:p})}
 async client(ws,name,contact,note){return this.call('/clients',{method:'POST',body:{name,contact,note}})}
 async upload(p,file){if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('請使用 JPG、PNG 或 WebP 圖片');if(file.size>10485760)throw Error('單張圖片請小於 10 MB');return this.call('/assets?'+new URLSearchParams({project_id:p.id,name:file.name}),{method:'POST',body:file,headers:{'Content-Type':file.type}})}
 async assetURL(asset){return '/__personal/assets/'+asset.id+'/file'}
 async caption(asset,caption){return this.call('/assets/'+asset.id,{method:'PATCH',body:{caption}})}
 async version(p,name){return this.call('/versions',{method:'POST',body:{project_id:p.id,name,document:p.document}})}
 async comment(p,body){return this.call('/comments',{method:'POST',body:{project_id:p.id,body}})}
 async rpc(){throw new CloudError('個人模式暫不提供團隊邀請',400)}
 async logout(){await fetch('/__lock',{method:'POST'})}
}
