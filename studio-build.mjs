import{mkdir,copyFile,rm}from'node:fs/promises';
const output='studio-dist';await rm(output,{recursive:true,force:true});await mkdir(output,{recursive:true});
for(const f of ['studio-guide.js','studio-startup.js','studio-style.css','studio-app.js','studio-model.js','studio-cloud.js','studio-config.js','studio-catalog.js','studio-vendor.js'])await copyFile(f,output+'/'+f);
await copyFile('studio.html',output+'/index.html');await copyFile('studio-gateway.js',output+'/_worker.js');
console.log('Built password-protected Cloudflare Pages artifact at '+output);
