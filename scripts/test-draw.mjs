// Sanity check: node --experimental-strip-types scripts/test-draw.mjs
import { makeDraw } from "../lib/draw.ts";
import { createCipheriv, randomBytes, webcrypto } from "crypto";
const P = ["Vanshika","Himanshu","Aastha","Gaurav","Utkarsh","Khushi","Prakriti","Yashika","Akshay","Ashish"];
const counts = {};
for (let t = 0; t < 20000; t++) {
  const d = makeDraw(P, { Aastha: "Gaurav" });
  const g = new Set(d.map(x => x.giver)), r = new Set(d.map(x => x.receiver));
  if (g.size !== 10 || r.size !== 10) throw new Error("not a permutation");
  const m = Object.fromEntries(d.map(x => [x.giver, x.receiver]));
  for (const x of d) {
    if (x.giver === x.receiver) throw new Error("self draw");
    if (m[x.receiver] === x.giver) throw new Error("2-person swap");
  }
  // single loop check
  let cur = "Vanshika", n = 0; do { cur = m[cur]; n++; } while (cur !== "Vanshika");
  if (n !== 10) throw new Error("not a single loop");
  if (m.Aastha !== "Gaurav") throw new Error("fixed pair broken");
  counts[m.Vanshika] = (counts[m.Vanshika] || 0) + 1;
}
console.log("20000 draws OK. Vanshika's receiver distribution:", counts);
// crypto roundtrip: node encrypt -> WebCrypto decrypt (same as browser)
const key = randomBytes(32), iv = randomBytes(12);
const c = createCipheriv("aes-256-gcm", key, iv);
const ct = Buffer.concat([c.update("Test","utf8"), c.final(), c.getAuthTag()]);
const k = await webcrypto.subtle.importKey("raw", key, "AES-GCM", false, ["decrypt"]);
const out = new TextDecoder().decode(await webcrypto.subtle.decrypt({ name: "AES-GCM", iv }, k, ct));
console.log("crypto roundtrip:", out);
