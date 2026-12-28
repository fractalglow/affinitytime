import fs from 'node:fs';
fs.mkdirSync('dist/server',{recursive:true});
fs.mkdirSync('dist/.openai',{recursive:true});
const raw=fs.readFileSync('worker/index.js','utf8');
const client=fs.readFileSync('worker/client.js','utf8');
fs.writeFileSync('dist/server/index.js',raw+'\nconst CLIENT='+JSON.stringify(client)+';\n');
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
