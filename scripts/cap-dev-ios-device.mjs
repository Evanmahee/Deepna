#!/usr/bin/env node
/**
 * Sync Capacitor iOS vers l'IP LAN du Mac (iPhone physique).
 * Prérequis : `npm run dev:mobile` (écoute 0.0.0.0:3000).
 */
import { networkInterfaces } from "node:os";
import { execSync } from "node:child_process";

function lanIp() {
  const fromEnv = process.env.LOCAL_DEV_IP?.trim();
  if (fromEnv) return fromEnv;
  for (const list of Object.values(networkInterfaces())) {
    for (const entry of list ?? []) {
      if (entry && entry.family === "IPv4" && !entry.internal) {
        return entry.address;
      }
    }
  }
  return null;
}

const ip = lanIp();
if (!ip) {
  console.error("Aucune IP LAN trouvée. Définis LOCAL_DEV_IP dans .env.local");
  process.exit(1);
}

const url = `http://${ip}:3000`;
console.log(`→ CAPACITOR_SERVER_URL=${url}`);
execSync("npx cap sync ios", {
  stdio: "inherit",
  env: { ...process.env, CAPACITOR_SERVER_URL: url },
});
execSync("npx cap open ios", { stdio: "inherit" });
