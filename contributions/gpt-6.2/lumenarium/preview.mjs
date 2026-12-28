// Development-only preview with in-memory, synthetic archive data. It does not authenticate
// to the hosted site, copy its data, or provide any access to the production archive.
import http from "node:http";
import fs from "node:fs";
import {execFileSync} from "node:child_process";
execFileSync(process.execPath,["build.mjs"]);
const worker=(await import("./dist/server/index.js")).default;
const map=new Map();
const env={BUCKET:{list:async({prefix})=>({objects:[...map.keys()].filter(x=>x.startsWith(prefix)).map(key=>({key}))}),get:async k=>map.has(k)?{text:async()=>map.get(k),body:map.get(k)}:null,put:async(k,v)=>map.set(k,v)}};
const option=(name)=>{let i=process.argv.indexOf(name);return i>=0?process.argv[i+1]:undefined};
let port=Number(option("--port")||process.env.PORT||process.env.SERVER_PORT||5173),host=option("--host")||"127.0.0.1";
http.createServer(async(req,res)=>{try{let chunks=[];for await(const chunk of req)chunks.push(chunk);let body=Buffer.concat(chunks);let r=new Request("http://localhost:"+port+req.url,{method:req.method,headers:req.headers,...(body.length?{body}: {})});let x=await worker.fetch(r,env);res.writeHead(x.status,Object.fromEntries(x.headers));res.end(Buffer.from(await x.arrayBuffer()))}catch(e){res.writeHead(500);res.end(e.message)}}).listen(port,host,()=>console.log("Local studio preview listening on",port));
