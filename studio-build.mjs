import{mkdir,copyFile,rm,readFile,writeFile}from'node:fs/promises';
const output='studio-dist';await rm(output,{recursive:true,force:true});await mkdir(output,{recursive:true});
for(const f of ['studio-personal.js','studio-guide.js','studio-startup.js','studio-style.css','studio-app.js','studio-model.js','studio-cloud.js','studio-config.js','studio-catalog.js','studio-vendor.js'])await copyFile(f,output+'/'+f);
await copyFile('studio.html',output+'/index.html');const gateway=await readFile('studio-gateway.js','utf8'),server=await readFile('studio-personal-server.js','utf8');await writeFile(output+'/_worker.js',gateway.replace("import{handlePersonal}from'./studio-personal-server.js';",server.replace('export async function handlePersonal','async function handlePersonal')));
console.log('Built password-protected Cloudflare Pages artifact at '+output);
