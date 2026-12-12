import {readFile,mkdir,writeFile,cp} from 'node:fs/promises';
const html=await readFile('index.html','utf8'),worker=await readFile('worker.mjs','utf8');
await mkdir('dist/server',{recursive:true});await mkdir('dist/.openai',{recursive:true});
await writeFile('dist/server/index.js',worker+'\nexport default createWorker('+JSON.stringify(html)+');\n');
await mkdir('.openai',{recursive:true});await cp('hosting.json','.openai/hosting.json');await cp('hosting.json','dist/.openai/hosting.json');await mkdir('dist/drizzle/meta',{recursive:true});await cp('migration.sql','dist/drizzle/0000_studio.sql');await writeFile('dist/drizzle/meta/_journal.json',JSON.stringify({version:'7',dialect:'sqlite',entries:[{idx:0,version:'6',when:1797064200000,tag:'0000_studio',breakpoints:true}]}));
console.log('Built self-contained Worker, HTML and database migration');
