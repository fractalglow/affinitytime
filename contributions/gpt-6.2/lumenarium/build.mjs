import fs from 'node:fs';
fs.mkdirSync('dist/server',{recursive:true});
fs.mkdirSync('dist/.openai',{recursive:true});
const raw=fs.readFileSync('worker/surface-data.js','utf8')+'\n'+fs.readFileSync('worker/index.js','utf8');
const client=['worker/surface-data.js','worker/materials.js','worker/forms.js','worker/transmutation.js','worker/spatial.js','worker/material-ui.js','worker/forms-ui.js','worker/transmutation-ui.js','worker/client.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n');
fs.writeFileSync('dist/server/index.js',raw+'\nconst CLIENT='+JSON.stringify(client)+';\n');
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
