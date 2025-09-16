import { ollamaRun } from "./ollamaClient";
import { runCommandSafe, saveSession, isAllowedCommand } from "./shell";
import chalk from "chalk";

export class Assistant {
  async generateScript(task: string) {
    const prompt = `
You are a senior network automation engineer. Produce a clean, commented Bash script that accomplishes the task described.
- Provide only the script between triple backticks.
- Include a short explanation afterwards.
Task: ${task}
Whitelist: ping,traceroute,ssh,nmap,curl,scp,rsync
Ensure script avoids destructive commands (rm, dd, mkfs, shutdown). Use retries and logging.
`;
    const resp = await ollamaRun(prompt);
    return resp;
  }

  async refineScript(script: string, instruction: string) {
    const prompt = `Here is a Bash script:
\`\`\`
${script}
\`\`\`
Instruction: ${instruction}
Return the full modified script only, between triple backticks.`;
    return await ollamaRun(prompt);
  }

  async runPreparedCommand(cmd: string, dryRun = true) {
    if (!isAllowedCommand(cmd)) {
      return { ok: false, msg: "Command not allowed by whitelist." };
    }
    const result = await runCommandSafe(cmd, dryRun);
    return { ok: true, result };
  }

  async save(text: string, name = "session") {
    return saveSession(name, text);
  }
}
