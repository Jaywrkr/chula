// Pone el hash del commit en el pie de la web durante el build de Vercel.
import { readFileSync, writeFileSync } from "node:fs";
const hash = (process.env.VERCEL_GIT_COMMIT_SHA || "local").slice(0, 7);
const f = "index.html";
writeFileSync(f, readFileSync(f, "utf8").replace("__HASH__", hash));
console.log("version", hash);
