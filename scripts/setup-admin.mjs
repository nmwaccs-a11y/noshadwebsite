import { randomBytes } from "node:crypto";
import { appendFile, readFile } from "node:fs/promises";

const file = new URL("../.env.local", import.meta.url);
const current = await readFile(file, "utf8").catch((error) => {
  if (error.code === "ENOENT") return "";
  throw error;
});

if (/^\s*NMW_ADMIN_ACCESS_KEY=./m.test(current)) {
  console.log("An admin access key already exists in .env.local.");
} else {
  const key = randomBytes(32).toString("hex");
  await appendFile(file, `\nNMW_ADMIN_ACCESS_KEY=${key}\n`, { mode: 0o600 });
  console.log("Created a private admin access key in .env.local.");
}
