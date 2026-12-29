// Archived 2026-12-28 catalogue used only by historical manufacturer proof
// tests. Do not fetch these rows on a public page, or claim current stock.
import { readFile as fsReadFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
const archived=JSON.parse(gunzipSync(await fsReadFile(new URL("./merchant-retirement-20261228-history.json.gz",import.meta.url))));
export async function readHistoricalCatalog(path,encoding){
 const value=path instanceof URL?fileURLToPath(path):String(path);
 const name=value.split("/").at(-1);
 if((value.includes("/data/")||value.startsWith("data/"))&&Object.hasOwn(archived,name)){
  const s=JSON.stringify(archived[name])+"\n";
  return encoding? s : Buffer.from(s);
 }
 return fsReadFile(path,encoding);
}
