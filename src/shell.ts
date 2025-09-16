import { spawn } from "child_process";
import { CONFIG } from "./config";
import { promisify } from "util";
import fs from "fs";
import path from "path";

export function isAllowedCommand(cmd: string): boolean {
  const bin = cmd.trim().split(/\s+/)[0];
  return CONFIG.whitelist.includes(bin);
}

export async function runCommandSafe(cmd: string, dryRun = true): Promise<{ stdout: string, stderr: string, code: number | null }> {
  if (!isAllowedCommand(cmd)) {
    return { stdout: "", stderr: `Command "${cmd}" not allowed by whitelist.`, code: null };
  }

  if (dryRun) {
    return { stdout: `Dry run: ${cmd}`, stderr: "", code: 0 };
  }

  return new Promise(resolve => {
    const child = spawn(cmd, { shell: true });
    let out = "";
    let err = "";
    child.stdout.on("data", d => out += d.toString());
    child.stderr.on("data", d => err += d.toString());
    child.on("close", code => resolve({ stdout: out, stderr: err, code }));
  });
}

export function saveSession(name: string, content: string) {
  const dir = CONFIG.sessionDir;
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const p = path.join(dir, `${Date.now()}-${name.replace(/\s+/g,"_")}.txt`);
  fs.writeFileSync(p, content);
  return p;
}
