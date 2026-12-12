import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('dist',{recursive:true});await copyFile('index.html','dist/index.html');
console.log('GitHub Pages static build ready: dist/index.html');
