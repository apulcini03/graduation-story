// Temporary compiled fixture for native lifecycle checks without Vite's reload client.
// This does not change or ship the application's production build.
import {build} from 'vite';
import {createServer} from 'node:http';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {resolve,join,extname} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url)),work=await mkdtemp(join(tmpdir(),'graduation-native-')),dir=join(work,'dist'),entry=join(work,'entry.js');
const story=process.env.NATIVE_STORY==='1',port=Number(process.env.NATIVE_PORT||5174);
const module=story?'services/story.js':'components/arcade-preview/arcade-preview.js',factory=story?'mountStory':'mountArcadePreview';
await writeFile(entry,['reset','variables','fonts','global','typography','layout','controls','motion'].map(name=>`import ${JSON.stringify(join(root,'src/styles',name+'.css'))};`).join('\n')+`\nimport {${factory}} from ${JSON.stringify(join(root,'src',module))};${factory}(document.querySelector('#app'));`);
await build({root,configFile:false,define:{'import.meta.env.DEV':'true'},build:{target:['es2020','safari14'],outDir:dir,emptyOutDir:true,cssCodeSplit:false,rollupOptions:{input:entry,output:{entryFileNames:'game.js',assetFileNames:'game[extname]'}}}});
await writeFile(join(dir,'index.html'),'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><link rel="icon" href="data:,"><link rel="stylesheet" href="/game.css"><main id="app"></main><script type="module" src="/game.js"></script>');
const server=createServer(async(req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname,file=resolve(dir,'.'+(pathname==='/'?'/index.html':pathname));
 if(!file.startsWith(dir+'/')){res.writeHead(403);res.end();return}
 try{const bytes=await readFile(file);res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.html':'text/html','.woff2':'font/woff2'})[extname(file)]||'application/octet-stream');res.end(bytes)}catch{res.writeHead(404);res.end()}
});
server.listen(port,'127.0.0.1',()=>console.log('Native lifecycle fixture: http://127.0.0.1:'+port));
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close(async()=>{await rm(work,{recursive:true,force:true});process.exit(0)}));
