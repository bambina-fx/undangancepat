// Mengisi .env.local secara interaktif: node scripts/setup-env.mjs
import { writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

const rl = createInterface({ input: stdin, output: stdout });

console.log("\nIsi data dari Supabase → Project Settings.\n");

let url = (await rl.question("1) Project URL (https://....supabase.co): ")).trim().replace(/\/+$/, "");
if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)) {
  console.log("\n✗ Format URL tidak cocok. Contoh: https://abcdefghijklmnop.supabase.co");
  process.exit(1);
}

const key = (await rl.question("2) Publishable key (sb_publishable_...) atau anon key (eyJ...): ")).trim().replace(/^["']|["']$/g, "");
if (key.startsWith("sb_secret_") || key.includes("service_role")) {
  console.log("\n✗ Itu SECRET key. Jangan dipakai di website. Gunakan publishable / anon key.");
  process.exit(1);
}
if (!(key.startsWith("sb_publishable_") || key.startsWith("eyJ")) || key.length < 30) {
  console.log("\n✗ Key tidak dikenali. Harus diawali sb_publishable_ atau eyJ dan panjang.");
  process.exit(1);
}
rl.close();

writeFileSync(
  new URL("../.env.local", import.meta.url),
  `NEXT_PUBLIC_SUPABASE_URL=${url}\nNEXT_PUBLIC_SUPABASE_ANON_KEY=${key}\nNEXT_PUBLIC_SITE_URL=http://localhost:3000\n`,
);
console.log("\n✓ .env.local tersimpan. Kembali ke chat dan balas \"sudah\".\n");
