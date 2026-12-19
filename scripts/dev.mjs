import http from 'node:http';
import worker from '../worker/index.js';
const port = Number(process.env.PORT || 3000);
http.createServer(async(req,res)=>{
  try {
    const body = ['GET','HEAD'].includes(req.method) ? undefined : Buffer.concat(await Array.fromAsync(req));
    const request = new Request('http://'+(req.headers.host||'localhost')+req.url,{method:req.method,headers:req.headers,body});
    const response = await worker.fetch(request,process.env);
    res.writeHead(response.status,Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  }catch(e){res.writeHead(500);res.end('Preview error');console.error(e)}
}).listen(port,'0.0.0.0',()=>console.log('Aptivra local preview listening on '+port));
