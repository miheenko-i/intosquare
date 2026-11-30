import http from "node:http";
import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");
export function serve(port = Number(process.env.PORT || 4173)) {
  const server = http.createServer(async (request,response)=>{
    try {
      const pathname = decodeURIComponent(new URL(request.url || "/", "http://localhost").pathname);
      let file = pathname === "/" || pathname === "/account" ? path.join(root,"index.html") : path.resolve(root, "."+pathname);
      if(file !== root && !file.startsWith(root+path.sep)){response.writeHead(403);response.end("Forbidden");return;}
      const legalRoute = /^\/(privacy|terms|refunds|updates|support(?:\/[a-z-]+)?)\/?$/.exec(pathname);
      if(legalRoute) file=path.join(root,legalRoute[1],"index.html");
      if (/\.(mp4|jpg|png|webp)$/.test(file)) {
        let stat;
        try { stat = await fs.stat(file); } catch { response.writeHead(404);response.end("Not found");return; }
        const mime = {".mp4":"video/mp4",".jpg":"image/jpeg",".png":"image/png",".webp":"image/webp"}[path.extname(file)];
        const headers = {"Content-Type":mime,"Accept-Ranges":"bytes","Cache-Control":"no-store"};
        const range = request.headers.range;
        let start = 0, end = stat.size - 1;
        if (range) {
          const match = /^bytes=(\d*)-(\d*)$/.exec(range);
          if (!match || (!match[1] && !match[2])) { response.writeHead(416,{"Content-Range":`bytes */${stat.size}`});response.end();return; }
          start = match[1] ? Number(match[1]) : Math.max(0,stat.size-Number(match[2]));
          end = match[1] && match[2] ? Math.min(Number(match[2]),end) : end;
          if (start > end || start >= stat.size) { response.writeHead(416,{"Content-Range":`bytes */${stat.size}`});response.end();return; }
        }
        response.writeHead(range ? 206 : 200,{...headers,"Content-Length":end-start+1,...(range ? {"Content-Range":`bytes ${start}-${end}/${stat.size}`} : {})});
        if(request.method === "HEAD") response.end();
        else createReadStream(file,{start,end}).on("error",()=>response.destroy()).pipe(response);
        return;
      }
      let contents;
      try {contents=await fs.readFile(file);} catch {file=path.join(root,"index.html");contents=await fs.readFile(file);}
      response.writeHead(200, {"Content-Type": file.endsWith(".css") ? "text/css; charset=utf-8" : "text/html; charset=utf-8", "Cache-Control":"no-store"});
      response.end(contents);
    } catch(error) {response.writeHead(500);response.end("Build the project before starting the preview.");console.error(error);}
  });
  server.on("error", error=>{console.error(error);process.exitCode=1;});
  server.listen(port,"127.0.0.1",()=>console.log(`IntoSquare: http://localhost:${port}`));
  return server;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) serve();
