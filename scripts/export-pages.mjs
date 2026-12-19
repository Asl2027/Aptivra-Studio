import worker from "../worker/index.js";
import { mkdir,writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const api = new URL(process.env.APTIVRA_API_BASE || "https://aptivra-studio.aiswarya-5897.chatgpt.site");
assert.equal(api.protocol,"https:");
assert.equal(api.pathname,"/");
assert.equal(api.search,"");
assert.equal(api.username,"");
assert.equal(api.password,"");
const response=await worker.fetch(new Request("https://local.test/"),{});
let html=await response.text();
assert.ok(html.includes("fetch('/api/status')") && html.includes("fetch('/api/ai',"));
html=html.replace("fetch('/api/status')","fetch("+JSON.stringify(api.origin+"/api/status")+")")
         .replace("fetch('/api/ai',","fetch("+JSON.stringify(api.origin+"/api/ai")+",");
await mkdir(new URL("../docs/",import.meta.url),{recursive:true});
await writeFile(new URL("../docs/index.html",import.meta.url),html);
await writeFile(new URL("../docs/.nojekyll",import.meta.url),"");
console.log("Exported public frontend to docs/index.html");
